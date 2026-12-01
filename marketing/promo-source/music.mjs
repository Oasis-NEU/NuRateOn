// Original score for the NURateOn promo, synthesised from scratch (no samples,
// no licensed audio). node music.mjs -> music.wav (44.1 kHz stereo, 68 s).
// 128.57 BPM so one bar is 5.6/3 s: the hook (5.6 s), the drop on the
// confetti (bar 31 = 57.9 s) and the outro (bar 33 = 61.6 s) land on downbeats.
import { writeFileSync } from 'node:fs';

const SR = 44100, DUR = 68, N = SR * DUR;
const BAR = 5.6 / 3, BEAT = BAR / 4;
const mk = () => [new Float32Array(N), new Float32Array(N)];
const drums = mk(), music = mk(), send = mk(), sfx = mk();
const mtof = m => 440 * 2 ** ((m - 69) / 12);
let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const add = (bus, i, l, r) => { if (i >= 0 && i < N) { bus[0][i] += l; bus[1][i] += r; } };
const panG = p => [Math.cos((p + 1) * Math.PI / 4), Math.sin((p + 1) * Math.PI / 4)];
const kicks = [];
// State-variable filter (Chamberlin); returns {lp, bp, hp} per sample.
function svf(q = 0.7) {
  let lo = 0, bp = 0;
  return (x, fc) => { const f = 2 * Math.sin(Math.PI * Math.min(fc, SR / 6) / SR); const hi = x - lo - q * bp; bp += f * hi; lo += f * bp; return { lp: lo, bp, hp: hi }; };
}

// ---------- drums ----------
function kick(t0, g = 1) {
  kicks.push(t0);
  const s = Math.round(t0 * SR); let ph = 0;
  for (let k = 0; k < 0.42 * SR; k++) {
    const t = k / SR; const f = 46 + 130 * Math.exp(-t * 30); ph += 2 * Math.PI * f / SR;
    const a = Math.exp(-t * 6.5) * Math.min(1, t / 0.0015);
    const click = t < 0.003 ? rnd() * 0.25 * (1 - t / 0.003) : 0;
    const v = (Math.tanh(Math.sin(ph) * 1.6) * a + click) * g * 0.8;
    add(drums, s + k, v, v);
  }
}
function clap(t0, g = 1) {
  const s = Math.round(t0 * SR); const fl = svf(0.9), fr = svf(0.9);
  for (let k = 0; k < 0.4 * SR; k++) {
    const t = k / SR; let env = 0;
    for (const o of [0, 0.01, 0.021]) if (t >= o) env = Math.max(env, Math.exp(-(t - o) * 110));
    if (t >= 0.03) env = Math.max(env, 0.55 * Math.exp(-(t - 0.03) * 13));
    const l = fl(rnd(), 1500).bp * env * g * 1.1, r = fr(rnd(), 1300).bp * env * g * 1.1;
    add(drums, s + k, l, r); add(send, s + k, l * 0.5, r * 0.5);
  }
}
function snare(t0, g = 1) {
  const s = Math.round(t0 * SR); const f = svf(1);
  for (let k = 0; k < 0.16 * SR; k++) {
    const t = k / SR; const n = f(rnd(), 3200).bp * Math.exp(-t * 26);
    const v = (n * 0.9 + Math.sin(2 * Math.PI * 200 * t) * Math.exp(-t * 40) * 0.5) * g;
    add(drums, s + k, v, v); add(send, s + k, v * 0.3, v * 0.3);
  }
}
function hat(t0, g = 1, open = false, pan = 0.25) {
  const s = Math.round(t0 * SR); const f = svf(0.6); const [pl, pr] = panG(pan); const d = open ? 11 : 60;
  for (let k = 0; k < (open ? 0.35 : 0.07) * SR; k++) {
    const t = k / SR; const v = f(rnd(), 9000).hp * Math.exp(-t * d) * g * 0.32;
    add(drums, s + k, v * pl, v * pr);
  }
}
function crash(t0, g = 1) {
  const s = Math.round(t0 * SR); const fl = svf(0.5), fr = svf(0.5);
  for (let k = 0; k < 2.6 * SR; k++) {
    const t = k / SR; const e = Math.exp(-t * 1.6) * Math.min(1, t / 0.002) * g * 0.22;
    const l = fl(rnd(), 6500).hp * e, r = fr(rnd(), 6000).hp * e;
    add(drums, s + k, l, r); add(send, s + k, l * 0.4, r * 0.4);
  }
}
function riser(t0, d, g = 1) {
  const s = Math.round(t0 * SR); const fl = svf(0.35), fr = svf(0.35);
  for (let k = 0; k < d * SR; k++) {
    const p = k / (d * SR); const fc = 300 * (20 ** p); const e = p * p * g * 0.35;
    const l = fl(rnd(), fc).bp * e, r = fr(rnd(), fc * 1.07).bp * e;
    add(drums, s + k, l, r); add(send, s + k, l * 0.6, r * 0.6);
  }
}

