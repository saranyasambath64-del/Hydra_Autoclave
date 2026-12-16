/* ==========================================================================
   HYDRA AUTOCLAVE [G0986] — Confluent-Canal Emergency Simulator
   Pure HTML5 Canvas + Vanilla JS Engine (10 Complete Phases)
   ========================================================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// UI Elements
const loginScreen = document.getElementById("login-screen");
const directoryScreen = document.getElementById("directory-screen");
const resultScreen = document.getElementById("result-screen");
const hudBar = document.getElementById("hud-bar");
const footerBar = document.getElementById("footer-bar");

const hudOperator = document.getElementById("hud-operator");
const hudPhaseTitle = document.getElementById("hud-phase-title");
const hudTrays = document.getElementById("hud-trays");
const hudTimer = document.getElementById("hud-timer");
const hudIntegrity = document.getElementById("hud-integrity");
const hudScore = document.getElementById("hud-score");

// Audio Synthesizer (Zero external assets required)
class SoundEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }
  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }
  play(type) {
    if (!this.enabled) return;
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);

    if (type === "valve") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(580, now + 0.09);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === "tray") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.08);
      osc.frequency.setValueAtTime(783.99, now + 0.16);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (type === "silt") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.linearRampToValueAtTime(420, now + 0.18);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === "alarm") {
      osc.type = "square";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.linearRampToValueAtTime(130, now + 0.22);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    }
  }
}

const sfx = new SoundEngine();

// 10 Complete Phase Configurations
const PHASES = [
  {
    id: 1,
    name: "Delta Intake Loop",
    duration: 85,
    targetTrays: 3,
    barrierCycle: 9.0,
    siltInterval: 18,
    safeBand: [60, 88],
    chambers: [
      { id: "AC-01", x: 600, y: 360, safeMin: 60, safeMax: 88 }
    ],
    valves: [
      { id: "V1", x: 340, y: 240, targetChamber: 0, state: 1 },
      { id: "V2", x: 340, y: 480, targetChamber: 0, state: 0 }
    ],
    canals: [
      { x1: 120, y1: 240, x2: 340, y2: 240, barrierOffset: 0 },
      { x1: 340, y1: 240, x2: 600, y2: 360, barrierOffset: 0 },
      { x1: 120, y1: 480, x2: 340, y2: 480, barrierOffset: 3 },
      { x1: 340, y1: 480, x2: 600, y2: 360, barrierOffset: 3 },
      { x1: 600, y1: 360, x2: 1080, y2: 360, barrierOffset: 1.5 }
    ],
    floodgates: [
      { id: "FG-A", x: 470, y: 300 },
      { id: "FG-B", x: 470, y: 420 }
    ]
  },
  {
    id: 2,
    name: "Twin Braided Spillway",
    duration: 90,
    targetTrays: 4,
    barrierCycle: 8.5,
    siltInterval: 16,
    chambers: [
      { id: "AC-01", x: 620, y: 230, safeMin: 62, safeMax: 86 },
      { id: "AC-02", x: 620, y: 490, safeMin: 62, safeMax: 86 }
    ],
    valves: [
      { id: "V1", x: 320, y: 230, targetChamber: 0, state: 1 },
      { id: "V2", x: 320, y: 490, targetChamber: 1, state: 1 },
      { id: "V3", x: 460, y: 360, targetChamber: 0, state: 0 }
    ],
    canals: [
      { x1: 110, y1: 230, x2: 620, y2: 230, barrierOffset: 0 },
      { x1: 110, y1: 490, x2: 620, y2: 490, barrierOffset: 4.2 },
      { x1: 320, y1: 490, x2: 460, y2: 360, barrierOffset: 2.1 },
      { x1: 460, y1: 360, x2: 620, y2: 230, barrierOffset: 2.1 },
      { x1: 620, y1: 230, x2: 1080, y2: 360, barrierOffset: 1 },
      { x1: 620, y1: 490, x2: 1080, y2: 360, barrierOffset: 5 }
    ],
    floodgates: [
      { id: "FG-1", x: 220, y: 230 },
      { id: "FG-2", x: 460, y: 490 },
      { id: "FG-3", x: 840, y: 295 }
    ]
  },
  {
    id: 3,
    name: "Silt-Gate Confluence",
    duration: 95,
    targetTrays: 5,
    barrierCycle: 8.0,
    siltInterval: 13,
    chambers: [
      { id: "AC-01", x: 580, y: 210, safeMin: 64, safeMax: 86 },
      { id: "AC-02", x: 580, y: 510, safeMin: 64, safeMax: 86 }
    ],
    valves: [
      { id: "V1", x: 280, y: 210, targetChamber: 0, state: 1 },
      { id: "V2", x: 280, y: 360, targetChamber: 0, state: 0 },
      { id: "V3", x: 280, y: 510, targetChamber: 1, state: 1 },
      { id: "V4", x: 430, y: 360, targetChamber: 1, state: 0 }
    ],
    canals: [
      { x1: 100, y1: 210, x2: 580, y2: 210, barrierOffset: 0 },
      { x1: 100, y1: 360, x2: 430, y2: 360, barrierOffset: 2.6 },
      { x1: 100, y1: 510, x2: 580, y2: 510, barrierOffset: 5.2 },
      { x1: 280, y1: 360, x2: 580, y2: 210, barrierOffset: 1.5 },
      { x1: 430, y1: 360, x2: 580, y2: 510, barrierOffset: 4.0 },
      { x1: 580, y1: 210, x2: 1090, y2: 360, barrierOffset: 2.0 },
      { x1: 580, y1: 510, x2: 1090, y2: 360, barrierOffset: 6.0 }
    ],
    floodgates: [
      { id: "FG-1", x: 190, y: 210 },
      { id: "FG-2", x: 350, y: 360 },
      { id: "FG-3", x: 430, y: 510 },
      { id: "FG-4", x: 820, y: 435 }
    ]
  },
  {
    id: 4,
    name: "Tri-Node Steam Manifold",
    duration: 100,
    targetTrays: 6,
    barrierCycle: 7.5,
    siltInterval: 13,
    chambers: [
      { id: "AC-01", x: 640, y: 180, safeMin: 65, safeMax: 85 },
      { id: "AC-02", x: 640, y: 360, safeMin: 65, safeMax: 85 },
      { id: "AC-03", x: 640, y: 540, safeMin: 65, safeMax: 85 }
    ],
    valves: [
      { id: "V1", x: 320, y: 180, targetChamber: 0, state: 1 },
      { id: "V2", x: 320, y: 360, targetChamber: 1, state: 1 },
      { id: "V3", x: 320, y: 540, targetChamber: 2, state: 1 }
    ],
    canals: [
      { x1: 100, y1: 180, x2: 640, y2: 180, barrierOffset: 0 },
      { x1: 100, y1: 360, x2: 640, y2: 360, barrierOffset: 2.5 },
      { x1: 100, y1: 540, x2: 640, y2: 540, barrierOffset: 5.0 },
      { x1: 320, y1: 180, x2: 640, y2: 360, barrierOffset: 1.2 },
      { x1: 320, y1: 540, x2: 640, y2: 360, barrierOffset: 3.8 },
      { x1: 640, y1: 180, x2: 1090, y2: 360, barrierOffset: 2.2 },
      { x1: 640, y1: 360, x2: 1090, y2: 360, barrierOffset: 4.5 },
      { x1: 640, y1: 540, x2: 1090, y2: 360, barrierOffset: 6.5 }
    ],
    floodgates: [
      { id: "FG-1", x: 210, y: 180 },
      { id: "FG-2", x: 480, y: 360 },
      { id: "FG-3", x: 210, y: 540 },
      { id: "FG-4", x: 860, y: 270 }
    ]
  },
  {
    id: 5,
    name: "Amber Phase Bottleneck",
    duration: 100,
    targetTrays: 6,
    barrierCycle: 6.8,
    siltInterval: 12,
    chambers: [
      { id: "AC-01", x: 520, y: 220, safeMin: 66, safeMax: 84 },
      { id: "AC-02", x: 780, y: 360, safeMin: 66, safeMax: 84 },
      { id: "AC-03", x: 520, y: 500, safeMin: 66, safeMax: 84 }
    ],
    valves: [
      { id: "V1", x: 260, y: 220, targetChamber: 0, state: 1 },
      { id: "V2", x: 260, y: 500, targetChamber: 2, state: 1 },
      { id: "V3", x: 520, y: 360, targetChamber: 1, state: 1 },
      { id: "V4", x: 650, y: 220, targetChamber: 1, state: 0 }
    ],
    canals: [
      { x1: 90, y1: 220, x2: 520, y2: 220, barrierOffset: 0 },
      { x1: 90, y1: 500, x2: 520, y2: 500, barrierOffset: 3.4 },
      { x1: 260, y1: 220, x2: 520, y2: 360, barrierOffset: 1.7 },
      { x1: 260, y1: 500, x2: 520, y2: 360, barrierOffset: 5.1 },
      { x1: 520, y1: 360, x2: 780, y2: 360, barrierOffset: 2.2 },
      { x1: 520, y1: 220, x2: 780, y2: 360, barrierOffset: 4.4 },
      { x1: 520, y1: 500, x2: 780, y2: 360, barrierOffset: 1.1 },
      { x1: 780, y1: 360, x2: 1110, y2: 360, barrierOffset: 0.5 }
    ],
    floodgates: [
      { id: "FG-1", x: 390, y: 220 },
      { id: "FG-2", x: 390, y: 500 },
      { id: "FG-3", x: 650, y: 360 },
      { id: "FG-4", x: 940, y: 360 }
    ]
  },
  {
    id: 6,
    name: "Braided Estuary Surge",
    duration: 105,
    targetTrays: 7,
    barrierCycle: 6.5,
    siltInterval: 10.5,
    chambers: [
      { id: "AC-01", x: 480, y: 190, safeMin: 67, safeMax: 84 },
      { id: "AC-02", x: 480, y: 530, safeMin: 67, safeMax: 84 },
      { id: "AC-03", x: 780, y: 260, safeMin: 67, safeMax: 84 },
      { id: "AC-04", x: 780, y: 460, safeMin: 67, safeMax: 84 }
    ],
    valves: [
      { id: "V1", x: 240, y: 190, targetChamber: 0, state: 1 },
      { id: "V2", x: 240, y: 530, targetChamber: 1, state: 1 },
      { id: "V3", x: 630, y: 220, targetChamber: 2, state: 1 },
      { id: "V4", x: 630, y: 500, targetChamber: 3, state: 1 }
    ],
    canals: [
      { x1: 90, y1: 190, x2: 480, y2: 190, barrierOffset: 0 },
      { x1: 90, y1: 530, x2: 480, y2: 530, barrierOffset: 3.2 },
      { x1: 480, y1: 190, x2: 780, y2: 260, barrierOffset: 1.5 },
      { x1: 480, y1: 530, x2: 780, y2: 460, barrierOffset: 4.8 },
      { x1: 480, y1: 190, x2: 780, y2: 460, barrierOffset: 2.5 },
      { x1: 480, y1: 530, x2: 780, y2: 260, barrierOffset: 5.5 },
      { x1: 780, y1: 260, x2: 1110, y2: 360, barrierOffset: 1.0 },
      { x1: 780, y1: 460, x2: 1110, y2: 360, barrierOffset: 4.0 }
    ],
    floodgates: [
      { id: "FG-1", x: 360, y: 190 },
      { id: "FG-2", x: 360, y: 530 },
      { id: "FG-3", x: 630, y: 360 },
      { id: "FG-4", x: 940, y: 310 },
      { id: "FG-5", x: 940, y: 410 }
    ]
  },
  {
    id: 7,
    name: "Cross-Valve Backpressure",
    duration: 110,
    targetTrays: 8,
    barrierCycle: 6.0,
    siltInterval: 10,
    chambers: [
      { id: "AC-01", x: 450, y: 200, safeMin: 68, safeMax: 84 },
      { id: "AC-02", x: 450, y: 520, safeMin: 68, safeMax: 84 },
      { id: "AC-03", x: 760, y: 200, safeMin: 68, safeMax: 84 },
      { id: "AC-04", x: 760, y: 520, safeMin: 68, safeMax: 84 }
    ],
    valves: [
      { id: "V1", x: 220, y: 200, targetChamber: 0, state: 1 },
      { id: "V2", x: 220, y: 520, targetChamber: 1, state: 1 },
      { id: "V3", x: 600, y: 200, targetChamber: 2, state: 1 },
      { id: "V4", x: 600, y: 520, targetChamber: 3, state: 1 },
      { id: "V5", x: 600, y: 360, targetChamber: 2, state: 0 }
    ],
    canals: [
      { x1: 80, y1: 200, x2: 760, y2: 200, barrierOffset: 0 },
      { x1: 80, y1: 520, x2: 760, y2: 520, barrierOffset: 3.0 },
      { x1: 450, y1: 200, x2: 600, y2: 360, barrierOffset: 1.5 },
      { x1: 450, y1: 520, x2: 600, y2: 360, barrierOffset: 4.5 },
      { x1: 600, y1: 360, x2: 760, y2: 200, barrierOffset: 2.0 },
      { x1: 600, y1: 360, x2: 760, y2: 520, barrierOffset: 5.0 },
      { x1: 760, y1: 200, x2: 1120, y2: 360, barrierOffset: 1.2 },
      { x1: 760, y1: 520, x2: 1120, y2: 360, barrierOffset: 4.2 }
    ],
    floodgates: [
      { id: "FG-1", x: 330, y: 200 },
      { id: "FG-2", x: 330, y: 520 },
      { id: "FG-3", x: 525, y: 280 },
      { id: "FG-4", x: 525, y: 440 },
      { id: "FG-5", x: 930, y: 360 }
    ]
  },
  {
    id: 8,
    name: "Red-Cycle Aqueducts",
    duration: 110,
    targetTrays: 8,
    barrierCycle: 5.5,
    siltInterval: 9.5,
    chambers: [
      { id: "AC-01", x: 420, y: 360, safeMin: 68, safeMax: 83 },
      { id: "AC-02", x: 680, y: 180, safeMin: 68, safeMax: 83 },
      { id: "AC-03", x: 680, y: 540, safeMin: 68, safeMax: 83 },
      { id: "AC-04", x: 900, y: 360, safeMin: 68, safeMax: 83 }
    ],
    valves: [
      { id: "V1", x: 220, y: 360, targetChamber: 0, state: 1 },
      { id: "V2", x: 540, y: 180, targetChamber: 1, state: 1 },
      { id: "V3", x: 540, y: 540, targetChamber: 2, state: 1 },
      { id: "V4", x: 790, y: 360, targetChamber: 3, state: 1 }
    ],
    canals: [
      { x1: 80, y1: 360, x2: 420, y2: 360, barrierOffset: 0 },
      { x1: 420, y1: 360, x2: 680, y2: 180, barrierOffset: 1.8 },
      { x1: 420, y1: 360, x2: 680, y2: 540, barrierOffset: 3.6 },
      { x1: 680, y1: 180, x2: 900, y2: 360, barrierOffset: 0.9 },
      { x1: 680, y1: 540, x2: 900, y2: 360, barrierOffset: 2.7 },
      { x1: 420, y1: 360, x2: 900, y2: 360, barrierOffset: 4.5 },
      { x1: 900, y1: 360, x2: 1130, y2: 360, barrierOffset: 1.1 }
    ],
    floodgates: [
      { id: "FG-1", x: 320, y: 360 },
      { id: "FG-2", x: 550, y: 270 },
      { id: "FG-3", x: 550, y: 450 },
      { id: "FG-4", x: 790, y: 270 },
      { id: "FG-5", x: 790, y: 450 }
    ]
  },
  {
    id: 9,
    name: "Monsoon Silt Cascade",
    duration: 115,
    targetTrays: 9,
    barrierCycle: 5.2,
    siltInterval: 8.5,
    chambers: [
      { id: "AC-01", x: 380, y: 200, safeMin: 69, safeMax: 83 },
      { id: "AC-02", x: 380, y: 520, safeMin: 69, safeMax: 83 },
      { id: "AC-03", x: 640, y: 360, safeMin: 69, safeMax: 83 },
      { id: "AC-04", x: 880, y: 200, safeMin: 69, safeMax: 83 },
      { id: "AC-05", x: 880, y: 520, safeMin: 69, safeMax: 83 }
    ],
    valves: [
      { id: "V1", x: 200, y: 200, targetChamber: 0, state: 1 },
      { id: "V2", x: 200, y: 520, targetChamber: 1, state: 1 },
      { id: "V3", x: 510, y: 360, targetChamber: 2, state: 1 },
      { id: "V4", x: 760, y: 200, targetChamber: 3, state: 1 },
      { id: "V5", x: 760, y: 520, targetChamber: 4, state: 1 }
    ],
    canals: [
      { x1: 70, y1: 200, x2: 880, y2: 200, barrierOffset: 0 },
      { x1: 70, y1: 520, x2: 880, y2: 520, barrierOffset: 2.6 },
      { x1: 380, y1: 200, x2: 640, y2: 360, barrierOffset: 1.3 },
      { x1: 380, y1: 520, x2: 640, y2: 360, barrierOffset: 3.9 },
      { x1: 640, y1: 360, x2: 880, y2: 200, barrierOffset: 0.8 },
      { x1: 640, y1: 360, x2: 880, y2: 520, barrierOffset: 3.4 },
      { x1: 880, y1: 200, x2: 1130, y2: 360, barrierOffset: 2.0 },
      { x1: 880, y1: 520, x2: 1130, y2: 360, barrierOffset: 4.5 }
    ],
    floodgates: [
      { id: "FG-1", x: 290, y: 200 },
      { id: "FG-2", x: 290, y: 520 },
      { id: "FG-3", x: 510, y: 280 },
      { id: "FG-4", x: 510, y: 440 },
      { id: "FG-5", x: 820, y: 200 },
      { id: "FG-6", x: 820, y: 520 }
    ]
  },
  {
    id: 10,
    name: "Hydra Core Meltdown",
    duration: 120,
    targetTrays: 10,
    barrierCycle: 4.8,
    siltInterval: 7.5,
    chambers: [
      { id: "AC-01", x: 380, y: 180, safeMin: 70, safeMax: 83 },
      { id: "AC-02", x: 380, y: 540, safeMin: 70, safeMax: 83 },
      { id: "AC-03", x: 620, y: 360, safeMin: 70, safeMax: 83 },
      { id: "AC-04", x: 860, y: 180, safeMin: 70, safeMax: 83 },
      { id: "AC-05", x: 860, y: 540, safeMin: 70, safeMax: 83 }
    ],
    valves: [
      { id: "V1", x: 190, y: 180, targetChamber: 0, state: 1 },
      { id: "V2", x: 190, y: 540, targetChamber: 1, state: 1 },
      { id: "V3", x: 490, y: 360, targetChamber: 2, state: 1 },
      { id: "V4", x: 740, y: 180, targetChamber: 3, state: 1 },
      { id: "V5", x: 740, y: 540, targetChamber: 4, state: 1 },
      { id: "V6", x: 740, y: 360, targetChamber: 2, state: 2 }
    ],
    canals: [
      { x1: 70, y1: 180, x2: 860, y2: 180, barrierOffset: 0 },
      { x1: 70, y1: 540, x2: 860, y2: 540, barrierOffset: 2.4 },
      { x1: 70, y1: 360, x2: 860, y2: 360, barrierOffset: 1.2 },
      { x1: 380, y1: 180, x2: 620, y2: 360, barrierOffset: 3.6 },
      { x1: 380, y1: 540, x2: 620, y2: 360, barrierOffset: 0.6 },
      { x1: 620, y1: 360, x2: 860, y2: 180, barrierOffset: 1.8 },
      { x1: 620, y1: 360, x2: 860, y2: 540, barrierOffset: 4.2 },
      { x1: 860, y1: 180, x2: 1130, y2: 360, barrierOffset: 1.0 },
      { x1: 860, y1: 540, x2: 1130, y2: 360, barrierOffset: 3.0 }
    ],
    floodgates: [
      { id: "FG-1", x: 280, y: 180 },
      { id: "FG-2", x: 280, y: 540 },
      { id: "FG-3", x: 350, y: 360 },
      { id: "FG-4", x: 620, y: 180 },
      { id: "FG-5", x: 620, y: 540 },
      { id: "FG-6", x: 990, y: 270 },
      { id: "FG-7", x: 990, y: 450 }
    ]
  }
];

// Global Game State
const state = {
  operator: "HYDRO-01",
  rig: "balanced",
  unlockedPhase: 1,
  currentPhaseIndex: 0,
  score: 0,
  running: false,
  paused: false,
  timeLeft: 90,
  integrity: 100,
  traysCompleted: 0,
  targetTrays: 3,
  elapsed: 0,
  siltTimer: 0,
  player: {
    x: 150,
    y: 360,
    vx: 0,
    vy: 0,
    radius: 18,
    speed: 260
  },
  keys: {},
  chambers: [],
  valves: [],
  canals: [],
  floodgates: [],
  particles: [],
  floatingTexts: []
};

// Load saved progress from localStorage
function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem("hydra_g0986_save"));
    if (saved) {
      state.unlockedPhase = Math.min(10, Math.max(1, saved.unlockedPhase || 1));
      state.score = saved.bestScore || 0;
      if (saved.operator) {
        document.getElementById("operator-id").value = saved.operator;
      }
      document.getElementById("saved-record").textContent =
        `LAST OPERATOR: ${saved.operator || "N/A"} | UNLOCKED: PHASE ${state.unlockedPhase}/10 | HIGH SCORE: ${state.score}`;
    }
  } catch (e) {
    console.warn("Storage unavailable");
  }
}

function saveProgress() {
  try {
    const prev = JSON.parse(localStorage.getItem("hydra_g0986_save")) || {};
    localStorage.setItem(
      "hydra_g0986_save",
      JSON.stringify({
        operator: state.operator,
        unlockedPhase: Math.max(state.unlockedPhase, prev.unlockedPhase || 1),
        bestScore: Math.max(state.score, prev.bestScore || 0)
      })
    );
  } catch (e) {
    console.warn("Storage unavailable");
  }
}

// Initialize a Phase
function startPhase(phaseIdx) {
  state.currentPhaseIndex = phaseIdx;
  const cfg = PHASES[phaseIdx];

  // Apply Rig bonuses
  let speedMult = 1;
  let bandBonus = 0;
  if (state.rig === "fast") speedMult = 1.28;
  if (state.rig === "heavy") bandBonus = 3;

  state.player.x = 120;
  state.player.y = 360;
  state.player.vx = 0;
  state.player.vy = 0;
  state.player.speed = 265 * speedMult;

  state.timeLeft = cfg.duration;
  state.integrity = 100;
  state.traysCompleted = 0;
  state.targetTrays = cfg.targetTrays;
  state.elapsed = 0;
  state.siltTimer = 4;
  state.particles = [];
  state.floatingTexts = [];

  state.chambers = cfg.chambers.map((c) => ({
    ...c,
    safeMin: c.safeMin - bandBonus,
    safeMax: c.safeMax + bandBonus,
    psi: (c.safeMin + c.safeMax) / 2 - 8,
    trayProgress: 0,
    overheatTimer: 0
  }));

  // Valve states: 0 = VENT (-PSI), 1 = OPEN (+Steady PSI), 2 = BOOST (++Rapid PSI)
  state.valves = cfg.valves.map((v) => ({
    ...v,
    pulse: 0
  }));

  state.canals = cfg.canals.map((c) => ({
    ...c,
    phase: "CYAN", // CYAN | AMBER | RED
    flowMult: 1.0
  }));

  state.floodgates = cfg.floodgates.map((fg, idx) => ({
    ...fg,
    silted: idx === 0, // Start with 1 silted gate so player sees it immediately
    siltLevel: idx === 0 ? 100 : 0
  }));

  // Update HUD
  hudOperator.textContent = `OP: ${state.operator}`;
  hudPhaseTitle.textContent = `PHASE ${String(cfg.id).padStart(2, "0")}/10: ${cfg.name.toUpperCase()}`;
  updateHUD();

  loginScreen.classList.add("hidden");
  directoryScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  hudBar.classList.remove("hidden");
  footerBar.classList.remove("hidden");

  state.running = true;
}

function updateHUD() {
  hudTrays.textContent = `${state.traysCompleted} / ${state.targetTrays}`;
  hudTimer.textContent = `${Math.ceil(state.timeLeft)}s`;
  hudTimer.className = state.timeLeft <= 15 ? "value red" : "value amber";

  const intVal = Math.max(0, Math.round(state.integrity));
  hudIntegrity.textContent = `${intVal}%`;
  hudIntegrity.className =
    intVal > 50 ? "value green" : intVal > 25 ? "value amber" : "value red";

  hudScore.textContent = state.score;
}

function spawnFloatingText(x, y, text, color) {
  state.floatingTexts.push({ x, y, text, color, life: 1.2 });
}

function spawnSteam(x, y, color, count = 6) {
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 70,
      vy: -20 - Math.random() * 60,
      radius: 3 + Math.random() * 5,
      color,
      life: 0.7 + Math.random() * 0.5
    });
  }
}

// Interact with nearest valve or floodgate
function interactNearest(px, py, maxDist = 68) {
  // Check valves first
  for (const v of state.valves) {
    if (Math.hypot(px - v.x, py - v.y) <= maxDist) {
      v.state = (v.state + 1) % 3;
      v.pulse = 1.0;
      const labels = ["VENT (-PSI)", "OPEN (+PSI)", "BOOST (++PSI)"];
      const colors = ["#00f0ff", "#18e07c", "#ffae00"];
      spawnFloatingText(v.x, v.y - 26, labels[v.state], colors[v.state]);
      spawnSteam(v.x, v.y, colors[v.state], 8);
      sfx.play("valve");
      return true;
    }
  }

  // Check silted floodgates
  for (const fg of state.floodgates) {
    if (fg.silted && Math.hypot(px - fg.x, py - fg.y) <= maxDist + 10) {
      fg.silted = false;
      fg.siltLevel = 0;
      state.score += 75;
      spawnFloatingText(fg.x, fg.y - 24, "SILT FLUSHED +75", "#00f0ff");
      spawnSteam(fg.x, fg.y, "#00f0ff", 12);
      sfx.play("silt");
      return true;
    }
  }
  return false;
}

// Update Simulation Step
function update(dt) {
  if (!state.running) return;

  const cfg = PHASES[state.currentPhaseIndex];
  state.elapsed += dt;
  state.timeLeft -= dt;

  // Player Movement
  let mx = 0;
  let my = 0;
  if (state.keys["ArrowUp"] || state.keys["KeyW"]) my -= 1;
  if (state.keys["ArrowDown"] || state.keys["KeyS"]) my += 1;
  if (state.keys["ArrowLeft"] || state.keys["KeyA"]) mx -= 1;
  if (state.keys["ArrowRight"] || state.keys["KeyD"]) mx += 1;

  if (mx !== 0 || my !== 0) {
    const len = Math.hypot(mx, my);
    mx /= len;
    my /= len;
  }

  state.player.x += mx * state.player.speed * dt;
  state.player.y += my * state.player.speed * dt;

  // Keep player inside arena bounds
  state.player.x = Math.max(50, Math.min(canvas.width - 50, state.player.x));
  state.player.y = Math.max(50, Math.min(canvas.height - 50, state.player.y));

  // Auto-flush silted floodgates if player hovers right over them
  for (const fg of state.floodgates) {
    if (fg.silted && Math.hypot(state.player.x - fg.x, state.player.y - fg.y) < 38) {
      fg.siltLevel -= (state.rig === "fast" ? 95 : 65) * dt;
      if (fg.siltLevel <= 0) {
        fg.silted = false;
        fg.siltLevel = 0;
        state.score += 75;
        spawnFloatingText(fg.x, fg.y - 24, "SILT FLUSHED +75", "#00f0ff");
        sfx.play("silt");
      }
    }
  }

  // Update Color-Coded Phase Barriers (Cyan -> Amber -> Red)
  state.canals.forEach((c) => {
    const cyclePos = ((state.elapsed + c.barrierOffset) % cfg.barrierCycle) / cfg.barrierCycle;
    if (cyclePos < 0.45) {
      c.phase = "CYAN";
      c.flowMult = 1.0;
    } else if (cyclePos < 0.78) {
      c.phase = "AMBER";
      c.flowMult = 0.5;
    } else {
      c.phase = "RED";
      c.flowMult = 0.0;
    }
  });

  // Periodic Silt Surges on Floodgates
  state.siltTimer -= dt;
  if (state.siltTimer <= 0) {
    state.siltTimer = cfg.siltInterval;
    const cleanGates = state.floodgates.filter((g) => !g.silted);
    if (cleanGates.length > 0) {
      const chosen = cleanGates[Math.floor(Math.random() * cleanGates.length)];
      chosen.silted = true;
      chosen.siltLevel = 100;
      spawnFloatingText(chosen.x, chosen.y - 22, "SILT LOCK!", "#ffae00");
      sfx.play("alarm");
    }
  }

  // Count active silted gates (causes backpressure & integrity drain)
  const siltedCount = state.floodgates.filter((g) => g.silted).length;
  if (siltedCount > 0) {
    state.integrity -= siltedCount * 1.15 * dt;
  }

  // Update Autoclave Chambers based on connected Valves & Barrier Flow
  state.chambers.forEach((ch, idx) => {
    // Base natural cooling
    let deltaPsi = -4.5;

    // Sum contributions from valves linked to this chamber
    const linkedValves = state.valves.filter((v) => v.targetChamber === idx);
    linkedValves.forEach((v, vIdx) => {
      const canal = state.canals[(idx + vIdx) % state.canals.length];
      const flow = canal ? canal.flowMult : 1.0;

      if (v.state === 0) {
        // VENT mode actively bleeds pressure regardless of incoming canal
        deltaPsi -= 12.5;
      } else if (v.state === 1) {
        // OPEN mode adds steady steam modulated by phase barrier
        deltaPsi += 11.5 * flow;
      } else if (v.state === 2) {
        // BOOST mode surges steam
        deltaPsi += 22.0 * Math.max(0.25, flow);
      }
    });

    // Silted gates trap backpressure inside chambers
    deltaPsi += siltedCount * 2.4;

    ch.psi = Math.max(10, Math.min(120, ch.psi + deltaPsi * dt));

    // Check if inside Safe Sterilization Band
    if (ch.psi >= ch.safeMin && ch.psi <= ch.safeMax) {
      ch.trayProgress += 16.5 * dt; // ~6 seconds in safe zone completes 1 tray
      ch.overheatTimer = Math.max(0, ch.overheatTimer - dt);

      if (Math.random() < 0.25) {
        spawnSteam(ch.x, ch.y - 30, "#18e07c", 1);
      }

      if (ch.trayProgress >= 100) {
        ch.trayProgress = 0;
        state.traysCompleted += 1;
        state.score += 250;
        spawnFloatingText(ch.x, ch.y - 45, "TRAY STERILIZED! +250", "#18e07c");
        spawnSteam(ch.x, ch.y, "#00f0ff", 16);
        sfx.play("tray");
      }
    } else if (ch.psi > ch.safeMax) {
      // Over-pressurization damages Delta Integrity
      ch.overheatTimer += dt;
      state.integrity -= 4.2 * dt;
      if (Math.random() < 0.35) {
        spawnSteam(ch.x, ch.y - 25, "#ff3355", 1);
      }
    }
  });

  // Update Particles & Floating Texts
  state.particles.forEach((p) => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
  });
  state.particles = state.particles.filter((p) => p.life > 0);

  state.floatingTexts.forEach((ft) => {
    ft.y -= 28 * dt;
    ft.life -= dt;
  });
  state.floatingTexts = state.floatingTexts.filter((ft) => ft.life > 0);

  // Decay valve pulse animations
  state.valves.forEach((v) => {
    if (v.pulse > 0) v.pulse = Math.max(0, v.pulse - dt * 3);
  });

  updateHUD();

  // Check Win / Loss Conditions
  if (state.traysCompleted >= state.targetTrays) {
    finishPhase(true);
  } else if (state.integrity <= 0 || state.timeLeft <= 0) {
    finishPhase(false);
  }
}

function finishPhase(won) {
  state.running = false;
  const cfg = PHASES[state.currentPhaseIndex];
  const resultTitle = document.getElementById("result-title");
  const resultDesc = document.getElementById("result-desc");
  const resultStats = document.getElementById("result-stats");
  const btnNext = document.getElementById("btn-next-phase");

  if (won) {
    const timeBonus = Math.round(state.timeLeft * 10);
    const integrityBonus = Math.round(state.integrity * 5);
    state.score += timeBonus + integrityBonus;

    if (cfg.id >= state.unlockedPhase && cfg.id < 10) {
      state.unlockedPhase = cfg.id + 1;
    }
    saveProgress();

    resultTitle.textContent =
      cfg.id === 10 ? "ALL 10 PHASES STABILIZED!" : `PHASE ${String(cfg.id).padStart(2, "0")} CLEARED`;
    resultTitle.className = "green";
    resultDesc.textContent =
      cfg.id === 10
        ? "Confluent-canal pressure stabilized across the entire delta grid. Emergency resolved!"
        : `${cfg.name} autoclave array sterilized within safe pressure bands.`;

    resultStats.innerHTML = `
      <div>TRAYS STERILIZED: <span class="cyan">${state.traysCompleted}/${state.targetTrays}</span></div>
      <div>TIME BONUS: <span class="amber">+${timeBonus}</span></div>
      <div>INTEGRITY BONUS: <span class="green">+${integrityBonus}</span></div>
      <div>TOTAL SCORE: <span class="cyan">${state.score}</span></div>
    `;

    btnNext.classList.remove("hidden");
    btnNext.textContent = cfg.id === 10 ? "PLAY AGAIN FROM PHASE 01" : `START PHASE ${String(cfg.id + 1).padStart(2, "0")} »`;
  } else {
    resultTitle.textContent = "AQUEDUCT CONTAINMENT BREACH";
    resultTitle.className = "red";
    resultDesc.textContent =
      state.integrity <= 0
        ? "Autoclave over-pressure and silted floodgates ruptured the delta canal!"
        : "Shift timer expired before all sealed trays were sterilized.";

    resultStats.innerHTML = `
      <div>TRAYS COMPLETED: <span class="amber">${state.traysCompleted}/${state.targetTrays}</span></div>
      <div>FINAL INTEGRITY: <span class="red">${Math.max(0, Math.round(state.integrity))}%</span></div>
      <div>PHASE: <span class="cyan">${cfg.id}/10</span></div>
      <div>SCORE: <span class="cyan">${state.score}</span></div>
    `;

    btnNext.classList.add("hidden");
  }

  resultScreen.classList.remove("hidden");
}

// Render Frame
function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 1. Background Braided Delta Grid & Water Currents
  ctx.strokeStyle = "rgba(0, 240, 255, 0.05)";
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // 2. Draw Confluent Canals & Color-Coded Phase Barriers
  state.canals.forEach((c) => {
    // Outer canal concrete wall
    ctx.strokeStyle = "#102d42";
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(c.x1, c.y1);
    ctx.lineTo(c.x2, c.y2);
    ctx.stroke();

    // Inner water channel
    ctx.strokeStyle = "#081c2b";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(c.x1, c.y1);
    ctx.lineTo(c.x2, c.y2);
    ctx.stroke();

    // Animated steam/water flow dashes
    const phaseColor =
      c.phase === "CYAN" ? "#00f0ff" : c.phase === "AMBER" ? "#ffae00" : "#ff3355";

    ctx.save();
    ctx.strokeStyle = phaseColor;
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 18]);
    ctx.lineDashOffset = c.phase === "RED" ? 0 : -state.elapsed * (c.phase === "CYAN" ? 65 : 28);
    ctx.beginPath();
    ctx.moveTo(c.x1, c.y1);
    ctx.lineTo(c.x2, c.y2);
    ctx.stroke();
    ctx.restore();

    // Phase Barrier Gate Marker at midpoint
    const mx = (c.x1 + c.x2) / 2;
    const my = (c.y1 + c.y2) / 2;
    ctx.fillStyle = phaseColor;
    ctx.beginPath();
    ctx.arc(mx, my, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#030b12";
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // 3. Draw Silted Floodgate Locks
  state.floodgates.forEach((fg) => {
    ctx.save();
    ctx.translate(fg.x, fg.y);

    // Gate housing
    ctx.fillStyle = fg.silted ? "#5e3c1e" : "#153b54";
    ctx.strokeStyle = fg.silted ? "#ffae00" : "#2f749e";
    ctx.lineWidth = 2.5;
    ctx.fillRect(-18, -18, 36, 36);
    ctx.strokeRect(-18, -18, 36, 36);

    if (fg.silted) {
      // Silt hazard stripes
      ctx.fillStyle = "#ffae00";
      ctx.font = "bold 10px Consolas";
      ctx.textAlign = "center";
      ctx.fillText("SILT", 0, -24);

      // Silt progress bar
      ctx.fillStyle = "#221409";
      ctx.fillRect(-16, 22, 32, 5);
      ctx.fillStyle = "#ffae00";
      ctx.fillRect(-16, 22, (fg.siltLevel / 100) * 32, 5);
    } else {
      ctx.fillStyle = "#5aa4cf";
      ctx.font = "10px Consolas";
      ctx.textAlign = "center";
      ctx.fillText("LOCK OK", 0, -23);
    }
    ctx.restore();
  });

  // 4. Draw Autoclave Sterilization Chambers
  state.chambers.forEach((ch) => {
    const inSafe = ch.psi >= ch.safeMin && ch.psi <= ch.safeMax;
    const overSafe = ch.psi > ch.safeMax;
    const ringColor = overSafe ? "#ff3355" : inSafe ? "#18e07c" : "#00f0ff";

    ctx.save();
    ctx.translate(ch.x, ch.y);

    // Outer chamber glow
    ctx.shadowColor = ringColor;
    ctx.shadowBlur = inSafe || overSafe ? 16 : 6;
    ctx.fillStyle = "#0b2234";
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Sterilization Tray Progress Arc
    if (ch.trayProgress > 0) {
      ctx.strokeStyle = "#18e07c";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, 51, -Math.PI / 2, -Math.PI / 2 + (ch.trayProgress / 100) * Math.PI * 2);
      ctx.stroke();
    }

    // Chamber ID & Live PSI Readout
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px Consolas";
    ctx.textAlign = "center";
    ctx.fillText(ch.id, 0, -14);

    ctx.fillStyle = ringColor;
    ctx.font = "bold 15px Consolas";
    ctx.fillText(`${Math.round(ch.psi)} PSI`, 0, 5);

    ctx.fillStyle = "#8cb3cc";
    ctx.font = "10px Consolas";
    ctx.fillText(`SAFE: ${ch.safeMin}-${ch.safeMax}`, 0, 21);

    // Pressure Bar Gauge underneath
    const barW = 76;
    ctx.fillStyle = "#040d14";
    ctx.fillRect(-barW / 2, 58, barW, 8);

    // Safe green band highlight
    const safeStart = ((ch.safeMin - 10) / 110) * barW;
    const safeWidth = ((ch.safeMax - ch.safeMin) / 110) * barW;
    ctx.fillStyle = "rgba(24, 224, 124, 0.35)";
    ctx.fillRect(-barW / 2 + safeStart, 58, safeWidth, 8);

    // Needle marker
    const needleX = -barW / 2 + ((ch.psi - 10) / 110) * barW;
    ctx.fillStyle = ringColor;
    ctx.fillRect(needleX - 2, 56, 4, 12);

    ctx.restore();
  });

  // 5. Draw Brass Steam Valves
  state.valves.forEach((v) => {
    const stateLabels = ["VENT", "OPEN", "BOOST"];
    const stateColors = ["#00f0ff", "#18e07c", "#ffae00"];
    const col = stateColors[v.state];

    ctx.save();
    ctx.translate(v.x, v.y);

    // Pulse ring on click/toggle
    if (v.pulse > 0) {
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 24 + (1 - v.pulse) * 18, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Brass valve wheel
    ctx.fillStyle = "#2b2110";
    ctx.strokeStyle = "#d49b38";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Spokes rotated by valve state
    ctx.rotate((v.state * Math.PI) / 3);
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-15, 0);
    ctx.lineTo(15, 0);
    ctx.moveTo(0, -15);
    ctx.lineTo(0, 15);
    ctx.stroke();

    ctx.rotate(-(v.state * Math.PI) / 3);
    ctx.fillStyle = col;
    ctx.font = "bold 11px Consolas";
    ctx.textAlign = "center";
    ctx.fillText(`${v.id}: ${stateLabels[v.state]}`, 0, -28);

    ctx.restore();
  });

  // 6. Draw Operator Hydro-Rig Craft
  const p = state.player;
  ctx.save();
  ctx.translate(p.x, p.y);

  // Interaction range indicator ring
  ctx.strokeStyle = "rgba(0, 240, 255, 0.16)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 62, 0, Math.PI * 2);
  ctx.stroke();

  // Rig hull
  ctx.fillStyle = "#00f0ff";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#04111a";
  ctx.font = "bold 10px Consolas";
  ctx.textAlign = "center";
  ctx.fillText("RIG", 0, 3);
  ctx.restore();

  // 7. Draw Steam Particles & Floating Telemetry Text
  state.particles.forEach((pt) => {
    ctx.globalAlpha = Math.max(0, pt.life);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  state.floatingTexts.forEach((ft) => {
    ctx.globalAlpha = Math.min(1, ft.life);
    ctx.fillStyle = ft.color;
    ctx.font = "bold 13px Consolas";
    ctx.textAlign = "center";
    ctx.fillText(ft.text, ft.x, ft.y);
  });
  ctx.globalAlpha = 1;
}

// Main Animation Loop
let lastTime = performance.now();
function gameLoop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  update(dt);
  render();
  requestAnimationFrame(gameLoop);
}

// Populate Phase Directory Grid
function renderDirectory() {
  const grid = document.getElementById("phase-grid");
  grid.innerHTML = "";
  PHASES.forEach((p, idx) => {
    const locked = p.id > state.unlockedPhase;
    const card = document.createElement("div");
    card.className = `phase-card ${locked ? "locked" : ""}`;
    card.innerHTML = `
      <div>
        <div class="p-title">PHASE ${String(p.id).padStart(2, "0")} — ${p.name}</div>
        <div class="p-meta">Chambers: ${p.chambers.length} | Target Trays: ${p.targetTrays} | Shift: ${p.duration}s</div>
      </div>
      <span class="p-status ${locked ? "red" : "cyan"}">${locked ? "LOCKED" : "DEPLOY"}</span>
    `;
    if (!locked) {
      card.addEventListener("click", () => startPhase(idx));
    }
    grid.appendChild(card);
  });
}

// Event Listeners
document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const idVal = document.getElementById("operator-id").value.trim().toUpperCase();
  state.operator = idVal || "HYDRO-01";
  state.rig = document.getElementById("rig-select").value;
  state.score = 0;
  startPhase(0);
});

document.getElementById("btn-open-directory").addEventListener("click", () => {
  const idVal = document.getElementById("operator-id").value.trim().toUpperCase();
  if (idVal) state.operator = idVal;
  state.rig = document.getElementById("rig-select").value;
  renderDirectory();
  loginScreen.classList.add("hidden");
  directoryScreen.classList.remove("hidden");
});

document.getElementById("btn-close-directory").addEventListener("click", () => {
  directoryScreen.classList.add("hidden");
  if (!state.running) loginScreen.classList.remove("hidden");
});

document.getElementById("btn-phase-map").addEventListener("click", () => {
  state.running = false;
  renderDirectory();
  directoryScreen.classList.remove("hidden");
});

document.getElementById("btn-sound").addEventListener("click", (e) => {
  sfx.enabled = !sfx.enabled;
  e.target.textContent = `SFX: ${sfx.enabled ? "ON" : "OFF"}`;
});

document.getElementById("btn-logout").addEventListener("click", () => {
  state.running = false;
  hudBar.classList.add("hidden");
  footerBar.classList.add("hidden");
  resultScreen.classList.add("hidden");
  directoryScreen.classList.add("hidden");
  loadProgress();
  loginScreen.classList.remove("hidden");
});

document.getElementById("btn-next-phase").addEventListener("click", () => {
  const nextIdx = state.currentPhaseIndex + 1 >= PHASES.length ? 0 : state.currentPhaseIndex + 1;
  startPhase(nextIdx);
});

document.getElementById("btn-retry-phase").addEventListener("click", () => {
  startPhase(state.currentPhaseIndex);
});

window.addEventListener("keydown", (e) => {
  state.keys[e.code] = true;
  if ((e.code === "Space" || e.code === "KeyE") && state.running) {
    e.preventDefault();
    interactNearest(state.player.x, state.player.y, 72);
  }
});

window.addEventListener("keyup", (e) => {
  state.keys[e.code] = false;
});

// Direct mouse/touch clicking on Canvas valves or floodgates
canvas.addEventListener("pointerdown", (e) => {
  if (!state.running) return;
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const clickX = (e.clientX - rect.left) * scaleX;
  const clickY = (e.clientY - rect.top) * scaleY;

  // Allow direct clicking on any valve or floodgate
  const clickedObject = interactNearest(clickX, clickY, 44);
  if (!clickedObject) {
    // Move rig toward clicked coordinates if empty water was clicked
    state.player.x = Math.max(50, Math.min(canvas.width - 50, clickX));
    state.player.y = Math.max(50, Math.min(canvas.height - 50, clickY));
  }
});

// Boot
loadProgress();
requestAnimationFrame(gameLoop);