class HydraAudioEngine {
  constructor() {
    this.ctx = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.bgmVolume = 0.45;
    this.sfxVolume = 0.7;
    this.isMuted = false;
    this.bgmInterval = null;
    this.stepIndex = 0;
    this.isPlayingBgm = false;
    this.tensionMode = false; // Speeds up pulse when pressure is critical!
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      this.bgmGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.bgmGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this.updateVolumes();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  updateVolumes() {
    if (!this.ctx) return;
    this.bgmGain.gain.setValueAtTime(this.isMuted ? 0 : this.bgmVolume, this.ctx.currentTime);
    this.sfxGain.gain.setValueAtTime(this.isMuted ? 0 : this.sfxVolume, this.ctx.currentTime);
  }

  setBgmVolume(val) {
    this.bgmVolume = parseFloat(val);
    this.updateVolumes();
  }

  setSfxVolume(val) {
    this.sfxVolume = parseFloat(val);
    this.updateVolumes();
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    this.updateVolumes();
    return this.isMuted;
  }

  // THRILLING INDUSTRIAL UNDERWATER BGM SEQUENCER
  startBGM() {
    this.init();
    if (this.isPlayingBgm) return;
    this.isPlayingBgm = true;

    // Dark Minor / Phrygian industrial bass sequence (D1, D1, F1, E1, D1, Bb1, A1, G1)
    const bassNotes = [36.71, 36.71, 43.65, 41.20, 36.71, 58.27, 55.00, 49.00];
    // Tense high synth arp notes
    const arpNotes = [293.66, 349.23, 329.63, 440.00, 466.16, 440.00, 349.23, 329.63];

    const tick = () => {
      if (!this.isPlayingBgm || !this.ctx) return;
      const now = this.ctx.currentTime;
      const idx = this.stepIndex % bassNotes.length;

      // 1. Deep Sub-Bass Thrilling Pulse
      const bassOsc = this.ctx.createOscillator();
      const bassFilter = this.ctx.createBiquadFilter();
      const noteGain = this.ctx.createGain();

      bassOsc.type = "sawtooth";
      bassOsc.frequency.setValueAtTime(bassNotes[idx], now);

      bassFilter.type = "lowpass";
      bassFilter.frequency.setValueAtTime(this.tensionMode ? 320 : 180, now);
      bassFilter.frequency.exponentialRampToValueAtTime(65, now + 0.28);

      noteGain.gain.setValueAtTime(0.45, now);
      noteGain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

      bassOsc.connect(bassFilter);
      bassFilter.connect(noteGain);
      noteGain.connect(this.bgmGain);

      bassOsc.start(now);
      bassOsc.stop(now + 0.31);

      // 2. Tense Cyberpunk/Industrial Arpeggio
      if (this.stepIndex % 2 === 0 || this.tensionMode) {
        const arpOsc = this.ctx.createOscillator();
        const arpGain = this.ctx.createGain();
        arpOsc.type = "triangle";
        arpOsc.frequency.setValueAtTime(arpNotes[idx], now);

        arpGain.gain.setValueAtTime(0.14, now);
        arpGain.gain.exponentialRampToValueAtTime(0.005, now + 0.22);

        arpOsc.connect(arpGain);
        arpGain.connect(this.bgmGain);
        arpOsc.start(now);
        arpOsc.stop(now + 0.23);
      }

      // 3. Underwater Sonar Ping every 8 steps
      if (this.stepIndex % 8 === 0) {
        const pingOsc = this.ctx.createOscillator();
        const pingGain = this.ctx.createGain();
        pingOsc.type = "sine";
        pingOsc.frequency.setValueAtTime(1320, now);
        pingGain.gain.setValueAtTime(0.12, now);
        pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

        pingOsc.connect(pingGain);
        pingGain.connect(this.bgmGain);
        pingOsc.start(now);
        pingOsc.stop(now + 0.76);
      }

      this.stepIndex++;
      const tempoMs = this.tensionMode ? 210 : 280;
      this.bgmInterval = setTimeout(tick, tempoMs);
    };

    tick();
  }

  stopBGM() {
    this.isPlayingBgm = false;
    if (this.bgmInterval) clearTimeout(this.bgmInterval);
  }

  // SOUND EFFECTS
  playClick() {
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.06);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.07);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  playSteamRelease() {
    this.init();
    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.45;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1800, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);
  }

  playValveTurn() {
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.linearRampToValueAtTime(240, now + 0.14);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playAutoclaveHum() {
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.linearRampToValueAtTime(220, now + 0.4);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.42);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.42);
  }

  playSterilizeDone() {
    this.init();
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.28, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.08 + 0.25);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.26);
    });
  }

  playAlarm() {
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(780, now);
    osc.frequency.linearRampToValueAtTime(520, now + 0.22);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.24);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  playBarrierShift() {
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.12);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.13);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playGameOver() {
    this.init();
    const now = this.ctx.currentTime;
    [220, 185, 146.83, 110].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now + i * 0.18);
      gain.gain.setValueAtTime(0.35, now + i * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.18 + 0.35);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + i * 0.18);
      osc.stop(now + i * 0.18 + 0.36);
    });
  }
}

const audio = new HydraAudioEngine();