// ---------- tonal ----------
function bass(t0, m, len, g = 1) {
  const s = Math.round(t0 * SR); const f = mtof(m); let ph = 0; const fl = svf(0.5);
  for (let k = 0; k < (len + 0.04) * SR; k++) {
    const t = k / SR; ph += f / SR; ph -= Math.floor(ph);
    const a = Math.min(1, t / 0.004) * (t > len ? Math.max(0, 1 - (t - len) / 0.04) : 1) * (0.75 + 0.25 * Math.exp(-t * 8));
    const saw = 2 * ph - 1; const lp = fl(saw, 380 + 900 * Math.exp(-t * 14)).lp;
    const v = (lp * 0.55 + Math.sin(2 * Math.PI * ph) * 0.65) * a * g * 0.5;
    add(music, s + k, v, v);
  }
}
function pad(t0, notes, len, g, cutAt) {
  const s = Math.round(t0 * SR); const rel = 0.7;
  for (const m of notes) {
    const vs = [[-0.12, -0.8], [0, 0], [0.12, 0.8]].map(([det, pan]) => ({ f: mtof(m + det), ph: Math.random(), pg: panG(pan) }));
    const fl = svf(0.8), fr = svf(0.8);
    for (let k = 0; k < (len + rel) * SR; k++) {
      const t = k / SR; let l = 0, r = 0;
      for (const v of vs) { v.ph += v.f / SR; v.ph -= Math.floor(v.ph); const x = 2 * v.ph - 1; l += x * v.pg[0]; r += x * v.pg[1]; }
      const a = Math.min(1, t / 0.18) * (t > len ? Math.max(0, 1 - (t - len) / rel) : 1) * g * 0.05;
      const fc = cutAt(t0 + t);
      const ol = fl(l, fc).lp * a, or = fr(r, fc).lp * a;
      add(music, s + k, ol, or); add(send, s + k, ol * 0.6, or * 0.6);
    }
  }
}
function mallet(t0, m, g = 1, pan = 0, bus = music) {
  const s = Math.round(t0 * SR); const f = mtof(m); const [pl, pr] = panG(pan);
  for (let k = 0; k < 1.1 * SR; k++) {
    const t = k / SR; const w = 2 * Math.PI * f * t;
    const v = (Math.sin(w) * Math.exp(-t * 5) + 0.3 * Math.sin(w * 3.99) * Math.exp(-t * 22) + 0.12 * Math.sin(w * 2) * Math.exp(-t * 10))
      * Math.min(1, t / 0.0015) * g * 0.2;
    add(bus, s + k, v * pl, v * pr); add(send, s + k, v * 0.5 * pl, v * 0.5 * pr);
  }
}
function lead(t0, m, len, g = 1, bus = music) {
  const s = Math.round(t0 * SR); const f = mtof(m); let pc = 0, pm = 0; const rel = 0.18;
  for (let k = 0; k < (len + rel) * SR; k++) {
    const t = k / SR; const vib = 1 + 0.004 * Math.sin(2 * Math.PI * 5.5 * t) * Math.min(1, t / 0.3);
    pm += 2 * Math.PI * f * 2 * vib / SR; pc += 2 * Math.PI * f * vib / SR;
    const idx = 0.25 + 1.4 * Math.exp(-t * 7);
    const a = Math.min(1, t / 0.006) * (0.65 + 0.35 * Math.exp(-t * 4)) * (t > len ? Math.max(0, 1 - (t - len) / rel) : 1) * g * 0.16;
    const v = Math.sin(pc + idx * Math.sin(pm)) * a;
    add(bus, s + k, v * 0.85, v); add(send, s + k, v * 0.55, v * 0.55);
  }
}
function pop(t0, f0 = 500, g = 1) {
  const s = Math.round(t0 * SR); let ph = 0;
  for (let k = 0; k < 0.09 * SR; k++) {
    const t = k / SR; const f = f0 * (1 + 1.2 * (1 - Math.exp(-t * 60))); ph += 2 * Math.PI * f / SR;
    const v = Math.sin(ph) * Math.exp(-t * 45) * Math.min(1, t / 0.001) * g * 0.28;
    add(sfx, s + k, v, v); add(send, s + k, v * 0.3, v * 0.3);
  }
}

