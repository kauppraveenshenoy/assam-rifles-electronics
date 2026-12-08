/* ==========================================================================
   Assam Rifles Basic Electronics — Individual Recruit Workbench Controller
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  let activeExpId = Math.max(1, Math.min(10, parseInt(params.get('exp'), 10) || 1));
  let activeTab = 'bench'; // bench | briefing | lab | quiz | toolkit
  let simHost = null;
  let recruitState = window.AR_STORAGE.getRecruitState();

  const navList = document.getElementById('recruit-exp-nav');
  const stage = document.getElementById('recruit-stage');
  const progressText = document.getElementById('recruit-progress-text');
  const progressFill = document.getElementById('recruit-progress-fill');
  const nameInput = document.getElementById('recruit-name-input');
  const serviceInput = document.getElementById('recruit-service-input');
  const certBtn = document.getElementById('open-certificate-btn');
  const certModal = document.getElementById('certificate-modal');
  const certClose = document.getElementById('close-certificate-btn');
  const certPrint = document.getElementById('print-certificate-btn');

  // Hydrate profile inputs
  if (nameInput) {
    nameInput.value = recruitState.profile.name || '';
    nameInput.addEventListener('input', () => {
      recruitState.profile.name = nameInput.value.trim();
      window.AR_STORAGE.saveRecruitState(recruitState);
    });
  }
  if (serviceInput) {
    serviceInput.value = recruitState.profile.serviceNo || '';
    serviceInput.addEventListener('input', () => {
      recruitState.profile.serviceNo = serviceInput.value.trim();
      window.AR_STORAGE.saveRecruitState(recruitState);
    });
  }

  function updateHeaderProgress() {
    const done = window.AR_STORAGE.countCompleted(recruitState);
    if (progressText) progressText.textContent = `${done} / 10 Completed`;
    if (progressFill) progressFill.style.width = `${(done / 10) * 100}%`;
  }

  function renderSidebar() {
    navList.innerHTML = window.AR_EXPERIMENTS.map(exp => {
      const m = !!recruitState.missions[exp.id];
      const q = !!(recruitState.quizzes[exp.id] && recruitState.quizzes[exp.id].passed);
      const badge = (m && q) ? '✓' : (m || q ? '◐' : '');
      return `
        <button type="button" class="exp-nav-btn ${exp.id === activeExpId ? 'active' : ''}" data-exp-id="${exp.id}">
          <span class="exp-nav-code">${String(exp.id).padStart(2, '0')}</span>
          <span class="exp-nav-name">${exp.shortTitle}</span>
          <span class="exp-nav-check" title="${m && q ? 'Completed' : (m || q ? 'In Progress' : '')}">${badge}</span>
        </button>
      `;
    }).join('');

    navList.querySelectorAll('[data-exp-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeExpId = parseInt(btn.dataset.expId, 10);
        const url = new URL(window.location);
        url.searchParams.set('exp', activeExpId);
        window.history.replaceState({}, '', url);
        renderSidebar();
        renderStage();
      });
    });
  }

  function destroySim() {
    if (simHost) {
      simHost.destroy();
      simHost = null;
    }
  }

  function renderStage() {
    destroySim();
    const exp = window.AR_EXPERIMENTS.find(e => e.id === activeExpId);
    const mDone = !!recruitState.missions[exp.id];
    const qData = recruitState.quizzes[exp.id];
    const qDone = !!(qData && qData.passed);

    stage.innerHTML = `
      <div class="surface-card" style="padding:20px 24px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;">
          <div>
            <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap;">
              <span class="exp-number">${exp.code}</span>
              <span class="exp-level">${exp.level} · ${exp.duration}</span>
              <span data-mission-badge class="status-tag ${mDone ? 'status-done' : 'status-pending'}">${mDone ? 'Bench Mission ✓' : 'Mission Pending'}</span>
              <span data-quiz-badge class="status-tag ${qDone ? 'status-done' : 'status-pending'}">${qDone ? `Quiz ${qData.score}/${qData.total} ✓` : 'Quiz Pending'}</span>
            </div>
            <h2 style="font-size:1.55rem;letter-spacing:-0.02em;color:var(--green-950);">${exp.title}</h2>
            <p style="color:var(--ink-500);margin:6px 0 0;max-width:68ch;">${exp.summary}</p>
          </div>
          <div style="display:flex;gap:8px;">
            ${exp.id > 1 ? `<button type="button" class="btn btn-sm btn-outline" id="prev-exp-btn">← Prev</button>` : ''}
            ${exp.id < 10 ? `<button type="button" class="btn btn-sm btn-brass" id="next-exp-btn">Next Exp →</button>` : ''}
          </div>
        </div>

        <div class="tab-bar" style="margin-top:18px;" role="tablist">
          <button type="button" class="tab-btn ${activeTab === 'bench' ? 'active' : ''}" data-tab="bench">1. Virtual Bench Simulator</button>
          <button type="button" class="tab-btn ${activeTab === 'briefing' ? 'active' : ''}" data-tab="briefing">2. Theory & Field Use</button>
          <button type="button" class="tab-btn ${activeTab === 'lab' ? 'active' : ''}" data-tab="lab">3. Breadboard Lab & BOM</button>
          <button type="button" class="tab-btn ${activeTab === 'quiz' ? 'active' : ''}" data-tab="quiz">4. Knowledge Check (${qDone ? 'Passed' : '3 Qs'})</button>
          <button type="button" class="tab-btn ${activeTab === 'toolkit' ? 'active' : ''}" data-tab="toolkit">Field Toolkit</button>
        </div>
      </div>

      <div id="recruit-tab-content"></div>
    `;

    const prevBtn = stage.querySelector('#prev-exp-btn');
    const nextBtn = stage.querySelector('#next-exp-btn');
    if (prevBtn) prevBtn.addEventListener('click', () => { activeExpId--; renderSidebar(); renderStage(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { activeExpId++; renderSidebar(); renderStage(); });

    stage.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        renderStage();
      });
    });

    const content = stage.querySelector('#recruit-tab-content');

    if (activeTab === 'bench') {
      content.innerHTML = `
        <div id="recruit-sim-mount"></div>
        <div class="surface-card" style="margin-top:18px;">
          <div class="formula-banner">
            <span style="color:var(--brass-700);font-size:0.78rem;text-transform:uppercase;letter-spacing:0.08em;">Key Equations</span>
            ${exp.formulas.map(f => `<span>${f}</span>`).join('<span style="opacity:0.35;">|</span>')}
          </div>
          <div class="callout-field" style="margin-top:16px;">
            <h4>Assam Rifles Field Relevance</h4>
            <p>${exp.fieldRelevance}</p>
          </div>
        </div>
      `;

      simHost = new window.ARSimulatorHost({
        container: content.querySelector('#recruit-sim-mount'),
        expId: exp.id,
        onMissionPass: (passedId) => {
          recruitState.missions[passedId] = true;
          window.AR_STORAGE.saveRecruitState(recruitState);
          const mBadge = stage.querySelector('[data-mission-badge]');
          if (mBadge) {
            mBadge.className = 'status-tag status-done';
            mBadge.textContent = 'Bench Mission ✓';
          }
          updateHeaderProgress();
          renderSidebar();
        }
      });
      if (mDone) {
        simHost.missionPassed = true;
      }
    } else if (activeTab === 'briefing') {
      content.innerHTML = `
        <div class="surface-card" style="display:grid;gap:18px;">
          <div>
            <span class="section-kicker">Training Objective</span>
            <h3 style="font-size:1.25rem;margin-bottom:8px;">What You Will Master in ${exp.code}</h3>
            <p style="color:var(--ink-700);">${exp.objective}</p>
          </div>
          <div class="formula-banner">
            <span style="color:var(--brass-700);font-size:0.78rem;text-transform:uppercase;letter-spacing:0.08em;">Formulas</span>
            ${exp.formulas.map(f => `<span>${f}</span>`).join('<span style="opacity:0.35;">|</span>')}
          </div>
          <div class="info-grid-2">
            <div class="callout-field">
              <h4>Operational / Field Application</h4>
              <p>${exp.fieldRelevance}</p>
            </div>
            <div class="callout-safety">
              <strong style="display:block;margin-bottom:4px;text-transform:uppercase;font-size:0.78rem;letter-spacing:0.06em;">Bench Safety Rule</strong>
              ${exp.safetyNote}
            </div>
          </div>
        </div>
      `;
    } else if (activeTab === 'lab') {
      content.innerHTML = `
        <div class="surface-card" style="display:grid;gap:20px;">
          <div>
            <span class="section-kicker">Bill of Materials (Per Recruit Bench)</span>
            <h3 style="font-size:1.2rem;margin-bottom:12px;">Required Components</h3>
            <div class="table-scroll">
              <table class="bom-table">
                <thead>
                  <tr><th>Component</th><th>Specification</th><th>Qty</th></tr>
                </thead>
                <tbody>
                  ${exp.bom.map(b => `<tr><td><strong>${b.part}</strong></td><td class="mono">${b.spec}</td><td class="mono">${b.qty}</td></tr>`).join('')}
                </tbody>
              </table>
            </div>
          </div>
          <div>
            <span class="section-kicker">Hands-On Procedure</span>
            <h3 style="font-size:1.2rem;margin-bottom:8px;">Step-by-Step Breadboard & Multimeter Drill</h3>
            <ol class="step-ol">
              ${exp.procedure.map(step => `<li>${step}</li>`).join('')}
            </ol>
          </div>
          <div class="callout-safety">
            <strong style="display:block;margin-bottom:4px;text-transform:uppercase;font-size:0.78rem;letter-spacing:0.06em;">Before Powering ON</strong>
            ${exp.safetyNote}
          </div>
        </div>
      `;
    } else if (activeTab === 'quiz') {
      renderQuiz(content, exp);
    } else if (activeTab === 'toolkit') {
      content.innerHTML = `
        <div class="tools-grid">
          <div class="tool-panel">
            <span class="section-kicker">Bench Reference</span>
            <h3>4-Band Resistor Color Code Decoder</h3>
            <p style="font-size:0.88rem;color:var(--ink-500);">Match the colored rings printed on your carbon-film resistor to verify resistance before wiring.</p>
            <div id="recruit-resistor-tool"></div>
          </div>
          <div class="tool-panel">
            <span class="section-kicker">Quick Math</span>
            <h3>Ohm's Law & LED Safety Calculator</h3>
            <p style="font-size:0.88rem;color:var(--ink-500);">Verify safe current and ¼-watt power dissipation on any bench setup.</p>
            <div id="recruit-ohm-tool"></div>
          </div>
        </div>
      `;
      window.mountResistorDecoder(content.querySelector('#recruit-resistor-tool'));
      window.mountOhmCalculator(content.querySelector('#recruit-ohm-tool'));
    }
  }

  function renderQuiz(container, exp) {
    const selected = {};
    container.innerHTML = `
      <div class="surface-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
          <div>
            <span class="section-kicker">Verification Drill</span>
            <h3 style="font-size:1.25rem;">${exp.code} Knowledge Check (Pass ≥ 2 / 3)</h3>
          </div>
          <span id="quiz-score-pill" class="status-tag status-pending">Answer all 3 questions</span>
        </div>
        <div id="quiz-list">
          ${exp.quiz.map((item, qi) => `
            <div class="quiz-question" data-qi="${qi}">
              <h4>Q${qi + 1}. ${item.q}</h4>
              <div class="quiz-options">
                ${item.options.map((opt, oi) => `
                  <label class="quiz-opt" data-opt="${qi}-${oi}">
                    <input type="radio" name="q_${qi}" value="${oi}" style="margin-top:3px;"/>
                    <span>${opt}</span>
                  </label>
                `).join('')}
              </div>
              <div class="quiz-explain" data-explain="${qi}" style="display:none;"></div>
            </div>
          `).join('')}
        </div>
        <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" id="submit-quiz-btn">Verify Answers</button>
          <button type="button" class="btn btn-outline" id="retry-quiz-btn" style="display:none;">Retry Quiz</button>
        </div>
      </div>
    `;

    container.querySelectorAll('input[type="radio"]').forEach(radio => {
      radio.addEventListener('change', () => {
        const qi = parseInt(radio.name.split('_')[1], 10);
        selected[qi] = parseInt(radio.value, 10);
      });
    });

    const submitBtn = container.querySelector('#submit-quiz-btn');
    const retryBtn = container.querySelector('#retry-quiz-btn');
    const pill = container.querySelector('#quiz-score-pill');

    submitBtn.addEventListener('click', () => {
      if (Object.keys(selected).length < exp.quiz.length) {
        pill.textContent = 'Please select an option for all 3 questions';
        pill.className = 'status-tag status-progress';
        return;
      }
      let score = 0;
      exp.quiz.forEach((item, qi) => {
        const chosen = selected[qi];
        const isRight = chosen === item.answer;
        if (isRight) score++;
        container.querySelectorAll(`[data-qi="${qi}"] .quiz-opt`).forEach((lbl, oi) => {
          lbl.classList.remove('correct', 'wrong');
          if (oi === item.answer) lbl.classList.add('correct');
          else if (oi === chosen && !isRight) lbl.classList.add('wrong');
        });
        const ex = container.querySelector(`[data-explain="${qi}"]`);
        ex.style.display = 'block';
        ex.innerHTML = `<strong>${isRight ? 'Correct.' : 'Review:'}</strong> ${item.explain}`;
      });

      const passed = score >= 2;
      pill.textContent = `Score: ${score} / ${exp.quiz.length} · ${passed ? 'PASSED ✓' : 'TRY AGAIN'}`;
      pill.className = 'status-tag ' + (passed ? 'status-done' : 'status-progress');

      recruitState.quizzes[exp.id] = { score, total: exp.quiz.length, passed };
      window.AR_STORAGE.saveRecruitState(recruitState);
      const qBadge = stage.querySelector('[data-quiz-badge]');
      if (qBadge) {
        qBadge.className = 'status-tag ' + (passed ? 'status-done' : 'status-progress');
        qBadge.textContent = passed ? `Quiz ${score}/${exp.quiz.length} ✓` : `Quiz ${score}/${exp.quiz.length}`;
      }
      const qTab = stage.querySelector('[data-tab="quiz"]');
      if (qTab && passed) qTab.textContent = '4. Knowledge Check (Passed)';
      updateHeaderProgress();
      renderSidebar();
      submitBtn.style.display = 'none';
      retryBtn.style.display = 'inline-flex';
    });

    retryBtn.addEventListener('click', () => renderQuiz(container, exp));
  }

  // Certificate modal
  if (certBtn && certModal) {
    certBtn.addEventListener('click', () => {
      const done = window.AR_STORAGE.countCompleted(recruitState);
      const name = recruitState.profile.name || 'Assam Rifles Recruit';
      const svc = recruitState.profile.serviceNo ? `Service / Roll No.: ${recruitState.profile.serviceNo}` : 'Training Wing — Basic Electronics Module';
      document.getElementById('cert-name-display').textContent = name;
      document.getElementById('cert-service-display').textContent = svc;
      document.getElementById('cert-score-display').textContent = `${done} of 10 Practical Experiments & Assessments Verified`;
      document.getElementById('cert-date-display').textContent = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
      certModal.classList.add('open');
    });
  }
  if (certClose) certClose.addEventListener('click', () => certModal.classList.remove('open'));
  if (certPrint) certPrint.addEventListener('click', () => window.print());
  if (certModal) {
    certModal.addEventListener('click', (e) => {
      if (e.target === certModal) certModal.classList.remove('open');
    });
  }

  updateHeaderProgress();
  renderSidebar();
  renderStage();
});
