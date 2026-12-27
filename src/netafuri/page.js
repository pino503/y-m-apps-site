// 『寝たふり』, told with the eyes of whoever reads it. Text is only ever read with the eyes shut;
// whenever they open there is a room, and it has changed. Scrolling moves the lids.
import { Eye, PlainEye, clamp, mix, ramp } from "./eye.js";
import { Night } from "./sound.js";

const $ = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const root = document.documentElement;
const copy = JSON.parse($("#cues").textContent);
const whole = (text) => [text].flat().join(copy.joint); // a line of several rows, read in one go
const state = { started: false, loud: false, weak: matchMedia("(prefers-reduced-motion: reduce)").matches, plain: false, again: false };
const night = new Night();
let eye;
try {
  eye = new Eye($("#eye"));
} catch {
  eye = new PlainEye($("#eye"));
}
const o = eye.o;

// ---- things that take their time, and can be broken off
const gone = Symbol("gone");
function perform(run) {
  const p = { on: true, stop: () => (p.on = false) };
  p.wait = async (s) => {
    await new Promise((r) => setTimeout(r, s * 1000));
    if (!p.on) throw gone;
  };
  p.turn = (s, step) => new Promise((yes, no) => {
    const from = performance.now();
    const go = () => {
      if (!p.on) return no(gone);
      const k = clamp((performance.now() - from) / 1000 / s);
      step(k);
      k < 1 ? requestAnimationFrame(go) : yes();
    };
    go();
  });
  run(p).catch((e) => {
    if (e !== gone) throw e;
  });
  return p;
}

// ---- the lids
const lids = { open: 0, wide: 0, quick: 0 };
let forced = null; // the eyes are opened by something else than scrolling
const views = all("[data-view]").map((el) => ({ el, list: el.dataset.view.split(" "), at: 0, seen: 0, title: el.id === "title" }));

function fromScroll(dt, vh) {
  let found = { open: 0 };
  for (const v of views) {
    const r = v.el.getBoundingClientRect();
    if (!r.height || r.bottom < 0 || r.top > vh) {
      v.seen = 0;
      continue;
    }
    const p = (vh * 0.5 - r.top) / r.height;
    const open = v.title ? 1 - ramp(0.06, 0.40, -r.top / vh) : ramp(0, 0.17, p) * (1 - ramp(0.76, 0.98, p));
    if (open < 0.01) {
      v.seen = 0;
      continue;
    }
    // Nobody keeps the eyes open for ever. What has changed after a blink was not seen changing.
    if (lids.open > 0.86) v.seen += dt;
    const last = v.at >= v.list.length - 1;
    if (!last && v.seen > (v.title ? 7.5 : 3.1)) {
      v.at++;
      v.seen = 0;
      lids.quick = 0.7;
    }
    found = { open, view: v, scene: v.title && state.again ? "shadow" : v.list[v.at] };
  }
  return found;
}

function moveLids(dt, want) {
  let target = want.open, rate = want.rate;
  lids.quick = Math.max(0, lids.quick - dt);
  if (want.scene && target > 0.01 && eye.scene !== want.scene) {
    if (lids.open < 0.015 && lids.wide < 0.015) {
      if (eye.ready(want.scene)) eye.show(want.scene);
      else {
        eye.load(want.scene);
        target = 0;
      }
    } else {
      target = 0;
      rate = 13;
    }
  }
  if (lids.quick) rate = target > lids.open ? 8 : 26;
  rate ??= target > lids.open ? 2.9 : 7;
  lids.open += (target - lids.open) * (1 - Math.exp(-dt * rate));
  if (target < 0.01 && lids.open < 0.012) lids.open = 0;
  const wide = eye.scene === want.scene ? want.wide || 0 : 0;
  lids.wide += (wide - lids.wide) * (1 - Math.exp(-dt * (wide ? 24 : 15)));
  if (!wide && lids.wide < 0.01) lids.wide = 0;
  o.open = lids.open;
  o.wide = lids.wide;
}

