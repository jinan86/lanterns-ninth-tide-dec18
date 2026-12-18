// Synthesised table sounds — no audio files, just WebAudio oscillators.
// A soft paper snap for a card, a bell for Ember, a wash for Tide,
// a chime for Star, a thock for Thorn, and a little two-note tide bell
// when a duelist's light goes out.

let context = null;
let muted = false;

function ensureContext() {
  if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
  if (context.state === "suspended") context.resume();
  return context;
}

function tone(freq, seconds, type, gain, slideTo) {
  if (muted) return;
  const ctx = ensureContext();
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + seconds);
  amp.gain.setValueAtTime(gain, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
  osc.connect(amp).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + seconds);
}

/** The sound a suit makes when it lands on the table. */
export function playSuitSound(suit, resonates) {
  if (suit === "ember") tone(660, 0.5, "sine", 0.16, 440);
  if (suit === "tide") tone(220, 0.55, "sine", 0.14, 330);
  if (suit === "star") { tone(880, 0.4, "triangle", 0.13); tone(1318, 0.5, "triangle", 0.08); }
  if (suit === "thorn") tone(180, 0.22, "square", 0.07, 90);
  if (resonates) setTimeout(() => tone(990, 0.45, "sine", 0.12), 90);
}

export function playDealSound() { tone(520, 0.09, "triangle", 0.06, 380); }
export function playEndSound(won) {
  const notes = won ? [523, 659, 784, 1046] : [392, 330, 262, 196];
  notes.forEach((freq, i) => setTimeout(() => tone(freq, 0.6, "sine", 0.15), i * 170));
}
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
