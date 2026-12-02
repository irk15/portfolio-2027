// Optional jazz, played live in the browser (no audio files): brushes and ride,
// walking bass, electric piano and a sparse vibraphone. Silent until asked.
const TEMPO = 92, BEAT = 60 / TEMPO;
const QUALITY = {m: [0, 3, 7, 10], d: [0, 4, 7, 10], M: [0, 4, 7, 11]};
// [bass root, quality, rootless piano voicing]
const C = {
  Gm9: [43, 'm', [58, 62, 65, 69]], C13: [36, 'd', [58, 64, 69, 74]], Fmaj9: [41, 'M', [57, 60, 64, 67]], D7b9: [38, 'd', [60, 63, 66, 69]],
  Cm9: [36, 'm', [63, 67, 70, 74]], F13: [41, 'd', [63, 69, 74]], Bbmaj9: [34, 'M', [62, 65, 69, 72]], Bbm6: [34, 'm', [61, 65, 67, 72]],
  Am7: [45, 'm', [60, 64, 67, 71]], D7: [38, 'd', [60, 66, 71]]
};
const FORM = 'Gm9 C13 Fmaj9 D7b9 Gm9 C13 Fmaj9 D7b9 Cm9 F13 Bbmaj9 Bbm6 Am7 D7 Gm9 C13'.split(' ').map(n => C[n]);
const hz = m => 440 * 2 ** ((m - 69) / 12);
const pick = a => a[Math.floor(Math.random() * a.length)];

export function createBand(ctx) {
  const master = ctx.createGain(), squash = ctx.createDynamicsCompressor(), warm = ctx.createBiquadFilter();
  master.gain.value = 0;
  warm.type = 'lowpass'; warm.frequency.value = 9000;
  squash.threshold.value = -18; squash.ratio.value = 3;
  warm.connect(squash).connect(master).connect(ctx.destination);

  const room = ctx.createConvolver(), send = ctx.createGain();
  const ir = ctx.createBuffer(2, ctx.sampleRate * 2.2, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; }
  room.buffer = ir; send.gain.value = .22;
  send.connect(room).connect(warm);

  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  noise.getChannelData(0).forEach((_, i, d) => d[i] = Math.random() * 2 - 1);

  function out(pan, wet) {
    const g = ctx.createGain();
    let tail = g;
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); tail = p; }
    tail.connect(warm);
    if (wet) { const w = ctx.createGain(); w.gain.value = wet; tail.connect(w).connect(send); }
    return g;
  }
  const buses = {keys: out(-.22, 1), bass: out(0, .15), drums: out(.18, .5), vibes: out(.3, 1.3)};

  function env(bus, t, peak, attack, decay) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(.0001, t + attack + decay);
    g.connect(buses[bus]);
    return g;
  }
  function osc(type, freq, to, t, len) {
    const o = ctx.createOscillator();
    o.type = type; o.frequency.value = freq; o.connect(to); o.start(t); o.stop(t + len);
    return o;
  }
  function hiss(t, kind, freq, q, peak, attack, decay) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = noise; f.type = kind; f.frequency.value = freq; f.Q.value = q;
    s.connect(f).connect(env('drums', t, peak, attack, decay));
    s.start(t, Math.random()); s.stop(t + attack + decay + .05);
  }

  // electric piano: a sine bent by another sine, brighter at the strike
  function keys(t, note, len, vel) {
    const f = hz(note), body = env('keys', t, vel, .008, len);
    const car = osc('sine', f, body, t, len + .1), mod = ctx.createOscillator(), depth = ctx.createGain();
    mod.frequency.value = f; depth.gain.setValueAtTime(f * 1.3, t); depth.gain.exponentialRampToValueAtTime(f * .12, t + .5);
    mod.connect(depth).connect(car.frequency); mod.start(t); mod.stop(t + len + .1);
    osc('sine', f * 7.02, env('keys', t, vel * .09, .002, .12), t, .2);
  }
  function bass(t, note, vel) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(220, t + .35);
    f.connect(env('bass', t, vel, .012, BEAT * 1.15));
    osc('triangle', hz(note), f, t, BEAT * 1.4);
    osc('sine', hz(note), env('bass', t, vel * .7, .02, BEAT), t, BEAT * 1.3);
  }
  function vibes(t, note, vel) {
    const f = hz(note), g = env('vibes', t, vel, .006, 1.5), trem = ctx.createGain(), lfo = ctx.createOscillator(), amount = ctx.createGain();
    trem.connect(g); lfo.frequency.value = 5.2; amount.gain.value = .3; lfo.connect(amount).connect(trem.gain); lfo.start(t); lfo.stop(t + 1.6);
    osc('sine', f, trem, t, 1.6);
    osc('sine', f * 4, env('vibes', t, vel * .12, .003, .35), t, .45);
  }
  function ride(t, vel) {
    hiss(t, 'highpass', 7200, .7, vel, .002, .32);
    for (const f of [3140, 4730]) osc('sine', f, env('drums', t, vel * .055, .002, .22), t, .3);
  }

  let next = 0, beat = 0, phrase = false;
  function playBeat(t) {
    const bar = Math.floor(beat / 4), b = beat % 4, chord = FORM[bar % FORM.length], after = FORM[(bar + 1) % FORM.length];
    const [root, q, voicing] = chord, tones = QUALITY[q], swung = t + BEAT * .66, human = () => Math.random() * .012;

    ride(t + human(), b % 2 ? .075 : .06);
    if (b % 2) { ride(swung, .042); hiss(t, 'highpass', 9500, .7, .09, .001, .05); hiss(t, 'bandpass', 2400, .6, .075, .05, .22); }
    else hiss(t, 'bandpass', 1500, .5, .03, .18, .3);
    osc('sine', 52, env('drums', t, .09, .004, .12), t, .2);

    const walk = [root, root + pick([tones[1], 2, tones[2]]), root + pick([tones[2], tones[1], 12]), after[0] + pick([1, -1])];
    bass(t + human(), walk[b], b ? .2 : .25);

    const chordHit = (at, len, vel) => voicing.forEach((n, i) => keys(at + i * .012 + human(), n, len, vel));
    if (bar % 2 === 0) { if (b === 0) chordHit(t, 1.4, .06); if (b === 1) chordHit(swung, .9, .045); }
    else { if (b === 1) chordHit(t, .5, .04); if (b === 2) chordHit(swung, 1.3, .055); }

    if (b === 0) phrase = bar % 4 >= 2 && Math.random() < .75;
    if (phrase) {
      const scale = [...voicing, ...voicing.map(n => n + 2)].map(n => n + 12).filter(n => n < 88);
      if (Math.random() < .55) vibes(t + human(), pick(scale), .06);
      if (Math.random() < .4) vibes(swung, pick(scale), .045);
    }
    beat++;
  }
  return {
    master,
    reset(at) { next = at; },
    schedule(until) { while (next < until) { playBeat(next); next += BEAT; } }
  };
}