// ---- words
const lines = all(".line").map((el) => ({ el, a: -1, voice: el.classList.contains("voice") }));
const stays = all(".stay").map((el) => ({ el, a: -1, held: el.querySelector(".held"), in: false }));
const stay = (id) => stays.find((s) => s.el.id === id);
const near = (a, b) => Math.abs(a - b) < 0.004;

const title = { el: $("#title"), a: -1 }, facts = $("#facts");
function words(vh) {
  const shut = 1 - clamp(lids.open * 2.4 + lids.wide * 3), name = 1 - ramp(0.10, 0.36, scrollY / vh);
  if (!near(name, title.a)) title.el.style.setProperty("--a", (title.a = name).toFixed(3));
  root.classList.toggle("looking", forced?.by === "peek" && lids.open > 0.05);
  const read = facts.getBoundingClientRect();
  o.read = read.top < vh * 0.8 && read.bottom > 90;
  root.classList.toggle("reading", read.top < 90 && read.bottom > 90);
  for (const l of lines) {
    const r = l.el.getBoundingClientRect(), c = (r.top + r.height / 2) / vh;
    const a = ramp(0.93, 0.70, c) * ramp(0.10, 0.28, c) * shut;
    if (!near(a, l.a)) l.el.style.setProperty("--a", (l.a = a).toFixed(3));
    if (l.voice) {
      if (a > 0.5) l.el.classList.add("said");
      else if (a < 0.02) l.el.classList.remove("said");
    }
  }
  for (const s of stays) {
    const r = s.el.getBoundingClientRect(), top = r.top / vh, end = r.bottom / vh;
    s.in = !!r.height && top < 0.03 && end > 0.97;
    const a = r.height ? ramp(0.62, 0.10, top) * ramp(0.52, 0.94, end) : 0;
    if (!near(a, s.a)) s.held.style.setProperty("--a", (s.a = a).toFixed(3));
  }
}
const span = (kind, ...inside) => {
  const s = document.createElement("span");
  s.className = kind;
  s.append(...inside);
  return s;
};
const soon = (run) => requestAnimationFrame(() => requestAnimationFrame(run));
// The voice of whoever is in the room comes letter by letter, from top to bottom (as Voice.astro writes it).
function utter(box, text) {
  let i = 0;
  const rows = [text].flat(), down = span("down", ...rows.map((row) => span("row", ...[...row].map((sign) => {
    const s = span("", sign);
    s.style.setProperty("--i", i++);
    return s;
  }))));
  down.setAttribute("aria-hidden", "true");
  box.classList.remove("said", "in");
  box.classList.add("voice");
  box.replaceChildren(span("sr", whole(rows)), down);
  soon(() => box.classList.add("said"));
}
// Written, but not to be seen yet: what comes later keeps its place, and nothing jumps when it appears.
function put(box, text) {
  box.classList.remove("voice", "said", "in");
  box.replaceChildren(...[text].flat().map((row) => span("row", ...row.split("|").flatMap((part, i) => (i ? [document.createElement("wbr"), part] : [part])))));
}
function say(box, text) {
  put(box, text);
  soon(() => box.classList.add("in"));
}

// ---- sounds, and the rings they draw
const spots = {
  w: { door: [0.685, 0.38], hall: [0.70, 0.35], foot: [0.60, 0.34], side: [0.80, 0.25], close: [0.96, 0.24], ear: [1.0, 0.40], shelf: [0.08, 0.27], phone: [0.5, 0.46] },
  t: { door: [0.655, 0.47], hall: [0.66, 0.44], foot: [0.56, 0.41], side: [0.82, 0.35], close: [0.97, 0.30], ear: [1.0, 0.46], shelf: [0.02, 0.46], phone: [0.5, 0.42] },
};
const label = $("#heard");
let labelled;
function hear(kind, spot, { near: n = 0.3, soft = 0, level = 0.85, life = 2.1, quiet = false } = {}) {
  const at = eye.ring(...spots[eye.way][spot], { near: n, soft, level, life });
  if (!state.loud && !quiet) {
    label.textContent = copy.heard[kind];
    // Below the middle of the ring, and never beyond the edge of the screen.
    const half = label.offsetWidth / 2 + 14;
    label.style.left = clamp(at.x * innerWidth, half, innerWidth - half) + "px";
    label.style.top = (kind === "buzz" ? 0.88 * innerHeight : clamp((1 - at.y + (at.r || 0) * 0.42) * innerHeight, 60, innerHeight - 60)) + "px";
    label.classList.add("in");
    clearTimeout(labelled);
    labelled = setTimeout(() => label.classList.remove("in"), 1500);
  }
  return at.pan;
}
const foot = (spot, n, kind = "step") => night.step({ pan: hear(kind, spot, { near: n, level: 0.55 + 0.45 * n }), near: n });

