/* ==========================================================================
   Assam Rifles Basic Electronics — Army Officer / Instructor Console
   Lesson Plans, Full-Screen Projector Mode, Squad Roster & Printable Handouts
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  let activeExpId = Math.max(1, Math.min(10, parseInt(params.get('exp'), 10) || 1));
  let activeMode = 'lesson'; // lesson | roster | handout
  let inlineSim = null;
  let projectorSim = null;

  const DEFAULT_ROSTER = [
    { id: 'AR-2401', rank: 'Rfn', name: 'Bikramjit Gogoi', squad: 'Sec A', statuses: { 1: 'pass', 2: 'pass', 3: 'pass', 4: 'progress' } },
    { id: 'AR-2402', rank: 'Rfn', name: 'Lalhmangaiha Sailo', squad: 'Sec A', statuses: { 1: 'pass', 2: 'pass', 3: 'progress', 4: 'pending' } },
    { id: 'AR-2403', rank: 'Rfn', name: 'Thangminlen Haokip', squad: 'Sec A', statuses: { 1: 'pass', 2: 'pass', 3: 'pass', 4: 'pass', 5: 'pass' } },
    { id: 'AR-2404', rank: 'Rfn', name: 'Pema Dorjee Sherpa', squad: 'Sec B', statuses: { 1: 'pass', 2: 'remedial', 3: 'pending' } },
    { id: 'AR-2405', rank: 'Rfn', name: 'Roshan Kumar Singh', squad: 'Sec B', statuses: { 1: 'pass', 2: 'pass', 3: 'pass', 4: 'progress' } },
    { id: 'AR-2406', rank: 'Rfn', name: 'Kezhaselie Angami', squad: 'Sec B', statuses: { 1: 'pass', 2: 'pass', 3: 'remedial' } }
  ];

  function loadRoster() {
    try {
      const raw = localStorage.getItem(window.AR_STORAGE.ROSTER_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return JSON.parse(JSON.stringify(DEFAULT_ROSTER));
  }

  function saveRoster(roster) {
    try {
      localStorage.setItem(window.AR_STORAGE.ROSTER_KEY, JSON.stringify(roster));
    } catch (_) {}
  }

  let roster = loadRoster();

  const expNav = document.getElementById('officer-exp-nav');
  const stage = document.getElementById('officer-stage');
  const kpiRow = document.getElementById('officer-kpi-row');
  const modeTabs = document.querySelectorAll('[data-officer-mode]');
  const projectorOverlay = document.getElementById('projector-overlay');
  const projectorClose = document.getElementById('close-projector-btn');
  const projectorTitle = document.getElementById('projector-title');
  const projectorMount = document.getElementById('projector-sim-mount');
  const projectorBrief = document.getElementById('projector-brief-strip');

  function updateKPIs() {
    const totalRecruits = roster.length;
    const totalSlots = Math.max(1, totalRecruits * 10);
    let passCount = 0;
    let remedialCount = 0;
    const expPassMap = {};
    for (let i = 1; i <= 10; i++) expPassMap[i] = 0;

    roster.forEach(r => {
      for (let i = 1; i <= 10; i++) {
        const st = (r.statuses && r.statuses[i]) || 'pending';
        if (st === 'pass') { passCount++; expPassMap[i]++; }
        if (st === 'remedial') remedialCount++;
      }
    });

    const pct = Math.round((passCount / totalSlots) * 100);
    kpiRow.innerHTML = `
      <div class="kpi-card">
        <span>Active Squad Strength</span>
        <strong>${totalRecruits} Recruits</strong>
      </div>
      <div class="kpi-card">
        <span>Verified Lab Mastery</span>
        <strong>${pct}% <small style="font-size:0.8rem;color:var(--ink-500);">(${passCount}/${totalSlots})</small></strong>
      </div>
      <div class="kpi-card">
        <span>Remedial Flags</span>
        <strong style="color:${remedialCount > 0 ? 'var(--crimson-600)' : 'var(--green-800)'};">${remedialCount}</strong>
      </div>
      <div class="kpi-card">
        <span>Training Syllabus</span>
        <strong>10 Modules</strong>
      </div>
    `;
  }

  function renderSidebar() {
    expNav.innerHTML = window.AR_EXPERIMENTS.map(exp => {
      const passedInExp = roster.filter(r => r.statuses && r.statuses[exp.id] === 'pass').length;
      return `
        <button type="button" class="exp-nav-btn ${exp.id === activeExpId ? 'active' : ''}" data-exp-id="${exp.id}">
          <span class="exp-nav-code">${String(exp.id).padStart(2, '0')}</span>
          <span class="exp-nav-name">${exp.shortTitle}</span>
          <span class="mono" style="font-size:0.72rem;opacity:0.78;">${passedInExp}/${roster.length}</span>
        </button>
      `;
    }).join('');

    expNav.querySelectorAll('[data-exp-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeExpId = parseInt(btn.dataset.expId, 10);
        if (activeMode === 'roster') {
          activeMode = 'lesson';
          syncModeTabs();
        }
        renderSidebar();
        renderStage();
      });
    });
  }

  function syncModeTabs() {
    modeTabs.forEach(t => t.classList.toggle('active', t.dataset.officerMode === activeMode));
  }

  modeTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      activeMode = tab.dataset.officerMode;
      syncModeTabs();
      renderStage();
    });
  });

  function destroyInlineSim() {
    if (inlineSim) { inlineSim.destroy(); inlineSim = null; }
  }

  function openProjector(exp) {
    if (projectorSim) { projectorSim.destroy(); projectorSim = null; }
    projectorTitle.textContent = `${exp.code}: ${exp.title} — Classroom Live Demonstration`;
    projectorBrief.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:18px;align-items:center;justify-content:space-between;padding:12px 16px;background:rgba(255,255,255,0.06);border-radius:10px;border:1px solid rgba(244,241,232,0.14);">
        <div>
          <span style="font-family:var(--font-mono);font-size:0.74rem;color:var(--brass-400);text-transform:uppercase;letter-spacing:0.08em;">Chalkboard Formulas</span>
          <div class="mono" style="font-size:1.05rem;color:#ffffff;margin-top:2px;">${exp.formulas.join('   ·   ')}</div>
        </div>
        <div style="max-width:46ch;font-size:0.86rem;color:rgba(244,241,232,0.85);">
          <strong style="color:var(--scope-emerald);">Viva Prompt:</strong> ${exp.instructorBrief.viva[0].q}
        </div>
      </div>
    `;
    projectorOverlay.classList.add('open');
    projectorSim = new window.ARSimulatorHost({
      container: projectorMount,
      expId: exp.id,
      isProjector: true
    });
  }

  if (projectorClose) {
    projectorClose.addEventListener('click', () => {
      if (projectorSim) { projectorSim.destroy(); projectorSim = null; }
      projectorOverlay.classList.remove('open');
    });
  }

  function renderStage() {
    destroyInlineSim();
    const exp = window.AR_EXPERIMENTS.find(e => e.id === activeExpId);

    if (activeMode === 'lesson') {
      stage.innerHTML = `
        <div class="surface-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;">
            <div>
              <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;">
                <span class="exp-number">${exp.code}</span>
                <span class="exp-level">Instructor Lesson Plan · ${exp.duration}</span>
              </div>
              <h2 style="font-size:1.55rem;letter-spacing:-0.02em;color:var(--green-950);">${exp.title}</h2>
              <p class="mono" style="font-size:0.8rem;color:var(--brass-700);margin:8px 0 0;">${exp.instructorBrief.pacing}</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-brass" id="launch-projector-btn">Projector / Whiteboard Mode</button>
              <button type="button" class="btn btn-outline" id="open-handout-btn">Print Lab Handout</button>
            </div>
          </div>

          <div class="formula-banner" style="margin-top:18px;">
            <span style="color:var(--brass-700);font-size:0.78rem;text-transform:uppercase;letter-spacing:0.08em;">Board Formulas</span>
            ${exp.formulas.map(f => `<span>${f}</span>`).join('<span style="opacity:0.35;">|</span>')}
          </div>

          <div class="info-grid-2" style="margin-top:18px;">
            <div class="callout-field">
              <h4>Assam Rifles Operational Context</h4>
              <p>${exp.fieldRelevance}</p>
            </div>
            <div class="callout-safety">
              <strong style="display:block;margin-bottom:4px;text-transform:uppercase;font-size:0.78rem;letter-spacing:0.06em;">Instructor Safety Brief</strong>
              ${exp.safetyNote}
            </div>
          </div>
        </div>

        <div id="officer-inline-sim"></div>

        <div class="info-grid-2">
          <div class="surface-card">
            <span class="section-kicker">Classroom Delivery</span>
            <h3 style="font-size:1.15rem;margin-bottom:10px;">Teaching Script & Key Emphasis</h3>
            <ul class="feature-list" style="margin-top:0;">
              ${exp.instructorBrief.teachingNotes.map(n => `<li>${n}</li>`).join('')}
            </ul>
            <h4 style="font-size:0.95rem;margin:20px 0 10px;color:var(--crimson-700);">Common Recruit Mistakes & Fixes</h4>
            <div class="table-scroll">
              <table class="bom-table">
                <thead><tr><th>Observed Mistake</th><th>Corrective Drill</th></tr></thead>
                <tbody>
                  ${exp.instructorBrief.commonMistakes.map(m => `<tr><td><strong>${m.mistake}</strong></td><td>${m.fix}</td></tr>`).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="surface-card">
            <span class="section-kicker">Oral Inspection</span>
            <h3 style="font-size:1.15rem;margin-bottom:12px;">Viva / Practical Check Questions</h3>
            <div style="display:grid;gap:10px;">
              ${exp.instructorBrief.viva.map((v, i) => `
                <div class="viva-item">
                  <div class="viva-q">Q${i + 1}. ${v.q}</div>
                  <div class="viva-a"><strong>Model Answer:</strong> ${v.a}</div>
                </div>
              `).join('')}
            </div>

            <h4 style="font-size:0.95rem;margin:20px 0 8px;">Lab Kit BOM (Per Recruit Bench)</h4>
            <div class="table-scroll">
              <table class="bom-table">
                <thead><tr><th>Part</th><th>Spec</th><th>Qty</th></tr></thead>
                <tbody>
                  ${exp.bom.map(b => `<tr><td>${b.part}</td><td class="mono">${b.spec}</td><td class="mono">${b.qty}</td></tr>`).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;

      stage.querySelector('#launch-projector-btn').addEventListener('click', () => openProjector(exp));
      stage.querySelector('#open-handout-btn').addEventListener('click', () => {
        activeMode = 'handout';
        syncModeTabs();
        renderStage();
      });

      inlineSim = new window.ARSimulatorHost({
        container: stage.querySelector('#officer-inline-sim'),
        expId: exp.id
      });
    } else if (activeMode === 'roster') {
      renderRosterView();
    } else if (activeMode === 'handout') {
      renderHandoutView(exp);
    }
  }

  function renderRosterView() {
    stage.innerHTML = `
      <div class="surface-card">
        <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:14px;flex-wrap:wrap;margin-bottom:18px;">
          <div>
            <span class="section-kicker">Training Platoon Evaluation</span>
            <h2 style="font-size:1.45rem;">Squad Lab Mastery Matrix (EXP-01 to EXP-10)</h2>
            <p style="font-size:0.88rem;color:var(--ink-500);margin:4px 0 0;">All edits save automatically in your browser. Export CSV anytime for battalion records.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;" class="no-print">
            <button type="button" class="btn btn-sm btn-primary" id="export-csv-btn">Export CSV Grade Sheet</button>
            <button type="button" class="btn btn-sm btn-outline" id="print-roster-btn">Print Report</button>
            <button type="button" class="btn btn-sm btn-outline" id="reset-roster-btn">Reset Sample Squad</button>
          </div>
        </div>

        <form id="add-recruit-form" class="no-print" style="display:grid;grid-template-columns:130px 1fr 120px auto;gap:10px;margin-bottom:18px;padding:14px;background:var(--bg-canvas);border-radius:var(--radius-md);border:1px solid var(--border-subtle);">
          <input type="text" class="text-input" id="new-rec-id" placeholder="AR-2407" required />
          <input type="text" class="text-input" id="new-rec-name" placeholder="Recruit Full Name" required />
          <input type="text" class="text-input" id="new-rec-squad" placeholder="Sec A" value="Sec A" />
          <button type="submit" class="btn btn-sm btn-brass">+ Add Recruit</button>
        </form>

        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Service No.</th>
                <th>Recruit Name</th>
                <th>Sec</th>
                ${window.AR_EXPERIMENTS.map(e => `<th title="${e.title}">E${String(e.id).padStart(2, '0')}</th>`).join('')}
                <th>Score</th>
                <th class="no-print">Action</th>
              </tr>
            </thead>
            <tbody>
              ${roster.map((rec, rIdx) => {
                let passed = 0;
                const cells = window.AR_EXPERIMENTS.map(e => {
                  const val = (rec.statuses && rec.statuses[e.id]) || 'pending';
                  if (val === 'pass') passed++;
                  const cls = val === 'pass' ? 'st-pass' : (val === 'progress' ? 'st-progress' : (val === 'remedial' ? 'st-remedial' : 'st-pending'));
                  return `
                    <td>
                      <select class="status-select ${cls}" data-ridx="${rIdx}" data-eid="${e.id}" aria-label="${rec.name} ${e.code} status">
                        <option value="pending" ${val === 'pending' ? 'selected' : ''}>—</option>
                        <option value="progress" ${val === 'progress' ? 'selected' : ''}>In Prog</option>
                        <option value="pass" ${val === 'pass' ? 'selected' : ''}>Pass ✓</option>
                        <option value="remedial" ${val === 'remedial' ? 'selected' : ''}>Remedial</option>
                      </select>
                    </td>
                  `;
                }).join('');
                return `
                  <tr>
                    <td class="mono"><strong>${rec.id}</strong></td>
                    <td>${rec.rank} ${rec.name}</td>
                    <td class="mono">${rec.squad}</td>
                    ${cells}
                    <td class="mono"><strong>${passed}/10</strong></td>
                    <td class="no-print"><button type="button" class="btn btn-sm btn-outline" data-del-rec="${rIdx}" style="padding:4px 8px;">Remove</button></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    stage.querySelectorAll('.status-select').forEach(sel => {
      sel.addEventListener('change', () => {
        const rIdx = parseInt(sel.dataset.ridx, 10);
        const eid = parseInt(sel.dataset.eid, 10);
        if (!roster[rIdx].statuses) roster[rIdx].statuses = {};
        roster[rIdx].statuses[eid] = sel.value;
        saveRoster(roster);
        updateKPIs();
        renderSidebar();
        renderRosterView();
      });
    });

    stage.querySelectorAll('[data-del-rec]').forEach(btn => {
      btn.addEventListener('click', () => {
        roster.splice(parseInt(btn.dataset.delRec, 10), 1);
        saveRoster(roster);
        updateKPIs();
        renderSidebar();
        renderRosterView();
      });
    });

    stage.querySelector('#add-recruit-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('new-rec-id').value.trim();
      const name = document.getElementById('new-rec-name').value.trim();
      const squad = document.getElementById('new-rec-squad').value.trim() || 'Sec A';
      if (!id || !name) return;
      roster.push({ id, rank: 'Rfn', name, squad, statuses: {} });
      saveRoster(roster);
      updateKPIs();
      renderSidebar();
      renderRosterView();
    });

    stage.querySelector('#export-csv-btn').addEventListener('click', () => {
      const headers = ['ServiceNo', 'Rank', 'Name', 'Section', ...window.AR_EXPERIMENTS.map(e => e.code), 'TotalPassed'];
      const rows = roster.map(r => {
        let passed = 0;
        const vals = window.AR_EXPERIMENTS.map(e => {
          const st = (r.statuses && r.statuses[e.id]) || 'pending';
          if (st === 'pass') passed++;
          return st;
        });
        return [r.id, r.rank, `"${r.name}"`, r.squad, ...vals, `${passed}/10`].join(',');
      });
      const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'assam_rifles_electronics_roster.csv';
      a.click();
      URL.revokeObjectURL(url);
    });

    stage.querySelector('#print-roster-btn').addEventListener('click', () => window.print());
    stage.querySelector('#reset-roster-btn').addEventListener('click', () => {
      roster = JSON.parse(JSON.stringify(DEFAULT_ROSTER));
      saveRoster(roster);
      updateKPIs();
      renderSidebar();
      renderRosterView();
    });
  }

  function renderHandoutView(exp) {
    stage.innerHTML = `
      <div class="surface-card" style="display:grid;gap:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid var(--green-900);padding-bottom:14px;flex-wrap:wrap;gap:12px;">
          <div>
            <span class="mono" style="font-size:0.78rem;color:var(--brass-700);font-weight:700;">ASSAM RIFLES TRAINING WING · BASIC ELECTRONICS LAB SHEET</span>
            <h2 style="font-size:1.55rem;margin-top:4px;">${exp.code}: ${exp.title}</h2>
          </div>
          <button type="button" class="btn btn-primary no-print" id="print-sheet-btn">Print / Save as PDF</button>
        </div>

        <div style="display:grid;grid-template-columns:1.35fr 1fr 0.9fr;gap:16px;padding:14px 16px;background:var(--bg-canvas);border:1px solid var(--border-subtle);border-radius:6px;font-size:0.86rem;">
          <div style="display:flex;align-items:flex-end;gap:8px;white-space:nowrap;"><strong>Recruit Name:</strong><span style="flex:1;border-bottom:1.5px solid var(--ink-500);min-width:60px;height:14px;"></span></div>
          <div style="display:flex;align-items:flex-end;gap:8px;white-space:nowrap;"><strong>Service No.:</strong><span style="flex:1;border-bottom:1.5px solid var(--ink-500);min-width:50px;height:14px;"></span></div>
          <div style="display:flex;align-items:flex-end;gap:8px;white-space:nowrap;"><strong>Date / Sec:</strong><span style="flex:1;border-bottom:1.5px solid var(--ink-500);min-width:50px;height:14px;"></span></div>
        </div>

        <div>
          <h3 style="font-size:1.05rem;margin-bottom:6px;">1. Training Objective & Field Context</h3>
          <p>${exp.objective} ${exp.fieldRelevance}</p>
          <div class="formula-banner" style="margin-top:10px;">
            <span>Key Formulas:</span>
            ${exp.formulas.map(f => `<span>${f}</span>`).join(' · ')}
          </div>
        </div>

        <div>
          <h3 style="font-size:1.05rem;margin-bottom:8px;">2. Issued Components (BOM)</h3>
          <table class="bom-table">
            <thead><tr><th>Component</th><th>Specification</th><th>Qty</th><th>Checked</th></tr></thead>
            <tbody>
              ${exp.bom.map(b => `<tr><td>${b.part}</td><td class="mono">${b.spec}</td><td class="mono">${b.qty}</td><td>☐</td></tr>`).join('')}
            </tbody>
          </table>
        </div>

        <div>
          <h3 style="font-size:1.05rem;margin-bottom:6px;">3. Practical Bench Procedure</h3>
          <ol class="step-ol">${exp.procedure.map(p => `<li>${p}</li>`).join('')}</ol>
        </div>

        <div>
          <h3 style="font-size:1.05rem;margin-bottom:8px;">4. Recruit Observation & Multimeter Readings Log</h3>
          <table class="bom-table">
            <thead><tr><th>Trial #</th><th>Supply V (V)</th><th>Measured Parameter 1</th><th>Measured Parameter 2</th><th>Remarks / Expected Match</th></tr></thead>
            <tbody>
              <tr><td>1</td><td></td><td></td><td></td><td></td></tr>
              <tr><td>2</td><td></td><td></td><td></td><td></td></tr>
              <tr><td>3</td><td></td><td></td><td></td><td></td></tr>
            </tbody>
          </table>
        </div>

        <div class="callout-safety">
          <strong>Mandatory Safety Check:</strong> ${exp.safetyNote}
        </div>

        <div style="display:flex;justify-content:space-between;padding-top:18px;border-top:1px solid var(--border-strong);font-size:0.86rem;">
          <div><strong>Recruit Signature:</strong> ______________________</div>
          <div><strong>Instructor / Officer Verification:</strong> ______________________</div>
        </div>
      </div>
    `;

    stage.querySelector('#print-sheet-btn').addEventListener('click', () => window.print());
  }

  updateKPIs();
  renderSidebar();
  syncModeTabs();
  renderStage();
});