// ---------- arrangement ----------
// I–V–vi–IV in C, counted so the hook (bar 3) lands on C.
const PROG = [[36, [60, 64, 67, 72]], [43, [59, 62, 67, 71]], [45, [57, 60, 64, 69]], [41, [57, 60, 65, 69]]];
const chordOf = b => PROG[(((b - 3) % 4) + 4) % 4];
// The hook tune, one phrase per chord: [beat, midi, beats].
const TUNE = [
  [[0, 76, 1], [1, 79, 0.5], [1.5, 81, 0.5], [2, 79, 1], [3, 76, 1]],
  [[0, 74, 1], [1, 79, 0.5], [1.5, 79, 0.5], [2, 83, 1], [3, 81, 0.5], [3.5, 79, 0.5]],
  [[0, 76, 1.5], [1.5, 72, 0.5], [2, 76, 0.5], [2.5, 79, 0.5], [3, 81, 1]],
  [[0, 77, 1], [1, 76, 0.5], [1.5, 74, 0.5], [2, 72, 2]],
];
const ARP = [0, 2, 1, 3, 2, 1, 3, 2];
const section = b => (b < 3 ? 'intro' : b < 6 ? 'hook' : b < 11 ? 'verse' : b < 16 ? 'build' : b < 25 ? 'full'
  : b < 28 ? 'break' : b < 29 ? 'return' : b < 31 ? 'rise' : b < 33 ? 'drop' : b === 33 ? 'end' : 'tail');
const cut = t => (t < 5.6 ? 350 * (8 ** (t / 5.6)) : t < 11.2 ? 2600 : t < 20.5 ? 1700 : t < 46.67 ? 2600
  : t < 52.3 ? 3200 : t < 57.87 ? 1400 + 2400 * ((t - 52.3) / 5.57) : 3400);

for (let b = 0; b < 37; b++) {
  const t = b * BAR; const sec = section(b); const [root, chord] = chordOf(b);
  if (sec === 'tail') break;
  if (sec === 'end') {
    crash(t, 1.1); kick(t, 1);
    pad(t, [48, 60, 64, 67, 72, 76], 3.2, 1.2, () => 3000);
    bass(t, 36, 2.6, 1.1); lead(t, 84, 2.4, 1);
    [72, 76, 79, 84, 88].forEach((m, i) => mallet(62.5 + i * BEAT / 2, m, 0.7, i % 2 ? 0.4 : -0.4));
    break;
  }
  pad(t, chord, BAR, sec === 'break' ? 1.15 : sec === 'intro' ? 0.9 : 1, cut);
  // Arp: 16ths from bar 1, quieter in the verse.
  if (b >= 1) {
    const g = sec === 'intro' ? 0.25 + 0.2 * b : sec === 'verse' ? 0.45 : sec === 'break' ? 0.7 : 0.6;
    for (let i = 0; i < 16; i++) mallet(t + i * BEAT / 4, chord[ARP[i % 8]] + 12, g * (i % 4 === 0 ? 1 : 0.7), i % 2 ? 0.35 : -0.35);
  }
  const groove = ['hook', 'verse', 'build', 'full', 'return', 'rise', 'drop'].includes(sec);
  if (groove) {
    for (let q = 0; q < 4; q++) {
      kick(t + q * BEAT);
      bass(t + q * BEAT + BEAT / 2, root + (q === 3 ? 12 : 0), BEAT / 2 - 0.03, 1);
      hat(t + q * BEAT + BEAT / 2, sec === 'full' || sec === 'drop' ? 0.9 : 0.8, sec === 'full' || sec === 'drop');
    }
    if (sec !== 'verse') { clap(t + BEAT); clap(t + 3 * BEAT); }
    if (sec === 'build' || sec === 'full' || sec === 'drop') for (let i = 0; i < 16; i += 2) hat(t + i * BEAT / 4, 0.35, false, -0.3);
  }
  if (sec === 'break') {
    bass(t, root, BAR - 0.1, 0.7);
    for (let q = 0; q < 4; q++) hat(t + q * BEAT + BEAT / 2, 0.45);
    if (b === 27) for (let i = 0; i < 8; i++) snare(t + 2 * BEAT + i * BEAT / 4, 0.15 + i * 0.06);
  }
  if (sec === 'rise') {
    const n = b === 29 ? 8 : 16;
    for (let i = 0; i < n; i++) snare(t + i * BAR / n, (b === 29 ? 0.25 : 0.4) + 0.4 * i / n);
  }
  if (sec === 'full' && b >= 17) TUNE[(b - 3) % 4].forEach(([o, m, l]) => lead(t + o * BEAT, m, l * BEAT - 0.04));
  if (sec === 'drop') TUNE[(b - 3) % 4].forEach(([o, m, l]) => lead(t + o * BEAT, m + 12, l * BEAT - 0.04, 0.9));
  if (b === 3 || b === 17 || b === 31) crash(t, 1);
}
riser(2 * BAR, BAR, 0.9); riser(29 * BAR, 2 * BAR, 1.2); riser(15 * BAR + BAR / 2, BAR / 2, 0.6);