// ---- the heart
const heart = { fear: 0, want: 0.08, next: 0.8 };
function beating(dt) {
  heart.fear += (heart.want - heart.fear) * (1 - Math.exp(-dt * (heart.want > heart.fear ? 1.5 : 0.7)));
  o.fear = heart.fear * (state.weak ? 0.6 : 1);
  o.pulse *= Math.exp(-dt * 5.5);
  if ((heart.next -= dt) < 0) {
    heart.next = 60 / (54 + 66 * heart.fear);
    o.pulse = 1;
    if (state.started && !state.plain && !heart.stopped) night.beat(heart.fear);
  }
}

// ---- 1. A door that was shut
const once = new Set();
let tune;
const first = (name) => !once.has(name) && once.add(name);
// el has been read up to here (and has not been skipped).
const reach = (el, up) => {
  const r = el.getBoundingClientRect(), at = (r.top + r.height / 2) / innerHeight;
  return r.height && at < up && at > -0.1;
};
function events() {
  const shut = lids.open < 0.02;
  if (shut && reach($("#about"), 0.40) && first("door")) {
    const pan = hear("door", "door", { near: 0.42, level: 1, life: 2.8 });
    night.door({ pan });
  }
  if (shut && reach($("#ear-1"), 0.46) && first("ear1")) night.creak({ pan: hear("board", "shelf", { near: 0.36, level: 0.9 }), near: 0.4 });
  if (shut && reach($("#ear-2"), 0.36) && first("ear2")) {
    perform(async (p) => {
      foot("hall", 0.24);
      await p.wait(1.25);
      foot("foot", 0.42);
      await p.wait(1.35);
      night.breath("out", { pan: hear("breath", "ear", { near: 0.9, soft: 1, level: 0.9, life: 2.8 }), near: 0.85 });
    });
  }
  const call = views.find((v) => v.list[0] === "phone");
  if (eye.scene === "phone" && lids.open > 0.8 && call.seen > 1.1 && first("buzz")) {
    night.play("buzz", { level: 0.24, room: 0.04 });
    navigator.vibrate?.([330, 130, 330]);
    o.shake = state.weak ? 0.08 : 0.24;
    hear("buzz", "phone", { level: 0 });
  }
  if (eye.scene === "morning" && lids.open > 0.4 && first("morning")) tune = night.play("ask", { song: true, level: 0.52, room: 0 });
}

