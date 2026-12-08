# Assam Rifles — Basic Electronics Training Portal

An interactive, Render-ready web application built for teaching **Basic Electronics** to **Assam Rifles** recruits during technical induction training.

## Dual-Portal Architecture

1. **Homepage (`index.html`)** — Mission overview, dual portal launcher, 10-experiment progressive curriculum map with live completion badges, 4-stage training drill, and built-in **4-Band Resistor Color Code Decoder** & **Ohm's Law Safety Calculator**.
2. **Army Officer / Instructor Console (`officer.html`)** — Dedicated teaching command desk featuring:
   - Time-boxed lesson plans, chalkboard formulas, teaching scripts, common recruit mistakes, per-bench Bill of Materials (BOM), and Viva / Oral Assessment Q&A for all 10 experiments.
   - **Full-Screen Projector / Whiteboard Mode** for live interactive circuit demonstrations in the classroom.
   - **Squad Mastery Roster** (`localStorage`-persisted) to track recruit progress (`Pass`, `In Progress`, `Remedial`) across all 10 labs with one-click **CSV Grade Sheet Export** and **Printable Battalion Reports**.
   - **Printable Lab Handout Generator** for distributing formatted observation sheets per experiment.
3. **Individual Recruit Workbench (`recruit.html`)** — Self-paced hands-on practice lab featuring:
   - **10 Physics-Accurate Interactive HTML5 Canvas Simulators** with animated current flow, digital multimeter readouts, oscilloscope traces, fault simulations (LED burnout, open-circuit fault, voltage divider loading), and auto-verified **Bench Missions**.
   - Theory briefings with authentic **Assam Rifles field relevance**, step-by-step breadboard wiring procedures, 3-question checkpoint quizzes per experiment (30 questions total), built-in Field Toolkit, and a printable **Training Completion Certificate**.

## The 10 Basic Electronics Experiments

| # | Experiment | Core Concept & Interactive Highlight |
|---|------------|--------------------------------------|
| 01 | **Ohm's Law & Multimeter Basics** | Live V-I linear curve, animated current flow, ¼ W resistor heat alert |
| 02 | **LED & Current-Limiting Resistor** | Multi-color LED Vf comparison, safe 15–22 mA band, >30 mA burnout demo |
| 03 | **Series & Parallel Resistor Networks** | Topology toggle + live **Open-R1 Fault Simulation** showing parallel resilience |
| 04 | **Voltage Divider Network** | Unloaded vs. 1 kΩ heavy-load sag demonstration |
| 05 | **Potentiometer Dimmer & Analog Control** | Rotary wiper dial, 3-pin Divider vs. 2-pin Rheostat tactical map-lamp dimmer |
| 06 | **RC Capacitor Charge & Discharge Timer** | Live CHARGE/DISCHARGE oscilloscope trace with `τ = R × C` & 63.2% marker |
| 07 | **Diode Polarity Protection & Half-Wave Rectifier** | Reverse-battery radio protection + dual-trace AC rectifier with 100 µF smoothing cap |
| 08 | **BJT Transistor (NPN) as an Electronic Switch** | Live CUT-OFF / ACTIVE / SATURATION state driving a 12 V field beacon |
| 09 | **LDR Automatic Night Perimeter Light** | Daylight-to-night lux sweep + sensitivity trim-pot dusk calibration |
| 10 | **555 Timer Astable Signal / Buzzer Flasher** | NE555 8-pin DIP IC, blinking beacon, Pin 3 square-wave + sawtooth scope, optional piezo buzzer audio |

## Deploying on Render

This repository includes a `render.yaml` Static Site blueprint:

1. Open [Render Dashboard](https://dashboard.render.com/) → **New +** → **Blueprint** (or **Static Site**).
2. Connect the GitHub repository **`kauppraveenshenoy/assam-rifles-electronics`**.
3. Render automatically reads `render.yaml`:
   - **Runtime**: Static Site
   - **Publish Directory**: `.`
4. Click **Apply / Deploy** — your Assam Rifles Basic Electronics portal will be live in seconds!

## Local Preview

```bash
python3 -m http.server 8080
# Open http://localhost:8080
```