// ---------- sound effects on the picture ----------
[2.1, 2.35, 2.6].forEach((t, i) => pop(t, 420 + i * 120, 1));       // food lobes pop
[7.0, 7.25].forEach((t, i) => pop(t, 500 + i * 90, 0.8));
[6.15, 8.4, 9.6].forEach((t, i) => mallet(t, [79, 84, 88][i], 0.9, 0, sfx)); // hall names change
[0, 1, 2, 3].forEach(i => pop(29.8 + i * 0.75, 380 + i * 60, 0.9));    // posts slide in
mallet(34.2, 84, 0.9, 0, sfx); mallet(34.28, 91, 0.9, 0, sfx);          // the upvote
pop(41.2, 450, 1); mallet(42.6, 88, 1, 0, sfx); mallet(42.68, 96, 0.6, 0, sfx); // score ring
[72, 74, 76, 79, 81, 84, 86].forEach((m, i) => mallet(55.6 + i * 0.32, m, 0.9, 0, sfx)); // tracker days
[84, 88, 91, 96].forEach((m, i) => mallet(58.1 + i * 0.06, m, 0.6, i % 2 ? 0.5 : -0.5, sfx)); // confetti sparkle
pop(63.5, 520, 0.8);

// ---------- sidechain, reverb, master ----------
kicks.sort((a, b) => a - b);
let ki = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR; while (ki + 1 < kicks.length && kicks[ki + 1] <= t) ki++;
  const tk = kicks[ki]; const d = tk !== undefined && tk <= t ? 1 - 0.55 * Math.exp(-(t - tk) / 0.11) : 1;
  music[0][i] *= d; music[1][i] *= d;
}
function freeverb(x, spread) {
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map(n => ({ b: new Float32Array(n + spread), i: 0, s: 0 }));
  const aps = [556, 441, 341, 225].map(n => ({ b: new Float32Array(n + spread), i: 0 }));
  const out = new Float32Array(N); const fb = 0.86, damp = 0.25;
  for (let n = 0; n < N; n++) {
    const inp = x[n] * 0.015; let o = 0;
    for (const c of combs) { const y = c.b[c.i]; c.s = y * (1 - damp) + c.s * damp; c.b[c.i] = inp + c.s * fb; c.i = (c.i + 1) % c.b.length; o += y; }
    for (const a of aps) { const bo = a.b[a.i]; const y = -o + bo; a.b[a.i] = o + bo * 0.5; a.i = (a.i + 1) % a.b.length; o = y; }
    out[n] = o;
  }
  return out;
}
const wet = [freeverb(send[0], 0), freeverb(send[1], 23)];
const rms = a => Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length);
const wetGain = 0.32 * rms(music[0]) / (rms(wet[0]) || 1);
console.log('rms drums', rms(drums[0]).toFixed(3), 'music', rms(music[0]).toFixed(3), 'sfx', rms(sfx[0]).toFixed(4), 'wetGain', wetGain.toFixed(2));

const mix = [new Float32Array(N), new Float32Array(N)];
for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) {
  const t = i / SR;
  let v = drums[c][i] * 0.62 + music[c][i] * 1.05 + sfx[c][i] * 1.1 + wet[c][i] * wetGain;
  v = Math.tanh(v * 0.95);
  const fade = Math.min(1, t / 0.01) * (t > 66.3 ? Math.max(0, 1 - (t - 66.3) / 1.7) : 1);
  mix[c][i] = v * fade;
}
let peak = 0; for (const ch of mix) for (const v of ch) peak = Math.max(peak, Math.abs(v));
const norm = 0.89 / peak;
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) for (let c = 0; c < 2; c++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mix[c][i] * norm)) * 32767), 44 + i * 4 + c * 2);
writeFileSync('music.wav', buf);
console.log('peak', peak.toFixed(3), 'wrote music.wav');