// ---- 2. Eyes a little open
const peek = { stay: stay("peek"), button: $("#peek-hold"), out: $("#peek-out"), stage: 0, seen: 0, tilt: 0, cracked: 0, down: false, done: false };
const cracks = [0.05, 0.17, 0.29, 0.42, 0.55, 0.69, 0.82, 0.95];
function press(down) {
  if (down === peek.down || (down && (peek.done || !peek.stay.in || !state.started))) return;
  peek.down = down;
  peek.button.classList.toggle("down", down);
  if (down) {
    peek.out.classList.remove("in");
    peek.seen = 0;
    return;
  }
  if (forced?.by === "peek") forced = null;
  if (peek.done || peek.seen < 0.45) return;
  const seen = copy.peek.seen[peek.stage];
  setTimeout(() => !peek.down && !peek.done && say(peek.out, seen), 420);
  peek.stage = Math.min(2, peek.stage + 1);
}
function peeking(dt) {
  if (!peek.down || peek.done) return;
  if (!peek.stay.in) return press(false);
  const scene = ["wide", "door", "foot"][peek.stage];
  forced = { by: "peek", scene, open: 0.92, rate: 2.7 };
  if (eye.scene !== scene || lids.open < 0.4) return;
  peek.seen += dt;
  heart.want = [0.35, 0.6, 0.85][peek.stage];
  if (peek.stage < 2 || peek.seen < 0.95) return;
  // It was only standing there. Now the head goes over, and does not stop where a neck stops.
  peek.tilt = Math.min(1, peek.tilt + (dt / 1.9) * (0.5 + 1.1 * peek.tilt));
  if (cracks[peek.cracked] < peek.tilt) night.neck(peek.cracked++, 0.18);
  if (peek.tilt < 1) return;
  peek.done = true;
  perform(async (p) => {
    await p.wait(0.5);
    forced = null;
    peek.down = false;
    peek.button.classList.remove("down");
    lids.quick = 0.3;
    peek.stay.el.classList.add("done");
    await p.wait(0.9);
    night.play("seen", { pan: -0.75, level: 0.85, room: 0.05 });
    utter(peek.out, copy.peek.caught);
    await p.wait(3.6);
    say(peek.out, copy.peek.after);
    heart.want = 0.3;
  });
}
peek.button.addEventListener("pointerdown", (e) => {
  if (e.button) return;
  peek.button.setPointerCapture?.(e.pointerId);
  press(true);
});
for (const t of ["pointerup", "pointercancel", "lostpointercapture", "blur"]) peek.button.addEventListener(t, () => press(false));
peek.button.addEventListener("contextmenu", (e) => e.preventDefault());
addEventListener("keydown", (e) => {
  if ((e.key === " " || (e.key === "Enter" && e.target === peek.button)) && peek.stay.in && state.started && !e.target.closest?.("a,input,button:not(#peek-hold)")) {
    e.preventDefault();
    if (!e.repeat) press(true);
  }
});
addEventListener("keyup", (e) => (e.key === " " || e.key === "Enter") && press(false));