const buttons = [...document.querySelectorAll('.music')];
const AC = window.AudioContext || window.webkitAudioContext;
if (!AC) buttons.forEach(b => b.hidden = true);
let ctx = null, band = null, timer = null, on = false, rest = null;

function paint() {
  buttons.forEach(b => {
    b.setAttribute('aria-pressed', on);
    b.setAttribute('aria-label', on ? 'Turn jazz off' : 'Turn jazz on');
    b.title = on ? 'Jazz off' : 'Jazz on';
    const s = b.querySelector('span'); if (s) s.textContent = on ? 'Jazz on' : 'Jazz';
  });
}
const tick = () => band.schedule(ctx.currentTime + .3);
function fade(to, seconds) {
  const g = band.master.gain;
  g.cancelScheduledValues(ctx.currentTime);
  g.setValueAtTime(g.value, ctx.currentTime);
  g.linearRampToValueAtTime(to, ctx.currentTime + seconds);
}
function toggle() {
  on = !on;
  clearTimeout(rest);
  if (on) {
    if (!ctx) { ctx = new AC(); band = createBand(ctx); }
    ctx.resume();
    if (!timer) { band.reset(ctx.currentTime + .08); tick(); timer = setInterval(tick, 60); }
    fade(1.5, 1.2);
  } else {
    fade(0, .5);
    rest = setTimeout(() => { clearInterval(timer); timer = null; ctx.suspend(); }, 600);
  }
  paint();
}
buttons.forEach(b => b.addEventListener('click', toggle));
// stay quiet in a background tab, pick up again on return
document.addEventListener('visibilitychange', () => { if (on) document.hidden ? ctx.suspend() : ctx.resume(); });
paint();
