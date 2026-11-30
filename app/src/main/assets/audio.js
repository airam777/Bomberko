(() => {
  let ctx = null;
  let musicOn = false;
  let step = 0;
  let timer = null;
  let master = null;

  const melody = [659, 784, 988, 784, 587, 659, 784, 523, 659, 784, 880, 784, 587, 523, 494, 523];
  const bass = [131, 131, 165, 165, 147, 147, 196, 196];

  function audioContext() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return null;
    if (!ctx) {
      ctx = new Audio();
      master = ctx.createGain();
      master.gain.value = 0.22;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, duration, type, volume, when = 0) {
    if (!audioContext()) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + when);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), ctx.currentTime + when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + duration + 0.025);
  }

  function musicTick() {
    if (!musicOn || !ctx) return;
    const i = step % melody.length;
    tone(melody[i], 0.19, 'square', 0.045);
    if (step % 2 === 0) tone(bass[Math.floor(step / 2) % bass.length], 0.28, 'triangle', 0.055);
    if (step % 4 === 2) tone(988, 0.045, 'square', 0.018, 0.09);
    step++;
    timer = setTimeout(musicTick, 190);
  }

  function setMusic(enabled) {
    musicOn = enabled;
    if (timer) clearTimeout(timer);
    timer = null;
    if (musicOn) {
      audioContext();
      step = 0;
      musicTick();
    }
    const button = document.getElementById('musicToggle');
    if (button) {
      button.textContent = musicOn ? '♫ HUDBA: ZAP' : '♫ HUDBA: VYP';
      button.setAttribute('aria-pressed', String(musicOn));
      button.classList.toggle('enabled', musicOn);
    }
  }

  function bombPlaced() {
    if (!audioContext()) return;
    tone(185, 0.12, 'sawtooth', 0.12);
    tone(92, 0.18, 'triangle', 0.08, 0.035);
  }

  window.bomberAudio = {
    unlock: () => audioContext(),
    toggleMusic: () => setMusic(!musicOn),
    bombPlaced
  };

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('musicToggle');
    if (button) button.addEventListener('click', () => setMusic(!musicOn));
  });
})();