// ---- 3. Do not move
const still = { stay: stay("still"), head: $("#still-head"), out: $("#still-out"), more: $("#still-more"), button: $("#still-again"), mode: "wait", quiet: 0, stirred: 0 };
function stillness(dt) {
  still.stirred *= Math.exp(-dt * 1.6);
  if (!still.stay.in) {
    if (still.mode === "run") {
      still.run.stop();
      settle();
      still.mode = "wait";
      still.head.classList.remove("gone");
    }
    still.quiet = 0;
    return;
  }
  if (still.mode === "wait" && (still.quiet += dt) > 1.7) listen();
}
function settle() {
  still.live = false;
  o.above = 1;
  o.hair = [0, 0, 0];
  heart.stopped = false;
}
function listen() {
  still.mode = "run";
  still.stirred = 0;
  eye.load("lean", "door");
  still.run = perform(async (p) => {
    still.head.classList.add("gone");
    heart.want = 0.4;
    await p.wait(1.0);
    still.live = true;
    foot("door", 0.16);
    await p.wait(1.45);
    foot("hall", 0.28);
    heart.want = 0.6;
    await p.wait(1.4);
    foot("foot", 0.46);
    await p.wait(1.35);
    foot("side", 0.68);
    heart.want = 0.85;
    await p.wait(1.3);
    foot("close", 0.92, "near");
    await p.wait(1.2);
    // It bends down. The light goes, and hair comes down to the lids.
    night.play("cloth4", { pan: hear("cloth", "ear", { near: 0.8, soft: 1, level: 0.7 }), level: 0.34, up: 0.1 });
    heart.want = 1;
    p.turn(2.6, (k) => {
      o.hair = [ramp(0, 1, k) * 0.86, 0.12 * eye.aspect, 0.95];
      o.above = 1 - ramp(0, 0.8, k);
    }).catch(() => {});
    await p.wait(1.0);
    night.breath("in", { pan: hear("breath", "ear", { near: 1, soft: 1, level: 0.8, life: 2.6 }), near: 1 });
    await p.wait(2.2);
    night.breath("out", { pan: hear("breath", "ear", { near: 1, soft: 1, level: 1, life: 3 }), near: 1 });
    await p.wait(2.6);
    await p.wait(0.9);
    p.turn(1.4, (k) => {
      o.hair = [0.86 * (1 - ramp(0, 1, k)), 0.12 * eye.aspect, 0.95 * (1 - k)];
      o.above = ramp(0, 1, k);
    }).catch(() => {});
    await p.wait(1.1);
    foot("side", 0.42, "away");
    await p.wait(0.85);
    foot("foot", 0.28, "away");
    await p.wait(0.85);
    foot("hall", 0.15, "away");
    still.live = false;
    heart.want = 0.25;
    await p.wait(1.7);
    settle();
    still.mode = "safe";
    put(still.more, copy.still.safe);
    say(still.out, copy.still.gone);
    await p.wait(1.9);
    still.more.classList.add("in");
  });
}
function stir(much) {
  still.quiet = 0;
  if (still.mode !== "run" || !still.live) return;
  still.stirred += much;
  if (still.stirred > 16) caught();
}
function caught() {
  still.run.stop();
  still.mode = "moved";
  settle();
  const scene = state.weak || !eye.ready("lean") ? "door" : "lean", sudden = scene === "lean";
  still.run = perform(async (p) => {
    heart.want = 1;
    heart.stopped = true;
    night.found(!sudden);
    if (sudden) {
      root.classList.add("struck");
      label.classList.remove("in");
      eye.show("lean");
      o.frame = 0.28;
      o.turn = 0;
      o.shake = 1;
      forced = { by: "still", scene, open: 1, wide: 1, rate: 24 };
      navigator.vibrate?.(180);
      await p.turn(0.95, (k) => {
        const e = k * k * (2.4 - 1.4 * k);
        o.frame = mix(0.28, 1, e);
        o.zoom = 1 + 0.07 * e;
        o.turn = ramp(0.86, 1, k);
      });
      await p.wait(0.75);
    } else {
      forced = { by: "still", scene, open: 0.9, rate: 3 };
      await p.wait(2.1);
    }
    forced = null;
    lids.quick = 0.3;
    root.classList.remove("struck");
    speakTitle(whole(copy.still.moved));
    await p.wait(0.3);
    o.zoom = 1;
    o.turn = o.frame = 0;
    await p.wait(0.9);
    heart.stopped = false;
    heart.want = 0.45;
    night.hush(1, 2);
    put(still.more, copy.still.over);
    still.button.hidden = false;
    still.button.inert = true;
    utter(still.out, copy.still.moved);
    await p.wait(2.4);
    still.more.classList.add("in");
    still.button.classList.add("in");
    still.button.inert = false;
  });
}
still.button.addEventListener("click", () => {
  still.button.hidden = true;
  still.button.classList.remove("in");
  still.out.replaceChildren();
  still.more.replaceChildren();
  still.head.classList.remove("gone");
  still.mode = "wait";
  still.quiet = -0.4;
});
addEventListener("pointermove", (e) => e.pointerType === "mouse" && stir(Math.abs(e.movementX) + Math.abs(e.movementY)), { passive: true });
addEventListener("wheel", (e) => stir(Math.abs(e.deltaY) + Math.abs(e.deltaX)), { passive: true });
addEventListener("touchstart", () => stir(99), { passive: true });
addEventListener("keydown", () => stir(99));
let scrolled = scrollY;
addEventListener("scroll", () => {
  const by = Math.abs(scrollY - scrolled);
  scrolled = scrollY;
  if (by > 2) stir(by);
}, { passive: true });

