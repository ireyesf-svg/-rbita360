// Sintetizador de audio ambiental con Web Audio API
class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.gainNode = null;
    this.filterNode = null;
    this.lfo = null;
    this.lfoGain = null;
    this.noiseSource = null;
    this.isPlaying = false;
    this.isMuted = true;
    this.volume = 0.35;
    this.currentEnv = "montaña";
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    // Generar buffer de ruido blanco de 4 segundos
    const bufferSize = this.ctx.sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    this.noiseSource = this.ctx.createBufferSource();
    this.noiseSource.buffer = buffer;
    this.noiseSource.loop = true;

    this.filterNode = this.ctx.createBiquadFilter();
    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.value = 0;

    // LFO para modular suavemente olas o viento
    this.lfo = this.ctx.createOscillator();
    this.lfoGain = this.ctx.createGain();
    this.lfo.connect(this.lfoGain);
    this.lfoGain.connect(this.filterNode.frequency);

    this.noiseSource.connect(this.filterNode);
    this.filterNode.connect(this.gainNode);
    this.gainNode.connect(this.ctx.destination);

    this.noiseSource.start();
    this.lfo.start();
    this.isPlaying = true;
    this.setEnvironment(this.currentEnv);
  }

  setEnvironment(envType) {
    this.currentEnv = (envType || "montaña").toLowerCase();
    if (!this.ctx || !this.filterNode) return;

    const now = this.ctx.currentTime;
    if (this.currentEnv.includes("playa")) {
      // Olas del mar: filtro paso bajo lento con vaivén
      this.filterNode.type = "lowpass";
      this.filterNode.frequency.setTargetAtTime(380, now, 0.5);
      this.filterNode.Q.setTargetAtTime(1.2, now, 0.5);
      this.lfo.frequency.setTargetAtTime(0.14, now, 0.5);
      this.lfoGain.gain.setTargetAtTime(220, now, 0.5);
    } else if (this.currentEnv.includes("ciudad")) {
      // Murmullo urbano suave
      this.filterNode.type = "lowpass";
      this.filterNode.frequency.setTargetAtTime(260, now, 0.5);
      this.filterNode.Q.setTargetAtTime(0.8, now, 0.5);
      this.lfo.frequency.setTargetAtTime(0.08, now, 0.5);
      this.lfoGain.gain.setTargetAtTime(60, now, 0.5);
    } else if (this.currentEnv.includes("museo")) {
      // Eco interior sutil / sala silenciosa
      this.filterNode.type = "bandpass";
      this.filterNode.frequency.setTargetAtTime(190, now, 0.5);
      this.filterNode.Q.setTargetAtTime(2.0, now, 0.5);
      this.lfo.frequency.setTargetAtTime(0.05, now, 0.5);
      this.lfoGain.gain.setTargetAtTime(25, now, 0.5);
    } else {
      // Montaña / bosque: brisa de viento
      this.filterNode.type = "bandpass";
      this.filterNode.frequency.setTargetAtTime(520, now, 0.5);
      this.filterNode.Q.setTargetAtTime(1.4, now, 0.5);
      this.lfo.frequency.setTargetAtTime(0.18, now, 0.5);
      this.lfoGain.gain.setTargetAtTime(180, now, 0.5);
    }
  }

  toggleMute() {
    this.init();
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    this.isMuted = !this.isMuted;
    const now = this.ctx.currentTime;
    this.gainNode.gain.setTargetAtTime(this.isMuted ? 0 : this.volume, now, 0.25);
    return !this.isMuted;
  }

  setVolume(val) {
    this.volume = parseFloat(val);
    if (!this.ctx || this.isMuted) return;
    this.gainNode.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.1);
  }
}

window.ambientAudio = new AmbientAudioEngine();
