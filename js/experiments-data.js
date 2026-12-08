/* ==========================================================================
   Assam Rifles Basic Electronics Training Module
   Authoritative 10-Experiment Curriculum, Instructor Plans & Assessment Bank
   ========================================================================== */

window.AR_EXPERIMENTS = [
  {
    id: 1,
    code: 'EXP-01',
    title: "Ohm's Law & Multimeter Basics",
    shortTitle: "Ohm's Law & DMM",
    level: 'Foundation',
    duration: '45 min',
    summary: 'Measure voltage, current, and resistance in a closed DC circuit and verify the linear V = I × R relationship.',
    formulas: ['V = I × R', 'I = V / R', 'P = V × I = I² × R'],
    objective: 'Correctly connect a DC source and resistive load, read a digital multimeter (DMM) in Voltage and Current modes, and verify Ohm’s Law.',
    fieldRelevance: 'Every tactical VHF/HF field radio, GPS handset, and vehicle electrical harness relies on Ohm’s Law to check battery health, cable continuity, and blown fuses during forward-post maintenance.',
    safetyNote: 'Never connect a multimeter set to Ammeter (mA/A) directly across battery terminals—doing so creates a dead short and blows the internal DMM fuse.',
    bom: [
      { part: 'DC Bench Supply / Battery Pack', spec: '1 V – 24 V regulated DC', qty: '1' },
      { part: 'Carbon Film Resistors', spec: '220 Ω, 470 Ω, 600 Ω, 1 kΩ (¼ W)', qty: '1 set' },
      { part: 'Digital Multimeter (DMM)', spec: 'DC V / mA / Ω ranges', qty: '1' },
      { part: 'Solderless Breadboard & Jumpers', spec: '830-point board + wire kit', qty: '1' }
    ],
    procedure: [
      'Measure the actual resistance of your resistor out of circuit using the DMM set to the 2 kΩ range.',
      'Insert the resistor across two separate rows on the breadboard and connect the DC supply positive (+) and ground (-) rails.',
      'Set the DMM to DC Volts (20 V range) and touch probes in PARALLEL across the resistor to measure V.',
      'Open one leg of the resistor and insert the DMM in SERIES (200 mA range) to measure circuit current I.',
      'Repeat at 3 V, 6 V, 9 V, and 12 V; verify that V / I remains constant and equals R.'
    ],
    missionText: 'Set the DC supply to 12 V and tune resistance R so circuit current reads exactly 20.0 mA (19.5–20.5 mA) without overheating the resistor.',
    instructorBrief: {
      pacing: '10 min Chalkboard Concept · 10 min Live Simulator Demo · 20 min Breadboard & DMM Drill · 5 min Viva Check',
      teachingNotes: [
        'Use the water-pipe analogy initially: Voltage = tank pressure, Current = water flow rate, Resistance = narrow valve.',
        'Physically show recruits the difference between parallel voltage probing and series current insertion before issuing batteries.',
        'Demonstrate what happens when resistance drops too low: power P = V²/R exceeds ¼ W (250 mW) and the resistor heats up.'
      ],
      commonMistakes: [
        { mistake: 'Probing current in parallel across the resistor', fix: 'Always break one leg of the circuit first so current must flow THROUGH the meter.' },
        { mistake: 'Measuring resistance while power is ON', fix: 'Disconnect battery before switching DMM to the Ω range.' },
        { mistake: 'Confusing mA and A units in V = I × R', fix: 'Remind recruits: Volts ÷ Ohms = Amps; multiply by 1000 for mA.' }
      ],
      viva: [
        { q: 'If supply voltage doubles while resistance stays fixed, what happens to current?', a: 'Current doubles proportionally (I = V / R).' },
        { q: 'Why must a voltmeter be placed in parallel and an ammeter in series?', a: 'A voltmeter has very high internal resistance to sample potential difference; an ammeter has near-zero resistance to measure flow without dropping voltage.' },
        { q: 'What is the maximum safe power dissipation of a standard quarter-watt resistor?', a: '0.25 W (250 mW). Exceeding this overheats and damages the component.' }
      ]
    },
    quiz: [
      {
        q: 'A 12 V field battery powers a 600 Ω load resistor. What is the circuit current?',
        options: ['2 mA', '20 mA', '50 mA', '200 mA'],
        answer: 1,
        explain: 'I = V / R = 12 V / 600 Ω = 0.02 A = 20 mA.'
      },
      {
        q: 'How must a Digital Multimeter be connected to measure current safely?',
        options: ['In parallel across the battery', 'In series by opening one wire of the circuit', 'With the battery switched off', 'Using the resistance (Ω) setting'],
        answer: 1,
        explain: 'Current flows through a path, so an ammeter must be placed in series inside the circuit loop.'
      },
      {
        q: 'If 10 V is applied across a 100 Ω ¼-watt resistor, what power is dissipated?',
        options: ['0.1 W (safe)', '0.25 W (at limit)', '1.0 W (overheating risk!)', '10 W'],
        answer: 2,
        explain: 'P = V² / R = 100 / 100 = 1.0 W, which is 4× higher than a 0.25 W resistor rating.'
      }
    ]
  },
  {
    id: 2,
    code: 'EXP-02',
    title: 'LED & Current-Limiting Resistor',
    shortTitle: 'LED & Resistor',
    level: 'Foundation',
    duration: '45 min',
    summary: 'Identify LED polarity, account for forward voltage drop (Vf), and calculate a protective series resistor.',
    formulas: ['R = (Vs − Vf) / If', 'If = (Vs − Vf) / R', 'PR = If² × R'],
    objective: 'Safely illuminate LEDs of different colors from a DC source without exceeding the 20 mA nominal current rating.',
    fieldRelevance: 'Indicator panels on manpack chargers, field power inverters, and tactical beacon lamps depend on current-limited LEDs; miswiring polarity or omitting a series resistor instantly destroys the diode.',
    safetyNote: 'Never connect a bare LED directly across a 9 V battery—without a series resistor, excessive current burns out the LED junction in milliseconds.',
    bom: [
      { part: 'LED Assortment (5 mm)', spec: 'Red (1.8 V), Amber (2.0 V), Green (2.2 V), Blue (3.2 V)', qty: '1 each' },
      { part: 'Series Resistors', spec: '100 Ω, 220 Ω, 330 Ω, 470 Ω, 1 kΩ', qty: '1 each' },
      { part: '9 V Battery & Snap Clip', spec: '9 V DC nominal', qty: '1' },
      { part: 'Breadboard & Jumpers', spec: 'Standard lab kit', qty: '1' }
    ],
    procedure: [
      'Inspect the LED: identify the longer leg (Anode, +) and the shorter leg next to the flat rim on the plastic housing (Cathode, −).',
      'Calculate the required resistor for a Red LED (Vf ≈ 1.8 V) on 9 V targeting 20 mA: R = (9 − 1.8) / 0.02 = 360 Ω (use standard 390 Ω or 470 Ω).',
      'Place the resistor in series between the +9 V rail and the LED Anode; connect the LED Cathode to Ground.',
      'Measure voltage across the LED (Vf) and across the resistor (Vr) with the DMM; verify Vf + Vr = Vs.',
      'Swap in a Blue LED (Vf ≈ 3.2 V) and observe the change in forward voltage and current.'
    ],
    missionText: 'Power a Red LED (Vf = 1.8 V) from a 9 V supply and select a resistor that keeps LED current safely in the 15–22 mA optimal brightness band.',
    instructorBrief: {
      pacing: '10 min Polarity & Vf Theory · 10 min Safe vs. Burnout Simulation · 20 min Breadboard Build · 5 min Inspection',
      teachingNotes: [
        'Intentionally drag resistance down to 50 Ω in Projector Mode so recruits watch the LED hit >30 mA and burn out virtually—without wasting real hardware.',
        'Teach the memory aid: "Long leg = Plus (+), Flat side = Minus (−)" — works even if leads are trimmed later.',
        'Explain why Blue/White LEDs will not turn on at all from a single 1.5 V or 2 V cell (Vs < Vf).'
      ],
      commonMistakes: [
        { mistake: 'Inserting the LED backwards', fix: 'LED is a diode—reverse polarity blocks current completely. Flip legs and re-test.' },
        { mistake: 'Using a 10 Ω resistor on a 9 V battery', fix: 'Always compute (Vs − Vf) / 0.02 A first; pick the nearest standard value above it.' }
      ],
      viva: [
        { q: 'How do you identify the cathode of an LED if its legs have already been cut to equal length?', a: 'Look for the flat edge on the plastic rim or the larger metal anvil flag inside the clear lens.' },
        { q: 'Why does a resistor need to be placed in series with an LED?', a: 'Once Vs exceeds Vf, an LED has very low dynamic resistance; the series resistor limits current to a safe value (~15–20 mA).' }
      ]
    },
    quiz: [
      {
        q: 'Which standard resistor value safely limits a Red LED (Vf = 1.8 V) to ~15–20 mA on a 9 V supply?',
        options: ['10 Ω', '47 Ω', '390 Ω', '10 kΩ'],
        answer: 2,
        explain: 'R = (9 − 1.8) / 0.0185 ≈ 390 Ω, producing a crisp, safe ~18.5 mA.'
      },
      {
        q: 'What happens if an LED is connected in reverse polarity across a 5 V supply with a 330 Ω resistor?',
        options: ['It glows dimmer', 'It emits infrared light', 'No current flows and it stays OFF', 'It explodes immediately'],
        answer: 2,
        explain: 'LEDs conduct only when forward-biased (anode positive relative to cathode) and block reverse current up to their reverse breakdown rating.'
      },
      {
        q: 'Which LED color requires the highest forward voltage (Vf) to begin conducting?',
        options: ['Red (~1.8 V)', 'Amber (~2.0 V)', 'Green (~2.2 V)', 'Blue / White (~3.2 V)'],
        answer: 3,
        explain: 'Higher-energy shorter-wavelength photons (blue/white) require a wider semiconductor bandgap (~3.0–3.3 V).'
      }
    ]
  },
  {
    id: 3,
    code: 'EXP-03',
    title: 'Series & Parallel Resistor Networks',
    shortTitle: 'Series & Parallel',
    level: 'Foundation',
    duration: '50 min',
    summary: 'Compare equivalent resistance, current division, voltage division, and single-point fault resilience in Series vs. Parallel circuits.',
    formulas: ['Series: Req = R1 + R2', 'Parallel: 1/Req = 1/R1 + 1/R2', 'Parallel (2): Req = (R1×R2)/(R1+R2)'],
    objective: 'Wire resistors in series and parallel, verify KVL and KCL with a DMM, and observe why parallel wiring isolates load failures.',
    fieldRelevance: 'Barrack lighting, perimeter warning lamps, and dual-battery field power banks are wired in parallel so that one damaged lamp or blown cable does not black out the entire post.',
    safetyNote: 'Remember: adding more branches in parallel DECREASES total equivalent resistance and INCREASES total battery current draw.',
    bom: [
      { part: 'Resistors (Assorted)', spec: '220 Ω, 330 Ω, 470 Ω, 1 kΩ', qty: '2 each' },
      { part: 'DC Power Supply', spec: '9 V or 12 V DC', qty: '1' },
      { part: 'Digital Multimeter', spec: 'V / mA / Ω', qty: '1' },
      { part: 'Breadboard & Jumpers', spec: 'Standard lab kit', qty: '1' }
    ],
    procedure: [
      'Connect R1 (470 Ω) and R2 (470 Ω) end-to-end (Series). Measure total resistance (≈ 940 Ω) with power off.',
      'Apply 12 V. Measure V across R1 and V across R2; confirm V1 + V2 = 12 V and current is identical everywhere.',
      'Pull out one leg of R1 to simulate a broken wire—observe that current drops to ZERO across the entire circuit.',
      'Now rewire R1 and R2 side-by-side across the +12 V and Ground rails (Parallel). Measure total resistance (≈ 235 Ω).',
      'Apply 12 V and disconnect R1—observe that R2 continues receiving full 12 V unaffected.'
    ],
    missionText: 'Switch to PARALLEL mode, ensure Fault Simulation is OFF, and tune R1 & R2 so equivalent resistance Req is 250 Ω or less.',
    instructorBrief: {
      pacing: '10 min KVL/KCL Rules · 10 min Interactive Fault Simulation · 25 min Dual-Build Lab · 5 min Debrief',
      teachingNotes: [
        'Use the "Simulate Fault (Open R1)" toggle live on screen—recruits immediately grasp why barracks and military vehicles wire loads in parallel.',
        'Highlight the sanity check rule: In parallel, Req is ALWAYS smaller than the smallest individual resistor.'
      ],
      commonMistakes: [
        { mistake: 'Adding parallel resistor values directly (R1 + R2)', fix: 'Reinforce product-over-sum formula (R1 × R2) / (R1 + R2) for two branches.' },
        { mistake: 'Placing both legs of a resistor in the same breadboard 5-pin strip', fix: 'That shorts the resistor! Always bridge legs across different numbered rows or the center trench.' }
      ],
      viva: [
        { q: 'Two 1 kΩ resistors are connected in parallel. What is the combined resistance?', a: '500 Ω (half of one resistor when equal values are paralleled).' },
        { q: 'In a series circuit, which electrical quantity is identical through every component?', a: 'Current (I) is the same through all components in series.' }
      ]
    },
    quiz: [
      {
        q: 'Two 400 Ω resistors are connected in parallel. What is the equivalent resistance Req?',
        options: ['800 Ω', '400 Ω', '200 Ω', '100 Ω'],
        answer: 2,
        explain: 'Req = (400 × 400) / (400 + 400) = 160,000 / 800 = 200 Ω.'
      },
      {
        q: 'If one lamp filament burns open in a PARALLEL circuit of three lamps, what happens to the other two?',
        options: ['Both turn off', 'Both stay ON at normal voltage', 'Both burn out immediately', 'Voltage drops in half'],
        answer: 1,
        explain: 'Each parallel branch has its own direct path across the supply voltage.'
      },
      {
        q: 'In a series circuit with R1 = 300 Ω and R2 = 600 Ω across 9 V, what is the voltage across R2?',
        options: ['3 V', '4.5 V', '6 V', '9 V'],
        answer: 2,
        explain: 'Total R = 900 Ω, I = 9 / 900 = 10 mA, so V2 = 0.01 A × 600 Ω = 6 V.'
      }
    ]
  },
  {
    id: 4,
    code: 'EXP-04',
    title: 'Voltage Divider Network',
    shortTitle: 'Voltage Divider',
    level: 'Core',
    duration: '45 min',
    summary: 'Step down a higher DC voltage to a precise reference voltage using two series resistors and observe the loading effect.',
    formulas: ['Vout = Vin × [R2 / (R1 + R2)]', 'Idiv = Vin / (R1 + R2)'],
    objective: 'Design a two-resistor divider for a target Vout and verify why heavy loads cause output voltage sag.',
    fieldRelevance: 'Microcontroller sensor inputs, battery-level monitors on tactical solar packs, and radio reference bias networks use voltage dividers to safely scale 12 V / 24 V vehicle supplies down to 3.3 V or 5 V.',
    safetyNote: 'A resistive voltage divider is for signal/reference voltages—never use it to power high-current motors or radios, as the resistors will overheat and Vout will collapse.',
    bom: [
      { part: 'Precision Resistors', spec: '1 kΩ, 2.2 kΩ, 3.3 kΩ, 4.7 kΩ, 10 kΩ', qty: '2 each' },
      { part: 'Load Test Resistor (RL)', spec: '1 kΩ', qty: '1' },
      { part: 'DC Supply', spec: '12 V DC', qty: '1' },
      { part: 'Digital Multimeter', spec: 'DC V range', qty: '1' }
    ],
    procedure: [
      'Wire R1 from Vin (+12 V) to the center output node (Vout), and R2 from Vout to Ground.',
      'Choose R1 = 2.7 kΩ (or 2.2 kΩ + 470 Ω) and R2 = 1 kΩ to produce ≈ 3.25 V.',
      'Measure Vin and Vout with the DMM; compare with the formula Vin × R2 / (R1 + R2).',
      'Now attach a 1 kΩ load resistor RL from Vout to Ground—observe Vout drop significantly because RL parallels R2.',
      'Remove RL and verify Vout returns to its designed unloaded voltage.'
    ],
    missionText: 'Set Vin to 12 V (Load RL OFF) and tune R1 & R2 to produce a 3.3 V sensor reference (between 3.15 V and 3.45 V).',
    instructorBrief: {
      pacing: '10 min Formula Derivation · 10 min Unloaded vs. Loaded Demo · 20 min Target-Voltage Challenge · 5 min Q&A',
      teachingNotes: [
        'Emphasize the "10× rule of thumb": Load resistance RL should be at least 10× larger than R2 to prevent voltage sag.',
        'Toggle the Load RL switch on the projector simulator so recruits see R2 || RL drop Vout live.'
      ],
      commonMistakes: [
        { mistake: 'Swapping R1 and R2 in the formula', fix: 'Remember: the resistor tied to GROUND (R2) always goes in the numerator.' },
        { mistake: 'Trying to power a 20 mA LED directly from a high-value 10 kΩ divider', fix: 'Explain loading effect—dividers are for high-impedance inputs, not power regulation.' }
      ],
      viva: [
        { q: 'If R1 = R2, what is Vout for any input voltage Vin?', a: 'Exactly half of Vin (0.5 × Vin).' },
        { q: 'What happens to Vout when you connect a low-resistance load across R2?', a: 'Vout drops because the load parallels R2, reducing the lower branch effective resistance.' }
      ]
    },
    quiz: [
      {
        q: 'With Vin = 10 V, R1 = 3 kΩ, and R2 = 1 kΩ (unloaded), what is Vout?',
        options: ['7.5 V', '5.0 V', '2.5 V', '1.0 V'],
        answer: 2,
        explain: 'Vout = 10 × 1000 / (3000 + 1000) = 10 / 4 = 2.5 V.'
      },
      {
        q: 'Why should a voltage divider NOT be used as a main power supply for a heavy load?',
        options: ['Output voltage sags under load and resistors waste heat', 'Resistors block DC completely', 'It reverses polarity', 'It amplifies voltage uncontrollably'],
        answer: 0,
        explain: 'Heavy load current causes severe voltage drop across R1 and wastes power as heat; use a voltage regulator instead.'
      },
      {
        q: 'If R2 increases while R1 and Vin remain constant, Vout will:',
        options: ['Decrease toward 0 V', 'Increase toward Vin', 'Stay unchanged', 'Become negative'],
        answer: 1,
        explain: 'A larger R2 captures a larger share of the total series voltage drop.'
      }
    ]
  },
  {
    id: 5,
    code: 'EXP-05',
    title: 'Potentiometer Dimmer & Analog Control',
    shortTitle: 'Potentiometer Control',
    level: 'Core',
    duration: '45 min',
    summary: 'Operate a 3-terminal rotary potentiometer as a variable voltage divider and rheostat for smooth tactical lighting & audio volume control.',
    formulas: ['Vwiper = Vin × (α)', 'R_top = (1 − α)·Rtotal', 'R_bot = α·Rtotal'],
    objective: 'Wire a 3-pin potentiometer correctly, observe continuous wiper voltage sweep from 0 V to Vin, and contrast Rheostat vs. Divider modes.',
    fieldRelevance: 'Radio volume/squelch knobs, cockpit/map-table night-vision dimming controls, and sensor calibration trimmers inside field equipment all rely on potentiometers.',
    safetyNote: 'When testing in 2-wire Rheostat mode with an LED, always keep a fixed minimum safety resistor in series so turning the knob to 0 Ω does not burn the LED or wiper track.',
    bom: [
      { part: 'Linear Rotary Potentiometer', spec: '10 kΩ (B10K), 3-pin', qty: '1' },
      { part: 'Safety Series Resistor', spec: '220 Ω (¼ W)', qty: '1' },
      { part: 'Map Lamp LED (Amber/Warm)', spec: '5 mm high-efficiency', qty: '1' },
      { part: 'DC Supply & DMM', spec: '9 V DC + DMM', qty: '1' }
    ],
    procedure: [
      'Identify the 3 pins: Outer Pin 1 (Ground), Middle Pin 2 (Movable Wiper), Outer Pin 3 (+Vin).',
      'Measure resistance between Pins 1 and 3 with power off—confirm it stays constant (~10 kΩ) regardless of knob rotation.',
      'Measure resistance between Pin 1 and Pin 2 (wiper) while rotating the shaft from 0% to 100%.',
      'Connect Pin 3 to +9 V, Pin 1 to Ground, and probe Pin 2 with the DMM (DC Volts) to sweep 0.0 V to 9.0 V smoothly.',
      'Wire the potentiometer in series with a 220 Ω protective resistor and map LED to test smooth tactical dimming.'
    ],
    missionText: 'In Divider mode on a 9 V supply, turn the rotary knob to calibrate tactical low-glare map-lamp voltage between 3.0 V and 3.6 V.',
    instructorBrief: {
      pacing: '8 min Internal Track Cutaway · 10 min Interactive Knob Demo · 22 min Breadboard Sweep & Dimmer · 5 min Viva',
      teachingNotes: [
        'Explain that a potentiometer is simply a continuously adjustable Experiment 04 Voltage Divider.',
        'Point out the difference between Linear (B-taper) pots used for sensors/dimming and Logarithmic (A-taper) pots used for radio audio volume.'
      ],
      commonMistakes: [
        { mistake: 'Connecting supply + and − to Pin 2 (wiper) and Pin 1', fix: 'At 0% rotation that creates a direct short across the battery! Supply always goes to OUTER pins 1 & 3.' }
      ],
      viva: [
        { q: 'Which pin on a 3-terminal potentiometer is the moving wiper?', a: 'The center pin (Pin 2).' },
        { q: 'Does the resistance between the two outer pins change when you turn the knob?', a: 'No, it remains constant at the potentiometer’s rated total resistance.' }
      ]
    },
    quiz: [
      {
        q: 'In a 10 kΩ potentiometer connected across 9 V, what is the wiper voltage at the exact midpoint (50%)?',
        options: ['0 V', '3.0 V', '4.5 V', '9.0 V'],
        answer: 2,
        explain: 'At 50% rotation, the track splits into 5 kΩ top and 5 kΩ bottom, giving half the supply: 4.5 V.'
      },
      {
        q: 'To use a potentiometer as a variable voltage divider, where must +V and Ground be connected?',
        options: ['To the two outer pins (1 & 3)', 'To pins 1 & 2 only', 'Both to the center pin', 'Ground is not needed'],
        answer: 0,
        explain: 'Applying +V and GND across the fixed outer track lets the center wiper tap any fraction from 0% to 100%.'
      },
      {
        q: 'Why add a small fixed resistor in series when dimming an LED with a rheostat?',
        options: ['To prevent current surge when the knob reaches 0 Ω', 'To double the battery voltage', 'To convert DC to AC', 'To reverse LED polarity'],
        answer: 0,
        explain: 'Without a fixed limit resistor, turning the pot to zero puts full battery voltage straight across the LED.'
      }
    ]
  },
  {
    id: 6,
    code: 'EXP-06',
    title: 'RC Capacitor Charge & Discharge Timer',
    shortTitle: 'RC Capacitor Timer',
    level: 'Core',
    duration: '60 min',
    summary: 'Observe exponential capacitor charging/discharging curves, measure time constant τ = R × C, and visualize energy storage.',
    formulas: ['τ = R × C (seconds)', 'Charge: Vc(t) = Vs(1 − e^(−t/τ))', 'Full charge ≈ 5τ (99.3%)'],
    objective: 'Build an RC circuit, plot Vc over time during charge and discharge, and verify the 63.2% voltage point at t = 1τ.',
    fieldRelevance: 'Power-on reset delays in digital comms, contact debouncing on tactical push-to-talk (PTT) radio switches, and smoothing filters in field power supplies all rely on RC time constants.',
    safetyNote: 'Electrolytic capacitors are POLARIZED—match the striped negative (−) side to Ground. Reverse voltage or over-voltage can vent or rupture the aluminum canister.',
    bom: [
      { part: 'Electrolytic Capacitors', spec: '100 µF, 470 µF (25 V rated)', qty: '1 each' },
      { part: 'Timing Resistors', spec: '4.7 kΩ, 10 kΩ, 22 kΩ', qty: '1 each' },
      { part: 'SPDT Toggle Switch / Pushbutton', spec: 'Charge / Discharge selector', qty: '1' },
      { part: 'DC Supply & DMM / Stopwatch', spec: '9 V DC', qty: '1' }
    ],
    procedure: [
      'Check the electrolytic capacitor markings: longer lead is Positive (+); silver stripe marks Negative (−).',
      'Connect R = 10 kΩ and C = 220 µF in series (τ = 10,000 × 0.00022 = 2.2 seconds).',
      'Ensure capacitor is fully discharged (0.0 V) by briefly shorting it through a 1 kΩ resistor.',
      'Connect DMM across the capacitor, flip switch to CHARGE, and note Vc at t = τ (should reach ≈ 63.2% of Vs) and 5τ (≈ 99%).',
      'Flip switch to DISCHARGE and watch Vc decay exponentially to 36.8% at 1τ and near 0 V at 5τ.'
    ],
    missionText: 'Configure R and C for a time constant τ between 1.8 s and 2.2 s, switch to CHARGE, and let Vc charge past 63.2% (1τ).',
    instructorBrief: {
      pacing: '12 min Exponential Curve Concept · 12 min Live Oscilloscope Demo · 30 min Stopwatch + DMM Timing Lab · 6 min Viva',
      teachingNotes: [
        'Let recruits watch the live oscilloscope curve climb rapidly at first, then flatten asymptotically—explain WHY: as Vc rises, (Vs − Vc) shrinks, so charging current falls.',
        'Always verify capacitor polarity on every breadboard before recruits connect the 9 V clip.'
      ],
      commonMistakes: [
        { mistake: 'Inserting electrolytic capacitor backwards', fix: 'White/grey minus stripe MUST go to Ground.' },
        { mistake: 'Unit mismatch in τ = R × C (forgetting µF = 10⁻⁶ F and kΩ = 10³ Ω)', fix: 'Teach the shortcut: (kΩ) × (µF) ÷ 1000 = seconds! Example: 10 kΩ × 200 µF / 1000 = 2.0 s.' }
      ],
      viva: [
        { q: 'What percentage of supply voltage does a charging capacitor reach after exactly one time constant (1τ)?', a: '63.2% of the supply voltage.' },
        { q: 'How many time constants are required to consider a capacitor practically fully charged (>99%)?', a: '5 time constants (5τ = 99.3%).' }
      ]
    },
    quiz: [
      {
        q: 'Calculate the RC time constant τ for R = 10 kΩ and C = 100 µF.',
        options: ['0.1 seconds', '1.0 second', '10 seconds', '100 seconds'],
        answer: 1,
        explain: 'τ = 10,000 Ω × 0.0001 F = 1.0 second (shortcut: 10 × 100 / 1000 = 1.0 s).'
      },
      {
        q: 'Why must you verify the stripe marking on an electrolytic capacitor before powering the circuit?',
        options: ['It indicates resistance', 'It marks the Negative (−) terminal; reversing polarity can damage or rupture the capacitor', 'It shows AC frequency', 'Electrolytic capacitors have no polarity'],
        answer: 1,
        explain: 'Electrolytic capacitors use an oxide dielectric layer that breaks down rapidly under reverse DC voltage.'
      },
      {
        q: 'During discharge from 10 V, roughly what voltage remains across the capacitor after 1τ?',
        options: ['6.32 V', '5.00 V', '3.68 V', '0.00 V'],
        answer: 2,
        explain: 'During discharge, Vc(t) = V0 × e^(−t/τ); at t = τ, e⁻¹ ≈ 0.368, so 3.68 V remains.'
      }
    ]
  },
  {
    id: 7,
    code: 'EXP-07',
    title: 'Diode Polarity Protection & Half-Wave Rectifier',
    shortTitle: 'Diode & Rectifier',
    level: 'Intermediate',
    duration: '50 min',
    summary: 'Use a 1N4007 silicon diode as a one-way electrical valve to guard field radios against reverse battery insertion and convert AC into smoothed DC.',
    formulas: ['Forward Drop: Vf ≈ 0.7 V (Silicon)', 'Vpeak_out = Vpeak_in − 0.7 V', 'Vdc (unfiltered half-wave) ≈ Vpeak_out / π'],
    objective: 'Verify diode forward conduction vs. reverse blocking, then rectify an AC sine wave and smooth ripple with a filter capacitor.',
    fieldRelevance: 'Every tactical field charger and generator-fed AC-to-DC power brick uses silicon diodes to rectify AC and prevent catastrophic reverse-battery damage during night-time battery swaps.',
    safetyNote: 'Use only low-voltage AC (6–12 V AC from an isolated step-down transformer) for rectifier labs—NEVER connect breadboards to 230 V mains.',
    bom: [
      { part: 'Silicon Rectifier Diode', spec: '1N4007 (1 A, 1000 V PIV)', qty: '2' },
      { part: 'Load Resistor', spec: '1 kΩ (½ W)', qty: '1' },
      { part: 'Filter Capacitor', spec: '100 µF / 25 V electrolytic', qty: '1' },
      { part: 'Low-Voltage AC / DC Source', spec: '9 V DC & 9 Vrms AC bench source', qty: '1' }
    ],
    procedure: [
      'Locate the silver band on the 1N4007 body—this marks the Cathode (−). Current flows Anode → Cathode.',
      'Test the diode using the DMM Diode-Test mode: forward reading should be ~0.55–0.70 V; reverse reading should be OL (open).',
      'Wire 1N4007 in series with a 1 kΩ load and 9 V DC battery. Confirm ~8.3 V across load in forward polarity and 0.0 V when battery is reversed (radio protected!).',
      'Switch source to 9 V AC low-voltage input and observe the positive half-cycles passing while negative half-cycles are clipped.',
      'Connect the 100 µF smoothing capacitor in parallel with the load and observe the pulsating DC flatten into steady DC.'
    ],
    missionText: 'Switch to AC HALF-WAVE RECTIFIER mode and engage the Smoothing Capacitor to convert pulsating half-waves into steady DC with low ripple.',
    instructorBrief: {
      pacing: '10 min One-Way Valve & 0.7 V Drop · 12 min Live DC Protection & AC Rectifier Scope · 23 min Lab · 5 min Viva',
      teachingNotes: [
        'Start in DC Polarity Protection mode and flip the battery backwards—recruits see how a ₹2 diode saves a ₹2,00,000 tactical transceiver.',
        'Then switch to AC Rectifier mode and toggle the Smoothing Capacitor ON/OFF so they immediately understand the bridge from AC generator power to DC electronics.'
      ],
      commonMistakes: [
        { mistake: 'Thinking the silver band is the positive (+) side', fix: 'The band corresponds to the vertical bar on the diode schematic symbol—the CATHODE (−).' }
      ],
      viva: [
        { q: 'What is the typical forward voltage drop across a conducting silicon diode like 1N4007?', a: 'Approximately 0.7 V.' },
        { q: 'What does a smoothing capacitor do after a half-wave rectifier diode?', a: 'It charges during the positive peaks and supplies current to the load during the zero-voltage gaps, smoothing DC ripple.' }
      ]
    },
    quiz: [
      {
        q: 'What does the silver band printed on one end of a 1N4007 diode identify?',
        options: ['Anode (+)', 'Cathode (−)', 'Resistance rating', 'Center tap'],
        answer: 1,
        explain: 'The silver band marks the Cathode (bar end of the diode symbol).'
      },
      {
        q: 'In DC polarity protection, a 9.0 V battery feeds a load through a forward-biased silicon diode. Roughly what voltage reaches the load?',
        options: ['9.7 V', '9.0 V', '8.3 V', '0.7 V'],
        answer: 2,
        explain: 'A silicon diode drops ~0.7 V when conducting, leaving 9.0 − 0.7 = 8.3 V for the load.'
      },
      {
        q: 'During the negative half-cycle of an AC sine wave, a single half-wave rectifier diode is:',
        options: ['Forward-biased and conducting', 'Reverse-biased and blocking current', 'Acting as a battery', 'Short-circuited'],
        answer: 1,
        explain: 'Reverse bias blocks current flow, clipping the negative half of the AC waveform to zero.'
      }
    ]
  },
  {
    id: 8,
    code: 'EXP-08',
    title: 'BJT Transistor (NPN) as an Electronic Switch',
    shortTitle: 'NPN Transistor Switch',
    level: 'Intermediate',
    duration: '60 min',
    summary: 'Use a tiny micro-amp base signal to switch a heavy 12 V collector load cleanly between Cut-Off and Saturation.',
    formulas: ['Ib = (Vb − 0.7) / Rb', 'Ic = β × Ib (Active)', 'Saturation: Ic_sat ≈ (Vcc − 0.2) / Rc'],
    objective: 'Identify Collector, Base, and Emitter leads on an NPN BJT (2N2222 / BC547), measure current gain, and switch a 12 V beacon cleanly.',
    fieldRelevance: 'Low-power sensor microcontrollers and alarm triggers cannot directly power sirens, relays, or tactical strobes—an NPN transistor acts as a silent, zero-moving-parts solid-state switch.',
    safetyNote: 'NEVER drive the Base pin directly from a voltage source without a base resistor Rb—base-emitter is a diode junction and will burn out instantly.',
    bom: [
      { part: 'NPN Bipolar Transistor', spec: '2N2222A or BC547 (TO-92)', qty: '1' },
      { part: 'Base Resistor (Rb)', spec: '1 kΩ, 4.7 kΩ, 10 kΩ', qty: '1 each' },
      { part: 'Collector Load (Beacon LED + Rc)', spec: '12 V lamp / LED + 470 Ω', qty: '1' },
      { part: 'Dual Supply / Control Pot', spec: '12 V main + 0–5 V base control', qty: '1' }
    ],
    procedure: [
      'Check the transistor flat-face pinout carefully (2N2222A: E-B-C left-to-right; BC547: C-B-E—always confirm datasheet!).',
      'Tie Emitter directly to common Ground. Connect the 12 V load (Rc + Beacon LED) between +12 V and Collector.',
      'Wire Base resistor Rb (4.7 kΩ) between the Base control signal (0–5 V) and the Base pin.',
      'At Vb = 0 V, verify Transistor is in CUT-OFF (Ib = 0, Ic = 0, Vce = 12 V, Beacon OFF).',
      'Raise Vb above 0.7 V and watch Ib (fractions of a mA) drive Ic into full SATURATION (Vce ≈ 0.2 V, Beacon full brightness).'
    ],
    missionText: 'Adjust Base Control Voltage Vb and Base Resistor Rb to drive the NPN transistor cleanly into SATURATION (Vce ≤ 0.3 V) to light the 12 V field beacon.',
    instructorBrief: {
      pacing: '12 min E-B-C Pinout & Current Gain · 12 min Cut-Off / Active / Saturation Demo · 30 min Lab Build · 6 min Viva',
      teachingNotes: [
        'Analogize the transistor to a hydraulic relay valve: a finger’s pressure on the Base lever opens a massive floodgate from Collector to Emitter.',
        'Highlight Vce dropping from 12 V (OFF) down to ~0.2 V (SATURATED ON) — this is how technicians diagnose a healthy vs. failed switching transistor with a DMM.'
      ],
      commonMistakes: [
        { mistake: 'Confusing BC547 (C-B-E) with 2N2222A (E-B-C) pin order', fix: 'Always verify flat face pinout on the printed reference card before powering.' },
        { mistake: 'Forgetting common Ground between Base signal and 12 V load supply', fix: 'Emitter must share a common ground reference with BOTH supplies.' }
      ],
      viva: [
        { q: 'What minimum base-emitter voltage (Vbe) is needed to start turning ON a silicon NPN transistor?', a: 'Approximately 0.7 V.' },
        { q: 'When an NPN transistor is used as a digital ON/OFF switch, which two operating regions are used?', a: 'Cut-Off (fully OFF) and Saturation (fully ON).' }
      ]
    },
    quiz: [
      {
        q: 'In an NPN transistor switch, what is Vce approximately when the transistor is fully SATURATED (ON)?',
        options: ['12.0 V', '6.0 V', '0.2 V', '−0.7 V'],
        answer: 2,
        explain: 'In saturation, the Collector-Emitter path acts nearly like a closed switch with only ~0.2 V drop.'
      },
      {
        q: 'Why is a base resistor (Rb) mandatory between the control signal and the transistor Base pin?',
        options: ['To limit base current so the base-emitter junction does not burn out', 'To reverse collector current', 'To store charge like a battery', 'To block DC'],
        answer: 0,
        explain: 'The Base-Emitter junction behaves like a forward-biased diode; Rb limits Ib to a safe milliamp/microamp range.'
      },
      {
        q: 'If an NPN transistor has current gain β = 100 and Ib = 0.1 mA in the active region, what is Ic?',
        options: ['0.1 mA', '1 mA', '10 mA', '100 mA'],
        answer: 2,
        explain: 'Ic = β × Ib = 100 × 0.1 mA = 10 mA.'
      }
    ]
  },
  {
    id: 9,
    code: 'EXP-09',
    title: 'LDR Automatic Night Perimeter Light',
    shortTitle: 'LDR Night Sensor',
    level: 'Applied',
    duration: '60 min',
    summary: 'Combine a Light Dependent Resistor (LDR), calibration voltage divider, and NPN transistor to build an automatic dusk-to-dawn perimeter light.',
    formulas: ['Vbase = Vcc × [R_LDR / (R_pot + R_LDR)]', 'Bright Sun: R_LDR ≈ 500 Ω', 'Dark Night: R_LDR > 80 kΩ'],
    objective: 'Integrate sensor (LDR) + voltage divider (Exp 04/05) + transistor switch (Exp 08) into a real autonomous night-activated field light.',
    fieldRelevance: 'Forward post solar perimeter beacons, camp pathway lighting, and automated covert night-sensing triggers operate autonomously using photoresistor threshold circuits.',
    safetyNote: 'Avoid pointing the LED directly back onto the LDR face—optical feedback causes rapid flickering (oscillation)!',
    bom: [
      { part: 'LDR (Photoresistor)', spec: '5 mm CdS (500 Ω light / 100 kΩ dark)', qty: '1' },
      { part: 'Calibration Potentiometer', spec: '50 kΩ or 100 kΩ trim-pot', qty: '1' },
      { part: 'NPN Transistor', spec: 'BC547 / 2N2222A', qty: '1' },
      { part: 'Perimeter LED & 330 Ω Resistor', spec: 'High-brightness White/Amber LED', qty: '1' }
    ],
    procedure: [
      'Measure the LDR resistance on your DMM under bright room light (~1–3 kΩ), then cover it completely with your thumb (>50 kΩ).',
      'Connect the trim-pot (R_pot) from +9 V to the Transistor Base node, and the LDR from the Base node to Ground.',
      'Wire the NPN Transistor Emitter to Ground and the Perimeter LED + 330 Ω resistor from +9 V to Collector.',
      'In bright light, R_LDR is very low, pulling Vbase below 0.7 V → Transistor OFF → Light OFF.',
      'Cover the LDR (simulate dusk/night): R_LDR climbs dramatically, lifting Vbase past 0.7 V → Transistor ON → Perimeter Light illuminates automatically! Fine-tune the trigger dusk level using R_pot.'
    ],
    missionText: 'Calibrate Sensitivity Trim-Pot so the Perimeter Light is OFF in daylight (>200 lux) and automatically turns ON when you drag Ambient Light down to Dusk/Night (≤ 80 lux).',
    instructorBrief: {
      pacing: '10 min System Integration Recap · 12 min Live Daylight-to-Night Sweep · 30 min Breadboard & Cup-Cover Test · 8 min Viva',
      teachingNotes: [
        'Celebrate this milestone with the recruits: Experiment 09 combines Voltage Divider (Exp 04) + Potentiometer (Exp 05) + LED Limiting (Exp 02) + Transistor Switch (Exp 08) into a real working field product!',
        'Ask recruits what happens if you SWAP the positions of the LDR and R_pot (Answer: it becomes a daylight-activated / laser-trip alarm!).'
      ],
      commonMistakes: [
        { mistake: 'Light stays ON even in bright daylight', fix: 'Adjust the trim-pot resistance HIGHER so Vbase drops below 0.7 V under daylight.' },
        { mistake: 'Light flickers when turned on', fix: 'Angle the LED away from the LDR so its own light does not trick the sensor.' }
      ],
      viva: [
        { q: 'Does an LDR’s resistance increase or decrease when darkness falls?', a: 'Resistance INCREASES sharply in the dark (from ~1 kΩ to >100 kΩ).' },
        { q: 'How would you modify this circuit to trigger an alarm when a flashlight beam hits the sensor instead of in darkness?', a: 'Swap the positions of the LDR (top, to +Vcc) and the trim-pot (bottom, to Ground).' }
      ]
    },
    quiz: [
      {
        q: 'What happens to the resistance of a Cadmium Sulfide (CdS) LDR as ambient light becomes brighter?',
        options: ['Resistance decreases significantly', 'Resistance increases to infinity', 'Resistance stays fixed at 10 kΩ', 'It generates AC voltage'],
        answer: 0,
        explain: 'More photons release more charge carriers in the semiconductor, lowering resistance.'
      },
      {
        q: 'In this night-light circuit (R_pot on top, LDR on bottom to Ground), why does the transistor turn ON in the dark?',
        options: ['LDR resistance rises, lifting the divider node Vbase above 0.7 V', 'LDR resistance drops to 0 Ω', 'Battery voltage doubles at night', 'The resistor stops conducting'],
        answer: 0,
        explain: 'Higher bottom resistance in a voltage divider raises Vout (= Vbase) past the 0.7 V turn-on threshold.'
      },
      {
        q: 'What is the purpose of the potentiometer (R_pot) in this circuit?',
        options: ['To adjust the exact darkness level (lux threshold) at which the light switches ON', 'To change LED color', 'To protect against AC mains', 'To store charge'],
        answer: 0,
        explain: 'Tuning R_pot shifts the divider ratio so the officer/recruit can calibrate dawn/dusk sensitivity.'
      }
    ]
  },
  {
    id: 10,
    code: 'EXP-10',
    title: '555 Timer Astable Signal / Buzzer Flasher',
    shortTitle: '555 Signal Flasher',
    level: 'Applied',
    duration: '60 min',
    summary: 'Wire an industry-standard NE555 integrated circuit in Astable mode to generate precision square-wave beacon flashes and audible alert tones.',
    formulas: ['f = 1.44 / ((R1 + 2·R2) × C)', 'Duty Cycle = (R1 + R2) / (R1 + 2·R2) × 100%', 'T = 0.693 × (R1 + 2·R2) × C'],
    objective: 'Read an 8-pin DIP IC pinout, build an NE555 astable multivibrator, predict blink frequency mathematically, and drive a field beacon LED & piezo buzzer.',
    fieldRelevance: 'Emergency helicopter LZ marker strobes, Morse code practice oscillators, vehicle hazard flashers, and perimeter intrusion buzzers use 555 astable oscillators for rugged, drift-resistant timing.',
    safetyNote: 'Locate the IC notch/dot before inserting into the breadboard! Pin 1 is bottom-left of the notch (counter-clockwise 1–8). Never short Pin 8 (Vcc) and Pin 1 (GND).',
    bom: [
      { part: 'NE555 Timer IC', spec: '8-pin DIP', qty: '1' },
      { part: 'Timing Resistors (R1, R2)', spec: '1 kΩ – 100 kΩ assortment', qty: '1 set' },
      { part: 'Timing Capacitor (C1)', spec: '10 µF – 100 µF electrolytic', qty: '2' },
      { part: 'Signal LED + 330 Ω + Piezo Buzzer', spec: 'Output stage (Pin 3)', qty: '1 set' }
    ],
    procedure: [
      'Straddle the NE555 across the center trench of the breadboard with the notch facing LEFT. Pin 1 is lower-left; Pin 8 is upper-left.',
      'Connect Power & Reset: Pin 1 → Ground; Pin 8 & Pin 4 (RESET) → +9 V.',
      'Connect Timing Network: R1 from +9 V to Pin 7; R2 from Pin 7 to Pin 6; Jumper Pin 6 to Pin 2; Capacitor C1 (+) at Pin 2/6 and (−) to Ground.',
      'Connect Output Stage: Pin 3 → 330 Ω resistor → Signal LED → Ground (optional piezo buzzer across Pin 3 & Ground).',
      'Power ON and count flashes per second; change R2 or C1 to verify f = 1.44 / ((R1 + 2·R2)·C).'
    ],
    missionText: 'Tune R1, R2, and C1 so the NE555 field beacon oscillates cleanly between 1.5 Hz and 2.5 Hz (standard tactical attention strobe cadence).',
    instructorBrief: {
      pacing: '12 min 8-Pin DIP Pinout & 1/3–2/3 Vcc Thresholds · 12 min Live Scope + Optional Buzzer Demo · 30 min IC Build · 6 min Final Module Debrief',
      teachingNotes: [
        'Explain the internal magic simply: the 555 charges C1 through (R1 + R2) until ⅔ Vcc, then discharges C1 through R2 alone via Pin 7 down to ⅓ Vcc—repeating forever!',
        'Use the optional Web Audio sound toggle briefly in Projector Mode so recruits hear how changing R2 shifts the cadence.'
      ],
      commonMistakes: [
        { mistake: 'Leaving Pin 4 (RESET) floating or tied to Ground', fix: 'Pin 4 is active-LOW reset—always tie Pin 4 firmly to +Vcc so the timer stays enabled.' },
        { mistake: 'Miscounting IC pins clockwise instead of counter-clockwise', fix: 'Draw the U-shaped pin numbering (1–4 down left/bottom, 5–8 up right/top) on the board before wiring.' }
      ],
      viva: [
        { q: 'Between which two voltage thresholds does the timing capacitor oscillate inside an NE555 astable circuit?', a: 'Between ⅓ Vcc and ⅔ Vcc.' },
        { q: 'Which pin of the NE555 provides the square-wave output signal, and which pin must be tied HIGH to keep it out of reset?', a: 'Pin 3 is Output; Pin 4 (RESET) is tied to +Vcc.' }
      ]
    },
    quiz: [
      {
        q: 'In an NE555 Astable oscillator, if you DOUBLE the capacitance C1 while keeping R1 and R2 unchanged, what happens to the blink frequency?',
        options: ['Frequency doubles', 'Frequency is cut in half (slower blinking)', 'Frequency stays identical', 'Output stops oscillating'],
        answer: 1,
        explain: 'f = 1.44 / ((R1 + 2R2) × C). Capacitance is in the denominator, so doubling C halves frequency.'
      },
      {
        q: 'Which pin of the NE555 IC is the Output signal pin that drives the LED or buzzer?',
        options: ['Pin 1', 'Pin 3', 'Pin 5', 'Pin 8'],
        answer: 1,
        explain: 'Pin 1 = GND, Pin 3 = Output, Pin 8 = Vcc.'
      },
      {
        q: 'What happens if Pin 4 (RESET) of an NE555 is connected to Ground instead of +Vcc?',
        options: ['The timer is held in reset and Output Pin 3 stays LOW (OFF)', 'Frequency increases 10×', 'The IC reverses polarity', 'Nothing changes'],
        answer: 0,
        explain: 'Pin 4 is an active-low reset; grounding it immediately forces Pin 3 LOW and halts oscillation.'
      }
    ]
  }
];

/* Shared localStorage helpers for recruit progress & profile */
window.AR_STORAGE = {
  RECRUIT_KEY: 'ar_electronics_recruit_v1',
  ROSTER_KEY: 'ar_electronics_officer_roster_v1',

  getRecruitState() {
    try {
      const raw = localStorage.getItem(this.RECRUIT_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return {
      profile: { name: '', serviceNo: '', squad: 'Alpha Coy — Training Wing' },
      missions: {},   // expId -> true
      quizzes: {}     // expId -> { score, total, passed }
    };
  },

  saveRecruitState(state) {
    try {
      localStorage.setItem(this.RECRUIT_KEY, JSON.stringify(state));
    } catch (_) {}
  },

  isExperimentCompleted(state, expId) {
    const m = !!(state.missions && state.missions[expId]);
    const q = !!(state.quizzes && state.quizzes[expId] && state.quizzes[expId].passed);
    return m && q;
  },

  countCompleted(state) {
    let done = 0;
    for (const exp of window.AR_EXPERIMENTS) {
      if (this.isExperimentCompleted(state, exp.id)) done++;
    }
    return done;
  }
};
