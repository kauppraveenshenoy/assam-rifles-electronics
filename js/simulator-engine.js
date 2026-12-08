/* ==========================================================================
   Assam Rifles Basic Electronics — Interactive Circuit & Oscilloscope Engine
   Supports all 10 experiments with real-time physics, animated current flow,
   oscilloscope traces, mission auto-verification, and optional 555 audio.
   ========================================================================== */

(function () {
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function fmtOhms(r) {
    if (r >= 1000000) return (r / 1000000).toFixed(2) + ' MΩ';
    if (r >= 1000) return (r / 1000).toFixed(r % 1000 === 0 ? 1 : 2) + ' kΩ';
    return Math.round(r) + ' Ω';
  }

  function fmtCurrent(amps) {
    const abs = Math.abs(amps);
    if (abs === 0) return '0.00 mA';
    if (abs < 0.001) return (amps * 1e6).toFixed(1) + ' µA';
    if (abs < 1) return (amps * 1000).toFixed(2) + ' mA';
    return amps.toFixed(3) + ' A';
  }

  function fmtPower(watts) {
    if (watts < 0.001) return (watts * 1e6).toFixed(0) + ' µW';
    if (watts < 1) return (watts * 1000).toFixed(1) + ' mW';
    return watts.toFixed(2) + ' W';
  }

  /* Default initial parameters per experiment */
  function createDefaultState(expId) {
    switch (expId) {
      case 1: return { v: 9, r: 470 };
      case 2: return { v: 9, r: 220, color: 'red' };
      case 3: return { v: 12, r1: 470, r2: 470, mode: 'series', faultR1: false };
      case 4: return { vin: 12, r1: 4700, r2: 2200, loadOn: false };
      case 5: return { v: 9, potTotal: 10000, alpha: 0.65, mode: 'divider' };
      case 6: return { v: 9, r: 10000, c: 220, switchPos: 'charge', vc: 0, history: [], simTime: 0 };
      case 7: return { mode: 'dc_protect', polarity: 'forward', acPeak: 12, smoothCap: false, phase: 0 };
      case 8: return { vcc: 12, vb: 0.4, rb: 4700, rc: 470, beta: 100 };
      case 9: return { vcc: 9, lux: 600, rPot: 25000, sawDayOff: false, sawNightOn: false };
      case 10: return { vcc: 9, r1: 10000, r2: 47000, c: 10, soundOn: false, phase: 0, lastHigh: false };
      default: return {};
    }
  }

  const LED_SPECS = {
    red:   { name: 'Red',   vf: 1.8, hex: '#ef4444', glow: 'rgba(239,68,68,' },
    amber: { name: 'Amber', vf: 2.0, hex: '#f59e0b', glow: 'rgba(245,158,11,' },
    green: { name: 'Green', vf: 2.2, hex: '#22c55e', glow: 'rgba(34,197,94,' },
    blue:  { name: 'Blue',  vf: 3.2, hex: '#38bdf8', glow: 'rgba(56,189,248,' }
  };

  /* Canvas Drawing Helpers */
  function drawWire(ctx, pts, color = '#4d7c63', width = 2.6) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
    ctx.restore();
  }

  function drawNode(ctx, x, y, color = '#34d399') {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawResistorH(ctx, x1, y, x2, label, hot = false) {
    const mid = (x1 + x2) / 2;
    const w = 66;
    const left = mid - w / 2;
    const right = mid + w / 2;
    drawWire(ctx, [[x1, y], [left, y]]);
    drawWire(ctx, [[right, y], [x2, y]]);
    ctx.save();
    ctx.strokeStyle = hot ? '#f87171' : '#e5b352';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(left, y);
    const segs = 6;
    const step = w / segs;
    for (let i = 0; i < segs; i++) {
      const px = left + step * (i + 0.5);
      const py = y + (i % 2 === 0 ? -11 : 11);
      ctx.lineTo(px, py);
    }
    ctx.lineTo(right, y);
    ctx.stroke();
    if (hot) {
      ctx.fillStyle = 'rgba(248, 113, 113, 0.22)';
      ctx.beginPath();
      ctx.arc(mid, y, 28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = hot ? '#fca5a5' : '#f4f1e8';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, mid, y - 19);
    ctx.restore();
  }

  function drawResistorV(ctx, x, y1, y2, label, hot = false, labelOffset = 34) {
    const mid = (y1 + y2) / 2;
    const h = 62;
    const top = mid - h / 2;
    const bot = mid + h / 2;
    drawWire(ctx, [[x, y1], [x, top]]);
    drawWire(ctx, [[x, bot], [x, y2]]);
    ctx.save();
    ctx.strokeStyle = hot ? '#f87171' : '#e5b352';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(x, top);
    const segs = 6;
    const step = h / segs;
    for (let i = 0; i < segs; i++) {
      const py = top + step * (i + 0.5);
      const px = x + (i % 2 === 0 ? -10 : 10);
      ctx.lineTo(px, py);
    }
    ctx.lineTo(x, bot);
    ctx.stroke();
    ctx.fillStyle = hot ? '#fca5a5' : '#f4f1e8';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.textAlign = labelOffset > 0 ? 'left' : 'right';
    ctx.fillText(label, x + labelOffset, mid + 4);
    ctx.restore();
  }

  function drawBatteryV(ctx, x, yTop, yBot, label, reversed = false) {
    const mid = (yTop + yBot) / 2;
    drawWire(ctx, [[x, yTop], [x, mid - 12]]);
    drawWire(ctx, [[x, mid + 12], [x, yBot]]);
    ctx.save();
    const topLong = !reversed;
    ctx.strokeStyle = topLong ? '#34d399' : '#f87171';
    ctx.lineWidth = topLong ? 3.2 : 5.0;
    ctx.beginPath();
    ctx.moveTo(x - (topLong ? 18 : 10), mid - 12);
    ctx.lineTo(x + (topLong ? 18 : 10), mid - 12);
    ctx.stroke();

    ctx.strokeStyle = topLong ? '#f87171' : '#34d399';
    ctx.lineWidth = topLong ? 5.0 : 3.2;
    ctx.beginPath();
    ctx.moveTo(x - (topLong ? 10 : 18), mid + 12);
    ctx.lineTo(x + (topLong ? 10 : 18), mid + 12);
    ctx.stroke();

    ctx.fillStyle = '#34d399';
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(reversed ? '−' : '+', x - 24, mid - 8);
    ctx.fillStyle = '#f87171';
    ctx.fillText(reversed ? '+' : '−', x - 24, mid + 17);

    ctx.fillStyle = '#f4f1e8';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText(label, x - 24, mid + 4);
    ctx.restore();
  }

  function drawLED(ctx, x, y, brightness, spec, burned = false, label = '') {
    ctx.save();
    if (burned) {
      ctx.fillStyle = 'rgba(248, 113, 113, 0.25)';
      ctx.beginPath();
      ctx.arc(x, y, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x - 10, y - 10); ctx.lineTo(x + 10, y + 10);
      ctx.moveTo(x + 10, y - 10); ctx.lineTo(x - 10, y + 10);
      ctx.stroke();
      ctx.fillStyle = '#fca5a5';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('BURNED OUT!', x, y + 36);
    } else {
      if (brightness > 0.02) {
        const grad = ctx.createRadialGradient(x, y, 3, x, y, 18 + brightness * 28);
        grad.addColorStop(0, spec.glow + clamp(brightness, 0.2, 0.95) + ')');
        grad.addColorStop(1, spec.glow + '0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, 18 + brightness * 28, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = brightness > 0.05 ? spec.hex : '#26382e';
      ctx.strokeStyle = spec.hex;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Diode triangle inside LED
      ctx.fillStyle = '#08120d';
      ctx.beginPath();
      ctx.moveTo(x - 6, y - 5);
      ctx.lineTo(x + 6, y - 5);
      ctx.lineTo(x, y + 5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#08120d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 6, y + 6);
      ctx.lineTo(x + 6, y + 6);
      ctx.stroke();
    }
    if (label) {
      ctx.fillStyle = '#e5e7eb';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(label, x, y - 22);
    }
    ctx.restore();
  }

  function drawFlowDots(ctx, loopPts, phase, speed, color = '#34d399', count = 10) {
    if (Math.abs(speed) < 0.0001) return;
    // Compute total perimeter
    let total = 0;
    const segLens = [];
    for (let i = 0; i < loopPts.length - 1; i++) {
      const dx = loopPts[i + 1][0] - loopPts[i][0];
      const dy = loopPts[i + 1][1] - loopPts[i][1];
      const len = Math.hypot(dx, dy);
      segLens.push(len);
      total += len;
    }
    if (total <= 0) return;

    ctx.save();
    ctx.fillStyle = color;
    for (let k = 0; k < count; k++) {
      let dist = (((k / count) + phase) % 1 + 1) % 1;
      dist *= total;
      let acc = 0;
      for (let i = 0; i < segLens.length; i++) {
        if (dist <= acc + segLens[i]) {
          const t = (dist - acc) / (segLens[i] || 1);
          const x = loopPts[i][0] + (loopPts[i + 1][0] - loopPts[i][0]) * t;
          const y = loopPts[i][1] + (loopPts[i + 1][1] - loopPts[i][1]) * t;
          ctx.beginPath();
          ctx.arc(x, y, 3.3, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        acc += segLens[i];
      }
    }
    ctx.restore();
  }

  function drawGround(ctx, x, y) {
    ctx.save();
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x, y + 10);
    ctx.moveTo(x - 12, y + 10); ctx.lineTo(x + 12, y + 10);
    ctx.moveTo(x - 8, y + 15); ctx.lineTo(x + 8, y + 15);
    ctx.moveTo(x - 4, y + 20); ctx.lineTo(x + 4, y + 20);
    ctx.stroke();
    ctx.restore();
  }

  function drawScopeFrame(ctx, x, y, w, h, title) {
    ctx.save();
    ctx.fillStyle = '#050d09';
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    // Subtle oscilloscope reticle lines (4×4)
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x + (w * i) / 4, y);
      ctx.lineTo(x + (w * i) / 4, y + h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y + (h * i) / 4);
      ctx.lineTo(x + w, y + (h * i) / 4);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(217, 174, 89, 0.9)';
    ctx.font = '600 10.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 10, y + 16);
    ctx.restore();
  }

  /* ========================================================================
     ARSimulatorHost Class
     ======================================================================== */
  class ARSimulatorHost {
    constructor(opts) {
      this.container = opts.container;
      this.expId = opts.expId;
      this.onMissionPass = opts.onMissionPass || (() => {});
      this.isProjector = !!opts.isProjector;
      this.exp = window.AR_EXPERIMENTS.find(e => e.id === this.expId);
      this.state = createDefaultState(this.expId);
      this.flowPhase = 0;
      this.lastFrame = performance.now();
      this.rafId = null;
      this.missionPassed = false;
      this.audioCtx = null;

      this.renderShell();
      this.bindControls();
      this.loop = this.loop.bind(this);
      this.rafId = requestAnimationFrame(this.loop);
    }

    destroy() {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      if (this.audioCtx) {
        try { this.audioCtx.close(); } catch (_) {}
        this.audioCtx = null;
      }
    }

    beep(high) {
      if (!this.state.soundOn) return;
      try {
        if (!this.audioCtx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.audioCtx = new AC();
        }
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
        if (high) {
          const osc = this.audioCtx.createOscillator();
          const gain = this.audioCtx.createGain();
          osc.type = 'square';
          osc.frequency.value = 880;
          gain.gain.setValueAtTime(0.04, this.audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.08);
          osc.connect(gain);
          gain.connect(this.audioCtx.destination);
          osc.start();
          osc.stop(this.audioCtx.currentTime + 0.085);
        }
      } catch (_) {}
    }

    renderShell() {
      const exp = this.exp;
      this.container.innerHTML = `
        <div class="sim-shell">
          <div class="sim-topbar">
            <div class="sim-title-group">
              <span class="sim-tag">${exp.code} · LIVE BENCH</span>
              <h3>${exp.title}</h3>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <button type="button" class="btn btn-sm btn-ghost-light" data-sim-reset>Reset Bench</button>
            </div>
          </div>
          <div class="sim-body">
            <div class="sim-canvas-wrap">
              <canvas class="sim-canvas" width="720" height="450" aria-label="Interactive circuit schematic for ${exp.title}"></canvas>
              <div class="dmm-strip" data-dmm-strip></div>
            </div>
            <div class="sim-controls">
              <div data-controls-mount style="display:grid;gap:14px;"></div>
              <div class="mission-box" data-mission-box>
                <span class="mission-label">BENCH MISSION</span>
                <div data-mission-text>${exp.missionText}</div>
              </div>
            </div>
          </div>
        </div>
      `;

      this.canvas = this.container.querySelector('canvas');
      this.ctx = this.canvas.getContext('2d');
      this.dmmStrip = this.container.querySelector('[data-dmm-strip]');
      this.controlsMount = this.container.querySelector('[data-controls-mount]');
      this.missionBox = this.container.querySelector('[data-mission-box]');
      this.missionTextEl = this.container.querySelector('[data-mission-text]');
      this.container.querySelector('[data-sim-reset]').addEventListener('click', () => {
        this.state = createDefaultState(this.expId);
        this.bindControls();
      });
    }

    sliderHTML(id, label, min, max, step, val, valDisplay) {
      return `
        <div class="control-group">
          <div class="control-header">
            <label for="${id}">${label}</label>
            <span class="control-val" data-val-for="${id}">${valDisplay}</span>
          </div>
          <input type="range" class="lab-slider" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" />
        </div>
      `;
    }

    bindControls() {
      const s = this.state;
      const uid = 'sim_' + this.expId + '_' + (this.isProjector ? 'p' : 'r') + '_';
      let html = '';

      if (this.expId === 1) {
        html += this.sliderHTML(uid + 'v', 'DC Supply Voltage (V)', 1, 24, 0.5, s.v, s.v.toFixed(1) + ' V');
        html += this.sliderHTML(uid + 'r', 'Load Resistor (R)', 50, 2000, 10, s.r, fmtOhms(s.r));
      } else if (this.expId === 2) {
        html += `
          <div class="control-group">
            <div class="control-header"><label>LED Color (Forward Voltage Vf)</label></div>
            <div class="toggle-row">
              ${Object.entries(LED_SPECS).map(([k, sp]) =>
                `<button type="button" class="toggle-chip ${s.color === k ? 'active' : ''}" data-led-color="${k}">${sp.name} (${sp.vf}V)</button>`
              ).join('')}
            </div>
          </div>
        `;
        html += this.sliderHTML(uid + 'v', 'Supply Voltage (Vs)', 1.5, 12, 0.5, s.v, s.v.toFixed(1) + ' V');
        html += this.sliderHTML(uid + 'r', 'Series Resistor (R)', 10, 1500, 10, s.r, fmtOhms(s.r));
      } else if (this.expId === 3) {
        html += `
          <div class="control-group">
            <div class="control-header"><label>Circuit Topology</label></div>
            <div class="toggle-row">
              <button type="button" class="toggle-chip ${s.mode === 'series' ? 'active' : ''}" data-sp-mode="series">Series</button>
              <button type="button" class="toggle-chip ${s.mode === 'parallel' ? 'active' : ''}" data-sp-mode="parallel">Parallel</button>
              <button type="button" class="toggle-chip danger ${s.faultR1 ? 'active' : ''}" data-sp-fault>${s.faultR1 ? 'Fault: R1 OPEN' : 'Simulate Open R1'}</button>
            </div>
          </div>
        `;
        html += this.sliderHTML(uid + 'v', 'Supply Voltage (Vs)', 3, 15, 1, s.v, s.v + ' V');
        html += this.sliderHTML(uid + 'r1', 'Resistor R1', 100, 1000, 10, s.r1, fmtOhms(s.r1));
        html += this.sliderHTML(uid + 'r2', 'Resistor R2', 100, 1000, 10, s.r2, fmtOhms(s.r2));
      } else if (this.expId === 4) {
        html += this.sliderHTML(uid + 'vin', 'Input Voltage (Vin)', 5, 24, 1, s.vin, s.vin + ' V');
        html += this.sliderHTML(uid + 'r1', 'Top Resistor R1', 200, 10000, 100, s.r1, fmtOhms(s.r1));
        html += this.sliderHTML(uid + 'r2', 'Bottom Resistor R2 (to GND)', 200, 10000, 100, s.r2, fmtOhms(s.r2));
        html += `
          <div class="control-group">
            <div class="control-header"><label>Loading Effect Test</label></div>
            <div class="toggle-row">
              <button type="button" class="toggle-chip ${!s.loadOn ? 'active' : ''}" data-vd-load="off">Unloaded (High-Z Sensor)</button>
              <button type="button" class="toggle-chip danger ${s.loadOn ? 'active' : ''}" data-vd-load="on">Attach Heavy Load (1 kΩ)</button>
            </div>
          </div>
        `;
      } else if (this.expId === 5) {
        html += `
          <div class="control-group">
            <div class="control-header"><label>Wiring Configuration</label></div>
            <div class="toggle-row">
              <button type="button" class="toggle-chip ${s.mode === 'divider' ? 'active' : ''}" data-pot-mode="divider">3-Pin Voltage Divider</button>
              <button type="button" class="toggle-chip ${s.mode === 'rheostat' ? 'active' : ''}" data-pot-mode="rheostat">2-Pin Rheostat Dimmer</button>
            </div>
          </div>
        `;
        html += this.sliderHTML(uid + 'v', 'Supply Voltage (Vin)', 5, 12, 1, s.v, s.v + ' V');
        html += this.sliderHTML(uid + 'alpha', 'Rotary Knob Position (α)', 0, 100, 1, Math.round(s.alpha * 100), Math.round(s.alpha * 100) + '%');
        html += this.sliderHTML(uid + 'pot', 'Total Track Resistance', 1000, 10000, 1000, s.potTotal, fmtOhms(s.potTotal));
      } else if (this.expId === 6) {
        html += `
          <div class="control-group">
            <div class="control-header"><label>SPDT Mode Switch</label></div>
            <div class="toggle-row">
              <button type="button" class="toggle-chip ${s.switchPos === 'charge' ? 'active' : ''}" data-rc-sw="charge">CHARGE (+Vs)</button>
              <button type="button" class="toggle-chip ${s.switchPos === 'discharge' ? 'active' : ''}" data-rc-sw="discharge">DISCHARGE (GND)</button>
              <button type="button" class="toggle-chip" data-rc-zero>Zero Cap (0 V)</button>
            </div>
          </div>
        `;
        html += this.sliderHTML(uid + 'v', 'Supply Voltage (Vs)', 5, 12, 1, s.v, s.v + ' V');
        html += this.sliderHTML(uid + 'r', 'Series Resistor (R)', 1000, 50000, 1000, s.r, fmtOhms(s.r));
        html += this.sliderHTML(uid + 'c', 'Capacitor (C)', 50, 500, 10, s.c, s.c + ' µF');
      } else if (this.expId === 7) {
        html += `
          <div class="control-group">
            <div class="control-header"><label>Experiment Mode</label></div>
            <div class="toggle-row">
              <button type="button" class="toggle-chip ${s.mode === 'dc_protect' ? 'active' : ''}" data-d7-mode="dc_protect">DC Polarity Protection</button>
              <button type="button" class="toggle-chip ${s.mode === 'ac_rect' ? 'active' : ''}" data-d7-mode="ac_rect">AC Half-Wave Rectifier</button>
            </div>
          </div>
        `;
        if (s.mode === 'dc_protect') {
          html += `
            <div class="control-group">
              <div class="control-header"><label>Battery Insertion Polarity</label></div>
              <div class="toggle-row">
                <button type="button" class="toggle-chip ${s.polarity === 'forward' ? 'active' : ''}" data-d7-pol="forward">Correct (+ to Anode)</button>
                <button type="button" class="toggle-chip danger ${s.polarity === 'reverse' ? 'active' : ''}" data-d7-pol="reverse">Reversed Battery!</button>
              </div>
            </div>
          `;
        } else {
          html += this.sliderHTML(uid + 'acp', 'AC Peak Amplitude (Vp)', 5, 16, 1, s.acPeak, s.acPeak + ' Vp');
          html += `
            <div class="control-group">
              <div class="control-header"><label>Filter Stage</label></div>
              <div class="toggle-row">
                <button type="button" class="toggle-chip ${!s.smoothCap ? 'active' : ''}" data-d7-cap="off">No Filter Cap (Raw)</button>
                <button type="button" class="toggle-chip ${s.smoothCap ? 'active' : ''}" data-d7-cap="on">100 µF Smoothing Cap ON</button>
              </div>
            </div>
          `;
        }
      } else if (this.expId === 8) {
        html += this.sliderHTML(uid + 'vb', 'Base Control Signal (Vb)', 0, 5, 0.1, s.vb, s.vb.toFixed(1) + ' V');
        html += this.sliderHTML(uid + 'rb', 'Base Resistor (Rb)', 1000, 22000, 500, s.rb, fmtOhms(s.rb));
        html += this.sliderHTML(uid + 'rc', 'Collector Load Resistor (Rc)', 220, 1000, 20, s.rc, fmtOhms(s.rc));
      } else if (this.expId === 9) {
        html += this.sliderHTML(uid + 'lux', 'Ambient Light (Sun → Pitch Night)', 5, 1000, 5, s.lux, s.lux + ' lux');
        html += this.sliderHTML(uid + 'rpot', 'Sensitivity Trim-Pot (R_pot)', 2000, 100000, 1000, s.rPot, fmtOhms(s.rPot));
      } else if (this.expId === 10) {
        html += this.sliderHTML(uid + 'r1', 'Timing Resistor R1', 1000, 50000, 1000, s.r1, fmtOhms(s.r1));
        html += this.sliderHTML(uid + 'r2', 'Timing Resistor R2', 5000, 100000, 1000, s.r2, fmtOhms(s.r2));
        html += this.sliderHTML(uid + 'c', 'Timing Capacitor C1', 2, 47, 1, s.c, s.c + ' µF');
        html += `
          <div class="control-group">
            <div class="control-header"><label>Piezo Buzzer Audio (Pin 3)</label></div>
            <div class="toggle-row">
              <button type="button" class="toggle-chip ${!s.soundOn ? 'active' : ''}" data-555-snd="off">Muted (LED Only)</button>
              <button type="button" class="toggle-chip ${s.soundOn ? 'active' : ''}" data-555-snd="on">Buzzer Sound ON</button>
            </div>
          </div>
        `;
      }

      this.controlsMount.innerHTML = html;

      // Wire up sliders
      const bindSlider = (key, suffix, fn) => {
        const el = this.controlsMount.querySelector('#' + uid + suffix);
        if (!el) return;
        const lbl = this.controlsMount.querySelector(`[data-val-for="${uid + suffix}"]`);
        el.addEventListener('input', () => {
          const val = parseFloat(el.value);
          fn(val, lbl);
        });
      };

      if (this.expId === 1) {
        bindSlider('v', 'v', (v, l) => { s.v = v; l.textContent = v.toFixed(1) + ' V'; });
        bindSlider('r', 'r', (v, l) => { s.r = v; l.textContent = fmtOhms(v); });
      } else if (this.expId === 2) {
        this.controlsMount.querySelectorAll('[data-led-color]').forEach(btn => {
          btn.addEventListener('click', () => { s.color = btn.dataset.ledColor; this.bindControls(); });
        });
        bindSlider('v', 'v', (v, l) => { s.v = v; l.textContent = v.toFixed(1) + ' V'; });
        bindSlider('r', 'r', (v, l) => { s.r = v; l.textContent = fmtOhms(v); });
      } else if (this.expId === 3) {
        this.controlsMount.querySelectorAll('[data-sp-mode]').forEach(btn => {
          btn.addEventListener('click', () => { s.mode = btn.dataset.spMode; this.bindControls(); });
        });
        const fbtn = this.controlsMount.querySelector('[data-sp-fault]');
        if (fbtn) fbtn.addEventListener('click', () => { s.faultR1 = !s.faultR1; this.bindControls(); });
        bindSlider('v', 'v', (v, l) => { s.v = v; l.textContent = v + ' V'; });
        bindSlider('r1', 'r1', (v, l) => { s.r1 = v; l.textContent = fmtOhms(v); });
        bindSlider('r2', 'r2', (v, l) => { s.r2 = v; l.textContent = fmtOhms(v); });
      } else if (this.expId === 4) {
        bindSlider('vin', 'vin', (v, l) => { s.vin = v; l.textContent = v + ' V'; });
        bindSlider('r1', 'r1', (v, l) => { s.r1 = v; l.textContent = fmtOhms(v); });
        bindSlider('r2', 'r2', (v, l) => { s.r2 = v; l.textContent = fmtOhms(v); });
        this.controlsMount.querySelectorAll('[data-vd-load]').forEach(btn => {
          btn.addEventListener('click', () => { s.loadOn = btn.dataset.vdLoad === 'on'; this.bindControls(); });
        });
      } else if (this.expId === 5) {
        this.controlsMount.querySelectorAll('[data-pot-mode]').forEach(btn => {
          btn.addEventListener('click', () => { s.mode = btn.dataset.potMode; this.bindControls(); });
        });
        bindSlider('v', 'v', (v, l) => { s.v = v; l.textContent = v + ' V'; });
        bindSlider('alpha', 'alpha', (v, l) => { s.alpha = v / 100; l.textContent = Math.round(v) + '%'; });
        bindSlider('pot', 'pot', (v, l) => { s.potTotal = v; l.textContent = fmtOhms(v); });
      } else if (this.expId === 6) {
        this.controlsMount.querySelectorAll('[data-rc-sw]').forEach(btn => {
          btn.addEventListener('click', () => { s.switchPos = btn.dataset.rcSw; this.bindControls(); });
        });
        const zbtn = this.controlsMount.querySelector('[data-rc-zero]');
        if (zbtn) zbtn.addEventListener('click', () => { s.vc = 0; s.history = []; });
        bindSlider('v', 'v', (v, l) => { s.v = v; l.textContent = v + ' V'; });
        bindSlider('r', 'r', (v, l) => { s.r = v; l.textContent = fmtOhms(v); });
        bindSlider('c', 'c', (v, l) => { s.c = v; l.textContent = v + ' µF'; });
      } else if (this.expId === 7) {
        this.controlsMount.querySelectorAll('[data-d7-mode]').forEach(btn => {
          btn.addEventListener('click', () => { s.mode = btn.dataset.d7Mode; this.bindControls(); });
        });
        this.controlsMount.querySelectorAll('[data-d7-pol]').forEach(btn => {
          btn.addEventListener('click', () => { s.polarity = btn.dataset.d7Pol; this.bindControls(); });
        });
        this.controlsMount.querySelectorAll('[data-d7-cap]').forEach(btn => {
          btn.addEventListener('click', () => { s.smoothCap = btn.dataset.d7Cap === 'on'; this.bindControls(); });
        });
        bindSlider('acp', 'acp', (v, l) => { s.acPeak = v; l.textContent = v + ' Vp'; });
      } else if (this.expId === 8) {
        bindSlider('vb', 'vb', (v, l) => { s.vb = v; l.textContent = v.toFixed(1) + ' V'; });
        bindSlider('rb', 'rb', (v, l) => { s.rb = v; l.textContent = fmtOhms(v); });
        bindSlider('rc', 'rc', (v, l) => { s.rc = v; l.textContent = fmtOhms(v); });
      } else if (this.expId === 9) {
        bindSlider('lux', 'lux', (v, l) => { s.lux = v; l.textContent = v + ' lux'; });
        bindSlider('rpot', 'rpot', (v, l) => { s.rPot = v; l.textContent = fmtOhms(v); });
      } else if (this.expId === 10) {
        bindSlider('r1', 'r1', (v, l) => { s.r1 = v; l.textContent = fmtOhms(v); });
        bindSlider('r2', 'r2', (v, l) => { s.r2 = v; l.textContent = fmtOhms(v); });
        bindSlider('c', 'c', (v, l) => { s.c = v; l.textContent = v + ' µF'; });
        this.controlsMount.querySelectorAll('[data-555-snd]').forEach(btn => {
          btn.addEventListener('click', () => { s.soundOn = btn.dataset['555Snd'] === 'on'; this.bindControls(); });
        });
      }
    }

    setDMM(cells) {
      this.dmmStrip.innerHTML = cells.map(c => `
        <div class="dmm-cell">
          <span class="dmm-label">${c.label}</span>
          <span class="dmm-value ${c.cls || ''}">${c.value}</span>
        </div>
      `).join('');
    }

    updateMissionStatus(passed, dangerMsg) {
      if (dangerMsg) {
        this.missionBox.className = 'mission-box mission-danger';
        this.missionBox.querySelector('.mission-label').textContent = 'SAFETY ALERT';
        this.missionTextEl.textContent = dangerMsg;
        return;
      }
      if (passed && !this.missionPassed) {
        this.missionPassed = true;
        this.onMissionPass(this.expId);
      }
      if (this.missionPassed) {
        this.missionBox.className = 'mission-box mission-complete';
        this.missionBox.querySelector('.mission-label').textContent = 'MISSION VERIFIED ✓';
        this.missionTextEl.textContent = 'Objective achieved! ' + this.exp.missionText;
      } else {
        this.missionBox.className = 'mission-box';
        this.missionBox.querySelector('.mission-label').textContent = 'BENCH MISSION';
        this.missionTextEl.textContent = this.exp.missionText;
      }
    }

    loop(now) {
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
      this.lastFrame = now;
      this.draw(dt);
      this.rafId = requestAnimationFrame(this.loop);
    }

    draw(dt) {
      const ctx = this.ctx;
      const W = this.canvas.width;
      const H = this.canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#08120d';
      ctx.fillRect(0, 0, W, H);

      switch (this.expId) {
        case 1: this.drawExp1(ctx, dt); break;
        case 2: this.drawExp2(ctx, dt); break;
        case 3: this.drawExp3(ctx, dt); break;
        case 4: this.drawExp4(ctx, dt); break;
        case 5: this.drawExp5(ctx, dt); break;
        case 6: this.drawExp6(ctx, dt); break;
        case 7: this.drawExp7(ctx, dt); break;
        case 8: this.drawExp8(ctx, dt); break;
        case 9: this.drawExp9(ctx, dt); break;
        case 10: this.drawExp10(ctx, dt); break;
      }
    }

    /* EXP 1: Ohm's Law + Live V-I Curve */
    drawExp1(ctx, dt) {
      const { v, r } = this.state;
      const I = v / r;
      const P = v * I;
      const overheat = P > 0.25;
      this.flowPhase = (this.flowPhase + dt * clamp(I * 18, 0.04, 1.4)) % 1;

      // Circuit on left half
      const loop = [[110, 100], [340, 100], [340, 340], [110, 340], [110, 100]];
      drawWire(ctx, [[110, 100], [340, 100]]);
      drawWire(ctx, [[340, 340], [110, 340]]);
      drawBatteryV(ctx, 110, 100, 340, v.toFixed(1) + 'V');
      drawResistorV(ctx, 340, 100, 340, fmtOhms(r), overheat, 18);
      drawFlowDots(ctx, loop, this.flowPhase, I, overheat ? '#f87171' : '#34d399', 12);

      // Ammeter badge on top rail
      ctx.save();
      ctx.fillStyle = '#102319';
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(225, 100, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#34d399';
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('A', 225, 105);
      ctx.fillStyle = '#d9ae59';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(fmtCurrent(I), 225, 70);
      ctx.restore();

      // V-I Characteristic Graph on right
      const gx = 430, gy = 70, gw = 260, gh = 290;
      drawScopeFrame(ctx, gx, gy, gw, gh, 'V-I LINEAR CURVE (Slope = 1/R)');
      ctx.save();
      // Axes
      const ox = gx + 34, oy = gy + gh - 30, pw = gw - 50, ph = gh - 64;
      ctx.strokeStyle = 'rgba(244,241,232,0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(ox, oy - ph); ctx.lineTo(ox, oy); ctx.lineTo(ox + pw, oy);
      ctx.stroke();

      // Line for current R up to 24V (y max = 100 mA)
      const iAt24 = 24 / r;
      const yEnd = oy - clamp(iAt24 / 0.1, 0, 1) * ph;
      const xEnd = iAt24 > 0.1 ? ox + ((0.1 * r) / 24) * pw : ox + pw;
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(xEnd, yEnd);
      ctx.stroke();

      // Current operating point
      const px = ox + (v / 24) * pw;
      const py = oy - clamp(I / 0.1, 0, 1) * ph;
      ctx.fillStyle = overheat ? '#f87171' : '#fbbf24';
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#e5e7eb';
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Voltage (0–24 V)', ox + pw / 2, oy + 20);
      ctx.textAlign = 'left';
      ctx.fillText('100 mA', gx + 8, oy - ph + 6);
      ctx.fillText(`(${v.toFixed(1)}V, ${(I * 1000).toFixed(1)}mA)`, clamp(px - 20, ox + 4, gx + gw - 108), Math.max(oy - ph + 18, py - 12));
      ctx.restore();

      this.setDMM([
        { label: 'Voltage (V)', value: v.toFixed(1) + ' V' },
        { label: 'Current (I)', value: fmtCurrent(I), cls: overheat ? 'danger' : '' },
        { label: 'Resistance (R)', value: fmtOhms(r), cls: 'amber' },
        { label: 'Power (P)', value: fmtPower(P), cls: overheat ? 'danger' : '' }
      ]);

      const pass = Math.abs(v - 12) < 0.05 && I >= 0.0195 && I <= 0.0205 && !overheat;
      this.updateMissionStatus(pass, overheat ? `Resistor dissipating ${fmtPower(P)} (> 250 mW ¼W limit)! Increase R or reduce V.` : null);
    }

    /* EXP 2: LED & Current-Limiting Resistor */
    drawExp2(ctx, dt) {
      const { v, r, color } = this.state;
      const spec = LED_SPECS[color];
      const conducts = v > spec.vf;
      const I = conducts ? (v - spec.vf) / r : 0;
      const burned = I > 0.030;
      const vr = conducts ? (v - spec.vf) : 0;
      const brightness = burned ? 0 : clamp(I / 0.020, 0, 1.15);

      if (!burned && I > 0) {
        this.flowPhase = (this.flowPhase + dt * clamp(I * 22, 0.04, 1.6)) % 1;
      }

      const loop = [[130, 95], [560, 95], [560, 345], [130, 345], [130, 95]];
      drawBatteryV(ctx, 130, 95, 345, v.toFixed(1) + 'V DC');
      drawResistorH(ctx, 130, 95, 430, `R = ${fmtOhms(r)} (Vr=${vr.toFixed(1)}V)`, I * I * r > 0.25);
      drawWire(ctx, [[430, 95], [560, 95], [560, 198]]);
      drawWire(ctx, [[560, 232], [560, 345], [130, 345]]);
      drawLED(ctx, 560, 215, brightness, spec, burned, `${spec.name} LED (Vf=${spec.vf}V)`);
      if (!burned && I > 0) {
        drawFlowDots(ctx, loop, this.flowPhase, I, spec.hex, 14);
      }

      // Safe Current Gauge Bar at bottom center
      const bx = 200, by = 225, bw = 270, bh = 22;
      ctx.save();
      ctx.fillStyle = '#0f2017';
      ctx.strokeStyle = 'rgba(244,241,232,0.22)';
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 6);
      ctx.fill();
      ctx.stroke();

      // Optimal zone 15-22 mA out of 35 mA scale
      ctx.fillStyle = 'rgba(52, 211, 153, 0.25)';
      ctx.fillRect(bx + (15 / 35) * bw, by + 2, (7 / 35) * bw, bh - 4);
      ctx.fillStyle = 'rgba(248, 113, 113, 0.25)';
      ctx.fillRect(bx + (30 / 35) * bw, by + 2, (5 / 35) * bw, bh - 4);

      const fillW = clamp((I * 1000) / 35, 0, 1) * bw;
      ctx.fillStyle = burned ? '#ef4444' : (I >= 0.015 && I <= 0.022 ? '#34d399' : '#fbbf24');
      ctx.fillRect(bx + 2, by + 4, Math.max(0, fillW - 4), bh - 8);

      ctx.fillStyle = '#e5e7eb';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('LED CURRENT SAFE BAND (15–22 mA optimal, >30 mA burnout)', bx, by - 10);
      ctx.fillText('0 mA', bx, by + 38);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#34d399';
      ctx.fillText('20 mA', bx + (20 / 35) * bw, by + 38);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#f87171';
      ctx.fillText('35 mA MAX', bx + bw, by + 38);
      ctx.restore();

      this.setDMM([
        { label: 'LED Current (If)', value: burned ? 'OPEN (BURNT)' : fmtCurrent(I), cls: burned ? 'danger' : '' },
        { label: 'LED Drop (Vf)', value: conducts ? spec.vf.toFixed(1) + ' V' : v.toFixed(1) + ' V (OFF)', cls: 'amber' },
        { label: 'Resistor Drop', value: vr.toFixed(2) + ' V' },
        { label: 'Status', value: burned ? 'OVERCURRENT!' : (!conducts ? 'Vs < Vf (OFF)' : (I >= 0.015 && I <= 0.022 ? 'OPTIMAL' : 'SAFE')), cls: burned ? 'danger' : '' }
      ]);

      const pass = color === 'red' && Math.abs(v - 9) < 0.05 && !burned && I >= 0.015 && I <= 0.022;
      this.updateMissionStatus(pass, burned ? `Current reached ${(I * 1000).toFixed(1)} mA (> 30 mA max)! Increase series resistor R immediately.` : null);
    }

    /* EXP 3: Series & Parallel + Fault Simulation */
    drawExp3(ctx, dt) {
      const { v, r1, r2, mode, faultR1 } = this.state;
      let req, it, i1, i2, v1, v2;

      if (mode === 'series') {
        if (faultR1) {
          req = Infinity; it = 0; i1 = 0; i2 = 0; v1 = v; v2 = 0;
        } else {
          req = r1 + r2;
          it = v / req; i1 = it; i2 = it;
          v1 = it * r1; v2 = it * r2;
        }
      } else {
        i1 = faultR1 ? 0 : v / r1;
        i2 = v / r2;
        it = i1 + i2;
        req = faultR1 ? r2 : (r1 * r2) / (r1 + r2);
        v1 = faultR1 ? 0 : v;
        v2 = v;
      }

      this.flowPhase = (this.flowPhase + dt * clamp(it * 15, 0.04, 1.5)) % 1;

      if (mode === 'series') {
        const loop = [[120, 100], [590, 100], [590, 340], [120, 340], [120, 100]];
        drawBatteryV(ctx, 120, 100, 340, v + 'V DC');
        if (faultR1) {
          drawWire(ctx, [[120, 100], [220, 100]]);
          drawWire(ctx, [[290, 100], [360, 100]]);
          ctx.save();
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(220, 100); ctx.lineTo(250, 74); ctx.stroke();
          ctx.fillStyle = '#fca5a5';
          ctx.font = '700 12px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('R1 OPEN FAULT — ALL CURRENT STOPPED', 355, 62);
          ctx.restore();
        } else {
          drawResistorH(ctx, 120, 100, 360, `R1=${fmtOhms(r1)} (${v1.toFixed(1)}V)`);
        }
        drawResistorH(ctx, 360, 100, 590, `R2=${fmtOhms(r2)} (${v2.toFixed(1)}V)`);
        drawWire(ctx, [[590, 100], [590, 340], [120, 340]]);
        if (!faultR1) drawFlowDots(ctx, loop, this.flowPhase, it, '#34d399', 14);
      } else {
        drawBatteryV(ctx, 120, 100, 340, v + 'V DC');
        drawWire(ctx, [[120, 100], [540, 100]]);
        drawWire(ctx, [[120, 340], [540, 340]]);
        drawNode(ctx, 330, 100); drawNode(ctx, 330, 340);

        if (faultR1) {
          drawWire(ctx, [[330, 100], [330, 175]]);
          drawWire(ctx, [[330, 265], [330, 340]]);
          ctx.save();
          ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(330, 175); ctx.lineTo(352, 205); ctx.stroke();
          ctx.fillStyle = '#fca5a5';
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('R1 OPEN (0 mA)', 330, 232);
          ctx.restore();
        } else {
          drawResistorV(ctx, 330, 100, 340, `R1=${fmtOhms(r1)} (${fmtCurrent(i1)})`, false, 16);
          drawFlowDots(ctx, [[120, 100], [330, 100], [330, 340], [120, 340], [120, 100]], this.flowPhase, i1, '#34d399', 9);
        }

        drawResistorV(ctx, 540, 100, 340, `R2=${fmtOhms(r2)} (${fmtCurrent(i2)})`, false, 16);
        drawFlowDots(ctx, [[120, 100], [540, 100], [540, 340], [120, 340], [120, 100]], this.flowPhase, i2, '#fbbf24', 11);

        if (faultR1) {
          ctx.save();
          ctx.fillStyle = '#34d399';
          ctx.font = '700 12px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('PARALLEL RESILIENCE: R2 STILL RECEIVES FULL ' + v + 'V!', 420, 62);
          ctx.restore();
        }
      }

      this.setDMM([
        { label: 'Req Total', value: Number.isFinite(req) ? fmtOhms(req) : 'OPEN (∞)', cls: 'amber' },
        { label: 'Total Current', value: fmtCurrent(it) },
        { label: 'Branch I1', value: fmtCurrent(i1), cls: faultR1 ? 'danger' : '' },
        { label: 'Branch I2', value: fmtCurrent(i2) }
      ]);

      const pass = mode === 'parallel' && !faultR1 && req <= 250;
      this.updateMissionStatus(pass, null);
    }

    /* EXP 4: Voltage Divider Network */
    drawExp4(ctx, dt) {
      const { vin, r1, r2, loadOn } = this.state;
      const r2Eff = loadOn ? (r2 * 1000) / (r2 + 1000) : r2;
      const vout = vin * (r2Eff / (r1 + r2Eff));
      const voutUnloaded = vin * (r2 / (r1 + r2));
      const idiv = vin / (r1 + r2Eff);
      this.flowPhase = (this.flowPhase + dt * clamp(idiv * 45, 0.05, 1.3)) % 1;

      drawBatteryV(ctx, 110, 80, 360, vin + 'V Vin');
      drawWire(ctx, [[110, 80], [310, 80]]);
      drawResistorV(ctx, 310, 80, 220, `R1 = ${fmtOhms(r1)}`, false, 18);
      drawResistorV(ctx, 310, 220, 360, `R2 = ${fmtOhms(r2)}`, false, 18);
      drawWire(ctx, [[310, 360], [110, 360]]);
      drawWire(ctx, [[310, 220], [490, 220]]);
      drawNode(ctx, 310, 220, '#fbbf24');
      drawFlowDots(ctx, [[110, 80], [310, 80], [310, 360], [110, 360], [110, 80]], this.flowPhase, idiv, '#34d399', 12);

      if (loadOn) {
        drawResistorV(ctx, 490, 220, 360, 'RL = 1 kΩ', true, 16);
        drawWire(ctx, [[490, 360], [310, 360]]);
      } else {
        drawNode(ctx, 490, 220, '#38bdf8');
        ctx.save();
        ctx.fillStyle = '#38bdf8';
        ctx.font = '600 12px "JetBrains Mono", monospace';
        ctx.fillText('Vout Probe (High-Z)', 505, 224);
        ctx.restore();
      }

      // Voltage Ratio Visual Bar on top right
      drawScopeFrame(ctx, 455, 65, 235, 118, 'OUTPUT VOLTAGE GAUGE');
      ctx.save();
      const barX = 472, barY = 108, barW = 200, barH = 22;
      ctx.fillStyle = '#13271d';
      ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = loadOn ? '#f87171' : '#34d399';
      ctx.fillRect(barX, barY, (vout / vin) * barW, barH);
      ctx.fillStyle = '#f4f1e8';
      ctx.font = '700 15px "JetBrains Mono", monospace';
      ctx.fillText(`Vout = ${vout.toFixed(2)} V`, barX, barY + 46);
      if (loadOn) {
        ctx.fillStyle = '#fca5a5';
        ctx.font = '600 10.5px "JetBrains Mono", monospace';
        ctx.fillText(`Loaded sag: -${(voutUnloaded - vout).toFixed(2)} V`, barX, barY + 64);
      }
      ctx.restore();

      this.setDMM([
        { label: 'Vout Measured', value: vout.toFixed(2) + ' V', cls: loadOn ? 'danger' : '' },
        { label: 'Unloaded Theory', value: voutUnloaded.toFixed(2) + ' V', cls: 'amber' },
        { label: 'Ratio Vout/Vin', value: ((vout / vin) * 100).toFixed(1) + '%' },
        { label: 'Divider Current', value: fmtCurrent(idiv) }
      ]);

      const pass = Math.abs(vin - 12) < 0.05 && !loadOn && vout >= 3.15 && vout <= 3.45;
      this.updateMissionStatus(pass, null);
    }

    /* EXP 5: Potentiometer Dimmer & Rotary Wiper */
    drawExp5(ctx, dt) {
      const { v, potTotal, alpha, mode } = this.state;
      const rTop = (1 - alpha) * potTotal;
      const rBot = alpha * potTotal;
      let vOut, lampI, brightness;

      if (mode === 'divider') {
        vOut = v * alpha;
        lampI = vOut > 1.8 ? (vOut - 1.8) / 220 : 0;
        brightness = clamp(lampI / 0.022, 0, 1.1);
      } else {
        const rSeries = 220 + (1 - alpha) * (potTotal * 0.25);
        lampI = v > 1.8 ? (v - 1.8) / rSeries : 0;
        vOut = lampI * 220 + (v > 1.8 ? 1.8 : v);
        brightness = clamp(lampI / 0.022, 0, 1.1);
      }

      this.flowPhase = (this.flowPhase + dt * clamp(lampI * 25 + 0.06, 0.06, 1.4)) % 1;

      // Left: Potentiometer schematic + movable wiper
      drawBatteryV(ctx, 95, 85, 355, v + 'V');
      drawWire(ctx, [[95, 85], [270, 85]]);
      drawResistorV(ctx, 270, 85, 355, fmtOhms(potTotal), false, -20);
      if (mode === 'divider') {
        drawWire(ctx, [[270, 355], [95, 355]]);
      } else {
        drawWire(ctx, [[270, 355], [270, 375]]);
        ctx.save();
        ctx.fillStyle = '#9ca3af'; ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText('Pin 1 (Open)', 240, 392);
        ctx.restore();
      }

      // Wiper arrow moves vertically along track (y=310 at 0% -> y=130 at 100%)
      const wy = 310 - alpha * 180;
      drawWire(ctx, [[285, wy], [420, wy]], '#fbbf24', 3);
      ctx.save();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(280, wy); ctx.lineTo(295, wy - 7); ctx.lineTo(295, wy + 7); ctx.closePath();
      ctx.fill();
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(`Wiper Pin 2 (${Math.round(alpha * 100)}%)`, 305, wy - 10);
      ctx.restore();

      // Tactical Map Lamp on right
      drawWire(ctx, [[420, wy], [540, wy], [540, 225]]);
      drawWire(ctx, [[540, 260], [540, 355], [95, 355]]);
      drawLED(ctx, 540, 242, brightness, LED_SPECS.amber, false, 'Tactical Map Lamp');

      // Rotary Dial Visual top-right
      const cx = 615, cy = 112, rad = 42;
      ctx.save();
      ctx.fillStyle = '#12231a';
      ctx.strokeStyle = '#c29134';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const angle = (-225 + alpha * 270) * (Math.PI / 180);
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * (rad - 8), cy + Math.sin(angle) * (rad - 8));
      ctx.stroke();
      ctx.fillStyle = '#e5e7eb';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('KNOB ' + Math.round(alpha * 100) + '%', cx, cy + rad + 18);
      ctx.restore();

      this.setDMM([
        { label: 'Wiper Voltage', value: vOut.toFixed(2) + ' V' },
        { label: 'R_top (Pin3–2)', value: fmtOhms(rTop), cls: 'amber' },
        { label: 'R_bot (Pin2–1)', value: fmtOhms(rBot), cls: 'amber' },
        { label: 'Lamp Current', value: fmtCurrent(lampI) }
      ]);

      const pass = mode === 'divider' && Math.abs(v - 9) < 0.1 && vOut >= 3.0 && vOut <= 3.6;
      this.updateMissionStatus(pass, null);
    }

    /* EXP 6: RC Capacitor Charge & Discharge Timer */
    drawExp6(ctx, dt) {
      const s = this.state;
      const tau = s.r * (s.c * 1e-6); // seconds
      const target = s.switchPos === 'charge' ? s.v : 0;
      s.vc += (target - s.vc) * (1 - Math.exp(-dt / Math.max(0.05, tau)));
      const iNow = (target - s.vc) / s.r;
      s.simTime += dt;
      s.history.push(s.vc / s.v);
      if (s.history.length > 220) s.history.shift();

      this.flowPhase = (this.flowPhase + dt * clamp(iNow * 400, -1.2, 1.2)) % 1;

      // Left schematic
      drawBatteryV(ctx, 85, 90, 355, s.v + 'V');
      drawWire(ctx, [[85, 90], [160, 90]]);
      // Switch indicator
      ctx.save();
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(205, 90);
      ctx.lineTo(160, s.switchPos === 'charge' ? 90 : 122);
      ctx.stroke();
      drawNode(ctx, 205, 90, '#fbbf24');
      ctx.fillStyle = '#fbbf24'; ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.fillText(s.switchPos.toUpperCase(), 155, 72);
      ctx.restore();

      drawResistorH(ctx, 205, 90, 330, fmtOhms(s.r));
      drawWire(ctx, [[330, 90], [330, 195]]);
      drawWire(ctx, [[330, 235], [330, 355], [85, 355]]);

      // Capacitor plates with charge fill
      const fillPct = clamp(s.vc / s.v, 0, 1);
      ctx.save();
      ctx.fillStyle = `rgba(52, 211, 153, ${0.12 + fillPct * 0.65})`;
      ctx.fillRect(306, 198, 48, 34);
      ctx.strokeStyle = '#34d399'; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(302, 196); ctx.lineTo(358, 196);
      ctx.moveTo(302, 234); ctx.lineTo(358, 234);
      ctx.stroke();
      ctx.fillStyle = '#f4f1e8'; ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${s.c} µF`, 330, 260);
      ctx.fillStyle = '#34d399';
      ctx.fillText(`${Math.round(fillPct * 100)}%`, 330, 220);
      ctx.restore();

      // Right: Live RC Oscilloscope
      const gx = 395, gy = 65, gw = 300, gh = 305;
      drawScopeFrame(ctx, gx, gy, gw, gh, `OSCILLOSCOPE · τ = ${tau.toFixed(2)} s (5τ = ${(tau * 5).toFixed(1)} s)`);
      ctx.save();
      const oy = gy + gh - 26, ph = gh - 64;
      // 63.2% reference line
      const y63 = oy - 0.632 * ph;
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.beginPath(); ctx.moveTo(gx + 10, y63); ctx.lineTo(gx + gw - 10, y63); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#fbbf24'; ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText('63.2% (1τ)', gx + 14, y63 - 5);

      if (s.history.length > 1) {
        ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.6;
        ctx.beginPath();
        s.history.forEach((norm, idx) => {
          const px = gx + 12 + (idx / 220) * (gw - 24);
          const py = oy - clamp(norm, 0, 1) * ph;
          idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        });
        ctx.stroke();
      }
      ctx.restore();

      this.setDMM([
        { label: 'Cap Voltage Vc', value: s.vc.toFixed(2) + ' V' },
        { label: 'Time Constant τ', value: tau.toFixed(2) + ' s', cls: 'amber' },
        { label: 'Charge Level', value: (fillPct * 100).toFixed(1) + '%' },
        { label: 'Instant Current', value: fmtCurrent(iNow) }
      ]);

      const pass = tau >= 1.8 && tau <= 2.2 && s.switchPos === 'charge' && fillPct >= 0.632;
      this.updateMissionStatus(pass, null);
    }

    /* EXP 7: Diode Polarity Protection & AC Half-Wave Rectifier */
    drawExp7(ctx, dt) {
      const s = this.state;
      s.phase = (s.phase + dt * 3.8) % (Math.PI * 2);

      if (s.mode === 'dc_protect') {
        const rev = s.polarity === 'reverse';
        const vLoad = rev ? 0 : 9.0 - 0.7;
        const iLoad = vLoad / 1000;
        if (!rev) this.flowPhase = (this.flowPhase + dt * 0.45) % 1;

        drawBatteryV(ctx, 120, 100, 340, '9.0V Batt', rev);
        drawWire(ctx, [[120, 100], [285, 100]]);
        drawWire(ctx, [[340, 100], [540, 100]]);
        drawResistorV(ctx, 540, 100, 340, 'Radio Load (1 kΩ)', false, 16);
        drawWire(ctx, [[540, 340], [120, 340]]);

        // 1N4007 Diode symbol horizontally at (285..340, 100)
        ctx.save();
        ctx.fillStyle = rev ? '#7f1d1d' : '#34d399';
        ctx.strokeStyle = rev ? '#f87171' : '#34d399';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(295, 84); ctx.lineTo(295, 116); ctx.lineTo(328, 100); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(330, 82); ctx.lineTo(330, 118); ctx.stroke();
        ctx.fillStyle = '#f4f1e8'; ctx.font = '600 12px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('1N4007 (Silver Band = Cathode)', 315, 68);
        ctx.fillStyle = rev ? '#34d399' : '#fbbf24';
        ctx.fillText(rev ? 'REVERSE BLOCKED — FIELD RADIO SAFE!' : 'FORWARD CONDUCTING (Vf = 0.7 V)', 340, 230);
        ctx.restore();

        if (!rev) drawFlowDots(ctx, [[120, 100], [540, 100], [540, 340], [120, 340], [120, 100]], this.flowPhase, iLoad, '#34d399', 12);

        this.setDMM([
          { label: 'Diode State', value: rev ? 'BLOCKING' : 'FORWARD ON', cls: rev ? 'amber' : '' },
          { label: 'Load Voltage', value: vLoad.toFixed(2) + ' V' },
          { label: 'Load Current', value: fmtCurrent(iLoad) },
          { label: 'Radio Protection', value: rev ? 'PROTECTED ✓' : 'NORMAL', cls: '' }
        ]);
        this.updateMissionStatus(false, null);
      } else {
        // AC Half-Wave Rectifier + Dual-Trace Oscilloscope
        const vpOut = Math.max(0, s.acPeak - 0.7);
        const vdc = s.smoothCap ? vpOut * 0.91 : vpOut / Math.PI;
        const ripple = s.smoothCap ? vpOut * 0.14 : vpOut;

        drawScopeFrame(ctx, 40, 42, 640, 366, 'DUAL-TRACE OSCILLOSCOPE · Dashed = AC Input | Solid Green = Rectified Output');
        const midY = 235, ampPx = 115;
        ctx.save();
        // Zero axis
        ctx.strokeStyle = 'rgba(244,241,232,0.28)';
        ctx.beginPath(); ctx.moveTo(56, midY); ctx.lineTo(664, midY); ctx.stroke();

        // AC Input dashed amber
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= 600; x += 4) {
          const theta = (x / 600) * Math.PI * 4 - s.phase;
          const y = midY - Math.sin(theta) * (s.acPeak / 16) * ampPx;
          x === 0 ? ctx.moveTo(58 + x, y) : ctx.lineTo(58 + x, y);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Rectified Output solid emerald
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 3;
        ctx.beginPath();
        let capV = 0;
        for (let x = 0; x <= 600; x += 3) {
          const theta = (x / 600) * Math.PI * 4 - s.phase;
          const raw = Math.max(0, Math.sin(theta) * s.acPeak - 0.7);
          let outV = raw;
          if (s.smoothCap) {
            capV = Math.max(raw, capV * 0.9965);
            outV = capV;
          }
          const y = midY - (outV / 16) * ampPx;
          x === 0 ? ctx.moveTo(58 + x, y) : ctx.lineTo(58 + x, y);
        }
        ctx.stroke();

        ctx.fillStyle = '#34d399'; ctx.font = '600 11.5px "JetBrains Mono", monospace';
        ctx.fillText(s.smoothCap ? '100 µF FILTER CAP ENGAGED — SMOOTH DC OUTPUT' : 'UNFILTERED HALF-WAVE — NEGATIVE HALF CLIPPED', 64, 392);
        ctx.restore();

        this.setDMM([
          { label: 'AC Peak In', value: s.acPeak.toFixed(1) + ' Vp', cls: 'amber' },
          { label: 'Rectified Peak', value: vpOut.toFixed(1) + ' V' },
          { label: 'Avg DC Out', value: vdc.toFixed(2) + ' V' },
          { label: 'Ripple Vpp', value: ripple.toFixed(2) + ' V', cls: s.smoothCap ? '' : 'amber' }
        ]);

        const pass = s.mode === 'ac_rect' && s.smoothCap;
        this.updateMissionStatus(pass, null);
      }
    }

    /* EXP 8: BJT NPN Transistor Switch */
    drawExp8(ctx, dt) {
      const { vcc, vb, rb, rc, beta } = this.state;
      const ib = vb > 0.7 ? (vb - 0.7) / rb : 0;
      const icSat = (vcc - 2.0 - 0.2) / rc; // 12V beacon LED (~2V drop) + Rc
      let ic, region, vce;
      if (ib <= 0) {
        ic = 0; vce = vcc; region = 'CUT-OFF';
      } else if (ib * beta >= icSat) {
        ic = icSat; vce = 0.2; region = 'SATURATION';
      } else {
        ic = ib * beta;
        vce = Math.max(0.2, vcc - 2.0 - ic * rc);
        region = 'ACTIVE';
      }
      const brightness = clamp(ic / icSat, 0, 1);
      this.flowPhase = (this.flowPhase + dt * clamp(ic * 25, 0.04, 1.5)) % 1;

      // Draw NPN Transistor centered at (370, 260)
      const tx = 370, ty = 260;
      // Base input circuit
      drawWire(ctx, [[75, ty], [160, ty]]);
      drawResistorH(ctx, 160, ty, 325, `Rb=${fmtOhms(rb)}`);
      drawWire(ctx, [[325, ty], [tx - 16, ty]]);

      // Collector +12V rail & beacon load
      drawWire(ctx, [[tx + 12, 65], [tx + 12, 100]]);
      drawResistorV(ctx, tx + 12, 85, 165, `Rc=${fmtOhms(rc)}`, false, 18);
      drawWire(ctx, [[tx + 12, 165], [tx + 12, 185]]);
      drawLED(ctx, tx + 12, 200, brightness, LED_SPECS.amber, false, '');
      drawWire(ctx, [[tx + 12, 214], [tx + 12, ty - 22]]);

      // Emitter to GND
      drawWire(ctx, [[tx + 12, ty + 22], [tx + 12, 365]]);
      drawGround(ctx, tx + 12, 365);

      // Transistor circle & junctions
      ctx.save();
      ctx.strokeStyle = region === 'SATURATION' ? '#34d399' : (region === 'ACTIVE' ? '#fbbf24' : '#9ca3af');
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(tx, ty, 28, 0, Math.PI * 2); ctx.stroke();
      // Base bar
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(tx - 12, ty - 16); ctx.lineTo(tx - 12, ty + 16); ctx.stroke();
      // Collector & Emitter legs
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(tx - 12, ty - 8); ctx.lineTo(tx + 12, ty - 22);
      ctx.moveTo(tx - 12, ty + 8); ctx.lineTo(tx + 12, ty + 22);
      ctx.stroke();
      // Emitter arrow
      ctx.fillStyle = ctx.strokeStyle;
      ctx.beginPath();
      ctx.moveTo(tx + 12, ty + 22); ctx.lineTo(tx + 2, ty + 20); ctx.lineTo(tx + 7, ty + 12); ctx.closePath();
      ctx.fill();

      // Labels
      ctx.fillStyle = '#34d399'; ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillText('+12V Supply', tx - 28, 52);
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(`Vb = ${vb.toFixed(1)}V`, 64, ty - 14);
      ctx.fillStyle = '#e5e7eb';
      ctx.fillText('B', tx - 38, ty - 8);
      ctx.fillText('C', tx + 26, ty - 24);
      ctx.fillText('E', tx + 26, ty + 32);

      // Region Status Box on right
      drawScopeFrame(ctx, 495, 95, 195, 195, 'BJT OPERATING STATE');
      ctx.fillStyle = region === 'SATURATION' ? '#34d399' : (region === 'ACTIVE' ? '#fbbf24' : '#9ca3af');
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.fillText(region, 512, 152);
      ctx.fillStyle = '#e5e7eb'; ctx.font = '500 11.5px "JetBrains Mono", monospace';
      ctx.fillText(`Gain β = ${beta}`, 512, 184);
      ctx.fillText(`Ib = ${fmtCurrent(ib)}`, 512, 208);
      ctx.fillText(`Ic = ${fmtCurrent(ic)}`, 512, 232);
      ctx.fillText(`Vce = ${vce.toFixed(2)} V`, 512, 256);
      ctx.restore();

      if (ic > 0) {
        drawFlowDots(ctx, [[tx + 12, 65], [tx + 12, 365]], this.flowPhase, ic, '#fbbf24', 8);
      }

      this.setDMM([
        { label: 'Operating Mode', value: region, cls: region === 'SATURATION' ? '' : 'amber' },
        { label: 'Base Current Ib', value: fmtCurrent(ib) },
        { label: 'Collector Ic', value: fmtCurrent(ic) },
        { label: 'Vce Voltage', value: vce.toFixed(2) + ' V', cls: 'amber' }
      ]);

      const pass = region === 'SATURATION' && vce <= 0.3;
      this.updateMissionStatus(pass, null);
    }

    /* EXP 9: LDR Automatic Night Perimeter Light */
    drawExp9(ctx, dt) {
      const s = this.state;
      // Realistic CdS LDR curve: ~500 Ohm at 1000 lux -> ~120 kOhm at 5 lux
      const rLdr = Math.round(500 * Math.pow(1000 / Math.max(5, s.lux), 1.03));
      const vBase = s.vcc * (rLdr / (s.rPot + rLdr));
      const isOn = vBase >= 0.72;
      const brightness = isOn ? clamp((vBase - 0.65) / 0.35, 0, 1) : 0;

      if (s.lux >= 250 && !isOn) s.sawDayOff = true;
      if (s.lux <= 80 && isOn) s.sawNightOn = true;

      // Sky ambient backdrop inside left sensor chamber
      const skyFrac = clamp((s.lux - 5) / 995, 0, 1);
      ctx.save();
      ctx.fillStyle = `rgb(${Math.round(12 + skyFrac * 55)}, ${Math.round(24 + skyFrac * 92)}, ${Math.round(20 + skyFrac * 70)})`;
      ctx.beginPath(); ctx.roundRect(36, 48, 220, 354, 12); ctx.fill();
      ctx.strokeStyle = 'rgba(244,241,232,0.18)'; ctx.stroke();

      // Sun / Moon icon
      ctx.fillStyle = skyFrac > 0.25 ? '#fbbf24' : '#cbd5e1';
      ctx.beginPath(); ctx.arc(146, 118, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      const labelSky = s.lux > 300 ? 'DAYLIGHT' : (s.lux > 80 ? 'DUSK / TWILIGHT' : 'NIGHT / DARK');
      ctx.fillText(`${labelSky} (${s.lux} lux)`, 146, 170);
      ctx.fillStyle = '#d9ae59';
      ctx.fillText(`R_LDR = ${fmtOhms(rLdr)}`, 146, 192);

      // Light rays onto LDR circle
      const ldrY = 290;
      ctx.strokeStyle = `rgba(251, 191, 36, ${0.15 + skyFrac * 0.75})`;
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(146 + i * 24, 212);
        ctx.lineTo(146 + i * 12, ldrY - 26);
        ctx.stroke();
      }
      // LDR symbol
      ctx.fillStyle = '#1b3a2a'; ctx.strokeStyle = '#e5b352'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(146, ldrY, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f4f1e8'; ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText('LDR', 146, ldrY + 4);
      ctx.restore();

      // Divider & Transistor circuit on right
      drawWire(ctx, [[310, 75], [565, 75]]);
      drawResistorV(ctx, 360, 75, 225, `R_pot=${fmtOhms(s.rPot)}`, false, 14);
      drawWire(ctx, [[360, 225], [360, 355], [565, 355]]);
      drawNode(ctx, 360, 225, '#fbbf24');
      drawWire(ctx, [[360, 225], [510, 225]]);
      ctx.save();
      ctx.fillStyle = '#fbbf24'; ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(`Vbase = ${vBase.toFixed(2)}V`, 376, 215);
      ctx.fillStyle = '#34d399';
      ctx.fillText('+9V Perimeter Supply', 310, 62);
      ctx.restore();

      // Perimeter Floodlight LED
      drawWire(ctx, [[565, 75], [565, 130]]);
      drawLED(ctx, 565, 150, brightness, LED_SPECS.amber, false, isOn ? 'PERIMETER LIGHT ON' : 'PERIMETER LIGHT OFF');
      drawWire(ctx, [[565, 168], [565, 355]]);
      drawGround(ctx, 565, 355);

      // Transistor block at (565, 225)
      ctx.save();
      ctx.fillStyle = isOn ? '#143826' : '#121d17';
      ctx.strokeStyle = isOn ? '#34d399' : '#64748b';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(550, 225, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f4f1e8'; ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('NPN', 550, 229);
      ctx.restore();

      this.setDMM([
        { label: 'LDR Resistance', value: fmtOhms(rLdr), cls: 'amber' },
        { label: 'Vbase Node', value: vBase.toFixed(2) + ' V' },
        { label: 'Perimeter Light', value: isOn ? 'ON (NIGHT)' : 'OFF (DAY)', cls: isOn ? '' : 'amber' },
        { label: 'Trigger Point', value: 'Vbase ≥ 0.72V' }
      ]);

      // Check calibration works properly at both extremes
      const rLdrDay = 500 * Math.pow(1000 / 300, 1.03);
      const rLdrDusk = 500 * Math.pow(1000 / 80, 1.03);
      const dayOff = s.vcc * (rLdrDay / (s.rPot + rLdrDay)) < 0.72;
      const duskOn = s.vcc * (rLdrDusk / (s.rPot + rLdrDusk)) >= 0.72;
      const pass = dayOff && duskOn && s.lux <= 80 && isOn;
      this.updateMissionStatus(pass, null);
    }

    /* EXP 10: 555 Timer Astable Signal / Buzzer Flasher */
    drawExp10(ctx, dt) {
      const s = this.state;
      const C = s.c * 1e-6;
      const tHigh = 0.693 * (s.r1 + s.r2) * C;
      const tLow = 0.693 * s.r2 * C;
      const T = tHigh + tLow;
      const freq = 1 / T;
      const duty = (tHigh / T) * 100;

      s.phase = (s.phase + dt * freq) % 1;
      const isHigh = s.phase < (tHigh / T);
      if (isHigh && !s.lastHigh) {
        this.beep(true);
      }
      s.lastHigh = isHigh;

      // Left: NE555 DIP-8 IC Pinout Visual
      const ix = 72, iy = 88, iw = 160, ih = 210;
      ctx.save();
      ctx.fillStyle = '#18241d';
      ctx.strokeStyle = '#c29134';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 10); ctx.fill(); ctx.stroke();
      // Notch
      ctx.fillStyle = '#08120d';
      ctx.beginPath(); ctx.arc(ix + iw / 2, iy, 14, 0, Math.PI); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#f4f1e8'; ctx.font = '700 16px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('NE555', ix + iw / 2, iy + 102);
      ctx.fillStyle = '#d9ae59'; ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.fillText('ASTABLE TIMER', ix + iw / 2, iy + 122);

      const leftPins = ['1 GND', '2 TRIG', '3 OUT', '4 RST'];
      const rightPins = ['8 VCC', '7 DIS', '6 THR', '5 CTRL'];
      for (let i = 0; i < 4; i++) {
        const py = iy + 36 + i * 48;
        ctx.fillStyle = (i === 2 && isHigh) ? '#34d399' : '#9ca3af';
        ctx.fillRect(ix - 14, py - 5, 14, 10);
        ctx.fillStyle = '#cbd5e1'; ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'left'; ctx.fillText(leftPins[i], ix + 10, py + 4);

        ctx.fillStyle = '#9ca3af';
        ctx.fillRect(ix + iw, py - 5, 14, 10);
        ctx.textAlign = 'right'; ctx.fillText(rightPins[i], ix + iw - 10, py + 4);
      }
      ctx.restore();

      // Blinking Field Beacon LED driven by Pin 3
      drawLED(ctx, 152, 362, isHigh ? 1.0 : 0.0, LED_SPECS.red, false, isHigh ? 'PIN 3 HIGH · BEACON ON' : 'PIN 3 LOW · OFF');

      // Right: Dual Oscilloscope (Pin 3 Square Wave + Pin 2/6 Cap Sawtooth)
      const gx = 290, gy = 52, gw = 396, gh = 345;
      drawScopeFrame(ctx, gx, gy, gw, gh, `PIN 3 SQUARE WAVE (Green) & CAP 1/3–2/3 Vcc (Amber)`);

      const topBase = gy + 145, topAmp = 82;
      const botBase = gy + 312, botAmp = 105;
      const dutyFrac = tHigh / T;

      ctx.save();
      // Draw 2.5 cycles scrolling smoothly
      ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let x = 0; x <= gw - 28; x += 2) {
        const cyc = ((x / (gw - 28)) * 2.5 - s.phase + 10) % 1;
        const hi = cyc < dutyFrac;
        const py = topBase - (hi ? topAmp : 0);
        x === 0 ? ctx.moveTo(gx + 14 + x, py) : ctx.lineTo(gx + 14 + x, py);
      }
      ctx.stroke();

      // Capacitor voltage between 1/3 and 2/3 Vcc
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let x = 0; x <= gw - 28; x += 2) {
        const cyc = ((x / (gw - 28)) * 2.5 - s.phase + 10) % 1;
        let vNorm;
        if (cyc < dutyFrac) {
          const u = cyc / dutyFrac;
          vNorm = 0.333 + 0.333 * (1 - Math.exp(-u * 1.4)) / (1 - Math.exp(-1.4));
        } else {
          const u = (cyc - dutyFrac) / (1 - dutyFrac);
          vNorm = 0.666 - 0.333 * (1 - Math.exp(-u * 1.4)) / (1 - Math.exp(-1.4));
        }
        const py = botBase - vNorm * botAmp;
        x === 0 ? ctx.moveTo(gx + 14 + x, py) : ctx.lineTo(gx + 14 + x, py);
      }
      ctx.stroke();

      ctx.fillStyle = 'rgba(244,241,232,0.72)'; ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText('Pin 3 Output (0V ↔ 9V)', gx + 16, gy + 48);
      ctx.fillText('Pin 2/6 Cap (3V ↔ 6V)', gx + 16, botBase - botAmp - 8);
      ctx.restore();

      this.setDMM([
        { label: 'Frequency (f)', value: freq.toFixed(2) + ' Hz' },
        { label: 'Period (T)', value: (T * 1000).toFixed(0) + ' ms', cls: 'amber' },
        { label: 'Duty Cycle', value: duty.toFixed(1) + '%' },
        { label: 'Pin 3 State', value: isHigh ? 'HIGH (9V)' : 'LOW (0V)', cls: isHigh ? '' : 'amber' }
      ]);

      const pass = freq >= 1.5 && freq <= 2.5;
      this.updateMissionStatus(pass, null);
    }
  }

  window.ARSimulatorHost = ARSimulatorHost;
})();
