// What is heard in the room. Recordings from the game, cut out of one file, put to the left or right of
// the head, near or behind a door. Nothing is played before the visitor has asked for sound.
import table from "./sounds.json";
import { clamp } from "./eye.js";

const base = "/assets/netafuri/";
const any = (list) => list[Math.floor(Math.random() * list.length)];

export class Night {
  constructor() {
    this.on = false;
    this.heart = { level: 0, next: 0 };
  }
  // Called from the click on 「進む」: browsers allow sound only then. A context for a test can be handed in.
  async start(ctx) {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!ctx && !Context) return false;
    const c = (this.ctx = ctx || new Context({ latencyHint: "interactive" }));
    this.on = true;
    this.out = c.createGain();
    this.out.gain.value = 0.9;
    // Nothing gets louder than this, whatever comes together.
    const limit = c.createDynamicsCompressor();
    limit.threshold.value = -9;
    limit.knee.value = 5;
    limit.ratio.value = 14;
    limit.attack.value = 0.002;
    limit.release.value = 0.16;
    const last = c.createGain();
    last.gain.value = 0.82;
    this.out.connect(limit).connect(last).connect(c.destination);
    // A small room with a bed in it: short, and without any brightness.
    const n = Math.floor(c.sampleRate * 0.42), wet = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const y = wet.getChannelData(ch);
      let low = 0;
      for (let i = 0; i < n; i++) {
        low += ((Math.random() * 2 - 1) - low) * 0.32;
        y[i] = low * Math.exp((-6.2 * i) / n) * Math.min(1, i / (c.sampleRate * 0.004));
      }
    }
    this.room = c.createConvolver();
    this.room.buffer = wet;
    this.room.connect(this.out);
    if (!ctx) c.resume?.();
    this.tape = this.fetch("night.mp3");
    await this.tape;
    return true;
  }
  async fetch(name) {
    const r = await fetch(base + name);
    if (!r.ok) throw Error(name);
    const bytes = await r.arrayBuffer();
    return new Promise((yes, no) => this.ctx.decodeAudioData(bytes, yes, no));
  }
  // The whole of it goes away when the tab is hidden or the visitor turns it off.
  still(quiet) {
    if (!this.ctx) return;
    quiet ? this.ctx.suspend?.() : this.ctx.resume?.();
  }
  // One recording. in: seconds from now. level, rate, pan -1..1, far 0..1, from/length: a part of it, up/down: fades.
  async play(name, { after = 0, level = 1, rate = 1, pan = 0, far = 0, from = 0, length, up = 0.004, down = 0.03, room = 0.10, song } = {}) {
    if (!this.on) return null;
    const c = this.ctx, start = c.currentTime + after, tape = await (song ? this.tune() : this.tape), [at, whole] = (song ? table.lullaby : table.night)[name];
    if (!this.on || !tape) return null;
    const t = Math.max(c.currentTime + 0.005, start), long = Math.min(whole - from, length ?? whole), dur = long / rate;
    const s = c.createBufferSource(), g = c.createGain();
    s.buffer = tape;
    s.playbackRate.value = rate;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + Math.min(up, dur * 0.4));
    g.gain.setValueAtTime(level, Math.max(t + up, t + dur - down));
    g.gain.linearRampToValueAtTime(0, t + dur);
    let end = s.connect(g);
    if (far > 0) {
      const f = c.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 7000 * Math.pow(0.12, far);
      f.Q.value = 0.4;
      end = end.connect(f);
    }
    if (pan && c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.value = clamp(pan, -0.92, 0.92);
      end = end.connect(p);
    }
    end.connect(this.out);
    if (room) {
      const w = c.createGain();
      w.gain.value = room * (0.5 + 1.6 * far);
      end.connect(w).connect(this.room);
    }
    s.start(t, at + from, long);
    return { stop: (fade = 0.12) => {
      const now = c.currentTime;
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(g.gain.value, now);
      g.gain.linearRampToValueAtTime(0, now + fade);
      s.stop(now + fade + 0.02);
    } };
  }
  tune() {
    return (this.song ??= this.fetch("lullaby.mp3").catch(() => null));
  }
  // The night itself: far traffic and the hum of a house. Hardly there, and missed only when it stops.
  async air() {
    if (!this.on || this.hum) return;
    const c = this.ctx, tape = await this.tape, [at, whole] = table.night.road, g = (this.hum = c.createGain());
    g.gain.value = 0;
    g.connect(this.out);
    const n = Math.floor(whole * c.sampleRate), over = Math.floor(1.6 * c.sampleRate), from = Math.floor(at * tape.sampleRate), src = tape.getChannelData(0), loop = c.createBuffer(2, n - over, c.sampleRate), k = tape.sampleRate / c.sampleRate;
    for (let ch = 0; ch < 2; ch++) {
      const y = loop.getChannelData(ch), turn = ch * Math.floor((n - over) * 0.43);
      let brown = 0;
      for (let i = 0; i < n - over; i++) {
        const j = (i + turn) % (n - over), a = src[from + Math.floor(j * k)] || 0, b = j < over ? src[from + Math.floor((j + n - over) * k)] || 0 : 0, w = j < over ? j / over : 1;
        brown = brown * 0.996 + (Math.random() * 2 - 1) * 0.004;
        y[i] = a * Math.sqrt(w) + b * Math.sqrt(1 - w) + brown * 0.9;
      }
    }
    const s = c.createBufferSource();
    s.buffer = loop;
    s.loop = true;
    s.connect(g);
    s.start();
    g.gain.linearRampToValueAtTime(0.16, c.currentTime + 3);
  }
  hush(level, seconds = 0.6) {
    if (!this.hum) return;
    const g = this.hum.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0.16 * level, t + seconds);
  }
  // Her own heart: two thuds, felt more than heard, and louder than anything else when she is afraid.
  beat(fear) {
    const level = 0.10 + 0.50 * fear;
    this.play(any(["lub0", "lub1", "lub2"]), { level, rate: 0.94 + 0.12 * fear, room: 0 });
    this.play(any(["dub0", "dub1", "dub2"]), { level: level * 0.6, rate: 0.96 + 0.12 * fear, room: 0, after: 0.30 - 0.09 * fear });
  }
  // One step of a bare foot, slow enough for the board to give way under it.
  step({ pan = 0, near = 0.3, after = 0, board = Math.random() < 0.6 } = {}) {
    const level = 0.20 + 0.92 * near * near, far = clamp(1 - near * 1.15);
    this.play(any(["manH8", "manH9", "manH10", "manH11", "manH12", "manH13"]), { after, pan, far, level, rate: 0.90 + Math.random() * 0.10 });
    this.play(any(["manT8", "manT9", "manT10"]), { after: after + 0.13 + Math.random() * 0.03, pan, far, level: level * 0.6, rate: 0.92 + Math.random() * 0.1 });
    if (board) this.creak({ pan, near, after: after + 0.10 });
  }
  creak({ pan = 0, near = 0.3, after = 0 } = {}) {
    this.play(any(["boardA1", "boardB1", "boardC1", "boardD1", "boardE1"]), { after, pan, far: clamp(0.9 - near), level: 0.22 + 0.56 * near, rate: 0.92 + Math.random() * 0.14, up: 0.02 });
  }
  door({ pan = 0.35, after = 0 } = {}) {
    this.play("knob", { after, pan, far: 0.35, level: 0.80 });
    this.play("latchIn", { after: after + 0.34, pan, far: 0.4, level: 0.60 });
    this.play("hinge", { after: after + 0.72, pan, far: 0.25, level: 1.15, up: 0.25, down: 0.5 });
  }
  // The neck, bone by bone. u: how far it has gone.
  neck(i, pan, after = 0) {
    this.play(i < 7 ? "vert" + i : any(["stack0", "stack1", "stack2"]), { after, pan, level: i < 7 ? 0.56 + 0.06 * i : 0.85, rate: 0.90 + Math.random() * 0.14, far: 0.15 });
  }
  breath(way, { pan = 0.7, near = 1, after = 0 } = {}) {
    this.play((way === "in" ? "herIn" : "herOut") + any([0, 1]), { after, pan, far: clamp(1 - near) * 0.8, level: 0.28 + 0.70 * near, up: 0.12, down: 0.35, room: 0.05 });
  }
  mine(way, fear) {
    this.play(way === "in" ? "myInS0" : "myOutS0", { level: 0.10 + 0.12 * fear, up: 0.15, down: 0.4, room: 0 });
  }
  // Seen. It starts with a breath, and not with a bang.
  found(weak) {
    const k = weak ? 0.34 : 1;
    this.hush(0, 0.05);
    this.play("inhale0", { level: 0.95 * k, rate: 0.94, up: 0.05, down: 0.2, room: 0.16 });
    // Her heart, and it is still a heart: slowed down any further, it would sound like a blow.
    this.play("lub0", { level: 1.05 * k, rate: 0.88, up: 0.01, room: 0 });
    this.play("dub0", { level: 0.75 * k, rate: 0.90, after: 0.24, up: 0.01, room: 0 });
    this.play("mygasp0", { level: 0.62 * k, after: 0.16, up: 0.02, room: 0.05 });
    if (!weak) for (let i = 0; i < 6; i++) this.neck(i, 0.15 - 0.05 * i, 0.12 + 0.13 * i);
  }
}