// ---- 4. Good night
const end = { stay: stay("end"), night: $("#end-night"), last: $("#end-last"), links: $("#end-links"), mode: "wait" };
function ending() {
  if (end.stay.in && end.mode === "wait") {
    end.mode = "run";
    tune?.then((s) => s?.stop(0.8));
    eye.load("hang", "door");
    end.run = perform(async (p) => {
      say(end.night, copy.end.night);
      heart.want = 0.05;
      await p.wait(1.1);
      const song = night.play("answer", { song: true, level: 0.7, room: 0.05 });
      // It stops one note too early.
      await p.wait(3.05);
      song.then((s) => s?.stop(0.09));
      night.hush(0, 0.2);
      heart.stopped = true;
      await p.wait(0.9);
      end.night.classList.remove("in");
      await p.wait(2.3);
      forced = { by: "end", scene: state.weak ? "door" : "hang", open: 1, rate: 1.6 };
      await p.wait(3.6);
      forced = null;
      await p.wait(1.5);
      heart.stopped = false;
      heart.want = 0.4;
      night.hush(1, 3);
      utter(end.last, copy.end.last);
      await p.wait(2.9);
      finish();
      await p.wait(1.2);
      night.play("feign", { pan: -0.8, level: 0.75, room: 0.04 });
    });
  } else if (!end.stay.in && end.mode === "run") {
    end.run.stop();
    if (forced?.by === "end") forced = null;
    heart.stopped = false;
    night.hush(1, 1);
    end.night.classList.remove("in");
    if (!end.last.childNodes.length) utter(end.last, copy.end.last);
    finish();
  }
}
function finish() {
  end.mode = "done";
  end.links.classList.add("in");
  end.links.inert = false;
}
$("#again").addEventListener("click", () => {
  once.clear();
  state.again = true;
  for (const v of views) v.at = v.seen = 0;
  // Visibility is measured at the end of a frame. Leave the last scene now,
  // or the first frame back at the title will trigger its whisper a second time.
  end.run?.stop();
  end.stay.in = false;
  Object.assign(peek, { stage: 0, seen: 0, tilt: 0, cracked: 0, down: false, done: false });
  peek.stay.el.classList.remove("done");
  o.frame = 0;
  still.button.click();
  end.mode = "wait";
  end.links.classList.remove("in");
  end.links.inert = true;
  for (const box of [peek.out, end.night, end.last]) {
    box.classList.remove("in", "voice", "said");
    box.replaceChildren();
  }
  $("main").focus({ preventScroll: true });
  scrollTo({ top: 0, behavior: "instant" });
});

// ---- how afraid, how clear the lines of the room are, in each place
const places = all("main > section").map((el) => ({ el, fear: +(el.dataset.fear ?? 0.15), pen: +(el.dataset.pen ?? 0.12) }));
function place(dt, vh) {
  const here = places.find(({ el }) => {
    const r = el.getBoundingClientRect();
    return r.top <= vh * 0.5 && r.bottom > vh * 0.5;
  });
  if (!here) return;
  if (here !== place.was) {
    place.was = here;
    if (!(here.el.id === "still" && still.mode === "run")) heart.want = here.fear;
  }
  const pen = o.read ? 0 : here.el.id === "still" ? (still.mode === "run" ? 0.75 : 0.2) : here.pen;
  o.pen += (pen - o.pen) * (1 - Math.exp(-dt * (o.read ? 4 : 1.4)));
}

// ---- every frame
let last = performance.now(), odd = false;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = clamp((now - last) / 1000, 0.001, 0.1);
  // With the eyes shut there is little to see: half as often is enough on a telephone.
  odd = !odd;
  const idle = lids.open === 0 && lids.wide === 0;
  if (odd && eye.small && idle && !eye.rings?.length && !o.hair[2]) return;
  if (!idle && !document.hidden) eye.pace(dt);
  last = now;
  const vh = innerHeight;
  if (state.started && !state.plain) {
    peeking(dt);
    stillness(dt);
    ending();
    events();
  }
  if (state.started) place(dt, vh);
  moveLids(dt, state.started ? forced || fromScroll(dt, vh) : { open: 0 });
  if (peek.stage === 2 && eye.scene === "foot") o.frame = ramp(-0.15, 1, peek.tilt) * 1.02 - 0.02;
  words(vh);
  beating(dt);
  eye.draw(dt);
}

