/* ==========================================================================
   Assam Rifles Basic Electronics — Field Reference Tools
   Interactive 4-Band Resistor Color Code Decoder & Ohm's Law Calculator
   ========================================================================== */

(function () {
  const DIGIT_COLORS = [
    { name: 'Black (0)',  val: 0, hex: '#1a1a1a' },
    { name: 'Brown (1)',  val: 1, hex: '#7c3f1d' },
    { name: 'Red (2)',    val: 2, hex: '#dc2626' },
    { name: 'Orange (3)', val: 3, hex: '#ea580c' },
    { name: 'Yellow (4)', val: 4, hex: '#eab308' },
    { name: 'Green (5)',  val: 5, hex: '#16a34a' },
    { name: 'Blue (6)',   val: 6, hex: '#2563eb' },
    { name: 'Violet (7)', val: 7, hex: '#7c3aed' },
    { name: 'Grey (8)',   val: 8, hex: '#6b7280' },
    { name: 'White (9)',  val: 9, hex: '#f3f4f6' }
  ];

  const MULT_COLORS = [
    { name: 'Black (×1 Ω)',     mult: 1,       hex: '#1a1a1a' },
    { name: 'Brown (×10 Ω)',    mult: 10,      hex: '#7c3f1d' },
    { name: 'Red (×100 Ω)',     mult: 100,     hex: '#dc2626' },
    { name: 'Orange (×1 kΩ)',   mult: 1000,    hex: '#ea580c' },
    { name: 'Yellow (×10 kΩ)',  mult: 10000,   hex: '#eab308' },
    { name: 'Green (×100 kΩ)',  mult: 100000,  hex: '#16a34a' },
    { name: 'Blue (×1 MΩ)',     mult: 1000000, hex: '#2563eb' },
    { name: 'Gold (×0.1 Ω)',    mult: 0.1,     hex: '#d4af37' }
  ];

  const TOL_COLORS = [
    { name: 'Gold (±5%)',   tol: '±5%',  hex: '#d4af37' },
    { name: 'Silver (±10%)',tol: '±10%', hex: '#cbd5e1' },
    { name: 'Brown (±1%)',  tol: '±1%',  hex: '#7c3f1d' },
    { name: 'Red (±2%)',    tol: '±2%',  hex: '#dc2626' }
  ];

  function formatResistance(ohms) {
    if (ohms >= 1e6) return (ohms / 1e6).toFixed(ohms % 1e6 === 0 ? 0 : 2) + ' MΩ';
    if (ohms >= 1e3) return (ohms / 1e3).toFixed(ohms % 1e3 === 0 ? 0 : 2) + ' kΩ';
    if (ohms < 10) return ohms.toFixed(1) + ' Ω';
    return Math.round(ohms) + ' Ω';
  }

  window.mountResistorDecoder = function (container) {
    if (!container) return;
    let b1 = 4, b2 = 7, b3 = 1, b4 = 0; // Default: 470 Ω ±5% (Yellow-Violet-Brown-Gold)

    container.innerHTML = `
      <div class="resistor-visual">
        <svg viewBox="0 0 360 88" width="320" height="78" role="img" aria-label="4-band carbon film resistor preview">
          <line x1="12" y1="44" x2="72" y2="44" stroke="#9ca3af" stroke-width="6" stroke-linecap="round"/>
          <line x1="288" y1="44" x2="348" y2="44" stroke="#9ca3af" stroke-width="6" stroke-linecap="round"/>
          <rect x="70" y="16" width="220" height="56" rx="22" fill="#d9be8b" stroke="#9c7c43" stroke-width="2.5"/>
          <rect data-band="1" x="108" y="16" width="18" height="56" fill="#eab308"/>
          <rect data-band="2" x="148" y="16" width="18" height="56" fill="#7c3aed"/>
          <rect data-band="3" x="188" y="16" width="18" height="56" fill="#7c3f1d"/>
          <rect data-band="4" x="242" y="16" width="16" height="56" fill="#d4af37"/>
        </svg>
        <div class="resistor-readout" data-res-out>470 Ω ±5%</div>
      </div>
      <div class="band-controls">
        <div class="band-group">
          <label>Band 1 (1st Digit)</label>
          <select class="select-input" data-sel="1">
            ${DIGIT_COLORS.slice(1).map((c) => `<option value="${c.val}" ${c.val === b1 ? 'selected' : ''}>${c.name}</option>`).join('')}
          </select>
        </div>
        <div class="band-group">
          <label>Band 2 (2nd Digit)</label>
          <select class="select-input" data-sel="2">
            ${DIGIT_COLORS.map((c) => `<option value="${c.val}" ${c.val === b2 ? 'selected' : ''}>${c.name}</option>`).join('')}
          </select>
        </div>
        <div class="band-group">
          <label>Band 3 (Multiplier)</label>
          <select class="select-input" data-sel="3">
            ${MULT_COLORS.map((c, i) => `<option value="${i}" ${i === b3 ? 'selected' : ''}>${c.name}</option>`).join('')}
          </select>
        </div>
        <div class="band-group">
          <label>Band 4 (Tolerance)</label>
          <select class="select-input" data-sel="4">
            ${TOL_COLORS.map((c, i) => `<option value="${i}" ${i === b4 ? 'selected' : ''}>${c.name}</option>`).join('')}
          </select>
        </div>
      </div>
    `;

    const update = () => {
      const c1 = DIGIT_COLORS.find(c => c.val === b1);
      const c2 = DIGIT_COLORS.find(c => c.val === b2);
      const c3 = MULT_COLORS[b3];
      const c4 = TOL_COLORS[b4];
      const ohms = (b1 * 10 + b2) * c3.mult;
      container.querySelector('[data-band="1"]').setAttribute('fill', c1.hex);
      container.querySelector('[data-band="2"]').setAttribute('fill', c2.hex);
      container.querySelector('[data-band="3"]').setAttribute('fill', c3.hex);
      container.querySelector('[data-band="4"]').setAttribute('fill', c4.hex);
      container.querySelector('[data-res-out]').textContent = `${formatResistance(ohms)} ${c4.tol}`;
    };

    container.querySelector('[data-sel="1"]').addEventListener('change', e => { b1 = Number(e.target.value); update(); });
    container.querySelector('[data-sel="2"]').addEventListener('change', e => { b2 = Number(e.target.value); update(); });
    container.querySelector('[data-sel="3"]').addEventListener('change', e => { b3 = Number(e.target.value); update(); });
    container.querySelector('[data-sel="4"]').addEventListener('change', e => { b4 = Number(e.target.value); update(); });
    update();
  };

  window.mountOhmCalculator = function (container) {
    if (!container) return;
    container.innerHTML = `
      <div class="ohm-calc-grid">
        <div>
          <label style="display:block;font-size:0.78rem;font-weight:700;color:var(--ink-500);margin-bottom:4px;">Supply Voltage V (Volts)</label>
          <input type="number" class="text-input" data-ohm-v value="9" min="0.1" max="100" step="0.5"/>
        </div>
        <div>
          <label style="display:block;font-size:0.78rem;font-weight:700;color:var(--ink-500);margin-bottom:4px;">Load Resistance R (Ohms)</label>
          <input type="number" class="text-input" data-ohm-r value="470" min="1" max="1000000" step="10"/>
        </div>
        <div class="ohm-result-box">
          <div class="ohm-result-item">
            <span>Current (I = V/R)</span>
            <strong data-ohm-i>19.15 mA</strong>
          </div>
          <div class="ohm-result-item">
            <span>Power (P = V×I)</span>
            <strong data-ohm-p>172.3 mW</strong>
          </div>
          <div class="ohm-result-item">
            <span>¼ W Resistor Check</span>
            <strong data-ohm-safe style="color:var(--scope-emerald);">SAFE</strong>
          </div>
          <div class="ohm-result-item">
            <span>Red LED R @ 20mA</span>
            <strong data-ohm-led>360 Ω</strong>
          </div>
        </div>
      </div>
    `;

    const vIn = container.querySelector('[data-ohm-v]');
    const rIn = container.querySelector('[data-ohm-r]');
    const outI = container.querySelector('[data-ohm-i]');
    const outP = container.querySelector('[data-ohm-p]');
    const outSafe = container.querySelector('[data-ohm-safe]');
    const outLed = container.querySelector('[data-ohm-led]');

    const calc = () => {
      const v = Math.max(0.01, parseFloat(vIn.value) || 0);
      const r = Math.max(1, parseFloat(rIn.value) || 1);
      const i = v / r;
      const p = v * i;
      outI.textContent = i < 1 ? (i * 1000).toFixed(2) + ' mA' : i.toFixed(3) + ' A';
      outP.textContent = p < 1 ? (p * 1000).toFixed(1) + ' mW' : p.toFixed(2) + ' W';
      if (p <= 0.25) {
        outSafe.textContent = 'SAFE (≤ ¼W)';
        outSafe.style.color = 'var(--scope-emerald)';
      } else {
        outSafe.textContent = 'OVER ¼W!';
        outSafe.style.color = 'var(--scope-coral)';
      }
      const ledR = v > 1.8 ? Math.ceil((v - 1.8) / 0.02) : 0;
      outLed.textContent = ledR > 0 ? ledR + ' Ω min' : 'Vs < 1.8V';
    };

    vIn.addEventListener('input', calc);
    rIn.addEventListener('input', calc);
    calc();
  };
})();
