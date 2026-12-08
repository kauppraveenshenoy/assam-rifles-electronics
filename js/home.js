/* ==========================================================================
   Assam Rifles Basic Electronics — Homepage Controller
   Renders the 10-experiment curriculum map with live recruit progress & tools
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('curriculum-grid');
  const progressBanner = document.getElementById('home-progress-summary');
  const recruitState = window.AR_STORAGE.getRecruitState();
  const completedCount = window.AR_STORAGE.countCompleted(recruitState);

  if (progressBanner) {
    progressBanner.textContent = completedCount > 0
      ? `Recruit Progress on This Device: ${completedCount} / 10 Experiments Completed`
      : '10 Hands-On Experiments · Ready for Training';
  }

  if (grid && window.AR_EXPERIMENTS) {
    grid.innerHTML = window.AR_EXPERIMENTS.map(exp => {
      const mDone = !!(recruitState.missions && recruitState.missions[exp.id]);
      const qDone = !!(recruitState.quizzes && recruitState.quizzes[exp.id] && recruitState.quizzes[exp.id].passed);
      let statusCls = 'status-pending';
      let statusLabel = 'Not Started';
      if (mDone && qDone) {
        statusCls = 'status-done';
        statusLabel = 'Completed ✓';
      } else if (mDone || qDone) {
        statusCls = 'status-progress';
        statusLabel = 'In Progress';
      }

      return `
        <article class="exp-card">
          <div>
            <div class="exp-card-top">
              <span class="exp-number">${exp.code}</span>
              <span class="exp-level">${exp.level} · ${exp.duration}</span>
            </div>
            <h3 style="margin-top:12px;">${exp.title}</h3>
            <p>${exp.summary}</p>
          </div>
          <div style="display:grid;gap:10px;">
            <div class="exp-card-meta">${exp.formulas[0]}</div>
            <div class="exp-card-actions">
              <span class="status-tag ${statusCls}">${statusLabel}</span>
              <div style="display:flex;gap:6px;">
                <a href="recruit.html?exp=${exp.id}" class="btn btn-sm btn-primary">Recruit Lab</a>
                <a href="officer.html?exp=${exp.id}" class="btn btn-sm btn-outline">Officer Plan</a>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  window.mountResistorDecoder(document.getElementById('home-resistor-tool'));
  window.mountOhmCalculator(document.getElementById('home-ohm-tool'));
});