// ---- By night the clock beside the bed shows the time of whoever looks at it. By day it is shortly before six, as in the game.
const came = Date.now(), late = new Date().getHours() >= 22 || new Date().getHours() < 6;
function time() {
  const d = new Date();
  eye.clock = late ? d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0") : "5:" + Math.min(59, 57 + Math.floor((d - came) / 60000));
}
time();
setInterval(time, 5000);

// ---- the tab speaks as well
let titled;
function speakTitle(text) {
  document.title = text;
  clearTimeout(titled);
  titled = setTimeout(() => !document.hidden && (document.title = copy.title), 4500);
}
document.addEventListener("visibilitychange", () => {
  if (!state.started || state.plain) return;
  clearTimeout(titled);
  document.title = document.hidden ? whole(copy.whisper) : copy.title;
  if (state.loud) night.still(document.hidden);
  if (document.hidden) press(false);
});

// ---- the way in
const gate = $("#gate"), mute = $("#sound"), weak = $("#weak"), behind = [$("main"), ...all(".corner")];
for (const el of behind) el.inert = true;
weak.checked = state.weak;
// Respect a request for gentler scares even when the player skips the introduction.
function linkGame() {
  for (const link of all("a.play")) link.hash = weak.checked ? "calm" : "";
}
weak.addEventListener("change", linkGame);
linkGame();
o.calm = state.weak;
function heardOrNot() {
  mute.setAttribute("aria-pressed", String(state.loud));
  mute.querySelector("span").textContent = state.loud ? copy.sound.on : copy.sound.off;
}
async function begin({ loud = false, plain = false }) {
  if (state.begun) return;
  state.begun = true;
  Object.assign(state, { loud, plain, weak: weak.checked });
  o.calm = state.weak;
  if (loud) night.start().then(() => night.air(), () => { state.loud = false; heardOrNot(); });
  heardOrNot();
  gate.classList.add("gone");
  setTimeout(() => (gate.hidden = true), 900);
  root.classList.remove("wait");
  root.classList.toggle("plain", plain);
  for (const el of behind) el.inert = false;
  if (plain) facts.scrollIntoView({ behavior: "instant" });
  else scrollTo({ top: 0, behavior: "instant" });
  $("main").focus({ preventScroll: true });
  await Promise.race([eye.load("shut", "lines"), new Promise((r) => setTimeout(r, 5000))]);
  state.started = true;
  setTimeout(() => root.classList.add("awake"), plain ? 0 : 1500);
  setTimeout(() => root.classList.add("shown"), 5600);
  if (plain) return;
  for (const s of ["ajar", "wide", "shadow", "door", "foot", "phone", "lean", "morning"]) await eye.load(s);
}
$("#loud").addEventListener("click", () => begin({ loud: true }));
$("#mute").addEventListener("click", () => begin({}));
$("#plain").addEventListener("click", () => begin({ plain: true }));
mute.addEventListener("click", () => {
  state.loud = !state.loud;
  if (state.loud && !night.on) night.start().then(() => night.air(), () => {});
  else night.still(!state.loud);
  heardOrNot();
});

let sized;
addEventListener("resize", () => {
  clearTimeout(sized);
  sized = setTimeout(() => {
    if (!eye.resize()) return;
    // The other way round: the same room, in another picture.
    eye.load("lines");
    if (eye.scene) eye.load(eye.scene);
  }, 120);
});
history.scrollRestoration = "manual";
heardOrNot();
end.links.inert = true;
eye.load("shut", "lines");
gate.hidden = false;
root.dataset.ready = "";
requestAnimationFrame(() => gate.classList.add("in"));
requestAnimationFrame(frame);
if (location.hash === "#facts") begin({ plain: true });
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.night = { eye, night, state, lids, peek, still, end, heart, views, caught, get forced() { return forced; } };
