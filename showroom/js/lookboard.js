/*
 * The showroom stage: product shots on a studio card, drawn on a 2D canvas.
 *
 *   Look   - a flat-lay of every piece in the look, laid out like a shoot.
 *   Front  - the selected piece on its own.
 *   Back   - its back, where the brand book has drawn one.
 *   Detail - a close crop of the part that sets the piece apart.
 *
 * Shots are the flat mockups cut out of their grey card
 * (showroom/tools/shots/cutout.py). Nothing here is invented: if a view
 * was never drawn, its button is disabled instead.
 */

const CARD_TOP = "#C4C4C0", CARD_BOTTOM = "#ABABA7";
const INK = "#1D1D1C", MUTED = "#585855";
const ORDER = ["head", "outer", "top", "bottom", "feet", "acc"];
/* Mockups share one drawing scale except the cap, which was drawn larger. */
const SCALE = { head: 0.52, acc: 0.68 };   // the tote is drawn at 9.6 px/cm, the garments at about 6.5
/* Where the Detail view looks, as a fraction of the shot (x, y) and how close. */
const DETAIL = { head: [0.5, 0.2, 1.8], top: [0.5, 0.2, 2.0], outer: [0.5, 0.2, 2.0], bottom: [0.5, 0.14, 1.8], feet: [0.5, 0.5, 1.6], acc: [0.5, 0.5, 1.6] };
const SLOT_OF_FOCUS = { head: "head", torso: "top", legs: "bottom", feet: "feet" };

export const shotUrl = (src) => "assets/shots/" + src.split("/").pop();

const cache = new Map();
function load(url) {
  if (!cache.has(url)) {
    cache.set(url, new Promise((res, rej) => {
      const im = new Image();
      im.decoding = "async";
      im.onload = () => res(im);
      im.onerror = () => { cache.delete(url); rej(new Error("Could not load " + url)); };
      im.src = url;
    }));
  }
  return cache.get(url);
}

const easeOut = (t) => 1 - Math.pow(1 - t, 3);

export class Lookboard {
  constructor(host, { reducedMotion = false, chips = null, onChange = null } = {}) {
    this.host = host;
    this.reduced = reducedMotion;
    this.chips = chips;
    this.onChange = onChange;
    this.items = {};          // slot -> { product, colour, front, back }
    this.view = "look";
    this.piece = "top";
    this.k = 1; this.px = 0; this.py = 0;   // user zoom and pan, in CSS px
    this.canvas = document.createElement("canvas");
    this.ctx = this.canvas.getContext("2d");
    host.appendChild(this.canvas);
    this.prev = document.createElement("canvas");
    this.fade = 0;
    new ResizeObserver(() => this._resize()).observe(host);
    this._resize();
    this._bindPointer();
    this._syncChips();
  }

  /* ---------- the app's interface ---------- */

  async dress(slot, product, colour) {
    if (!product) { delete this.items[slot]; this._changed(); return; }
    const [first, second] = await Promise.all([
      load(shotUrl(colour.images[0])),
      colour.images[1] ? load(shotUrl(colour.images[1])).catch(() => null) : Promise.resolve(null),
    ]);
    // A piece listed back first wears its back print on the look; Front and Back still mean what they say.
    const backFirst = second && /-back\./.test(colour.images[0]);
    this.items[slot] = { product, colour, front: backFirst ? second : first, back: backFirst ? first : second, hero: first };
    this._changed();
  }

  /** Category focus from the app: "full" shows the look, the rest pick the piece. */
  setFocus(focus) {
    if (focus === "full") return this.setView("look");
    const slot = SLOT_OF_FOCUS[focus] || "top";
    if (slot === this.piece) return;
    this.piece = slot;
    if (this.view !== "look") this._changed(true);
    else this._syncChips();
  }

  setView(view) {
    if (view === "back" && !this._item()?.back) return;
    if (view !== "look" && !this._item()) return;
    this.view = view;
    this._changed(true);
  }

  zoom(f) { this._zoomTo(Math.min(4, Math.max(1, this.k / f))); }
  fit() { this._zoomTo(1, 0, 0); }

  /** A still of the whole look, for saved-look thumbnails and the export. */
  snapshot({ width = 360, height = 480, type = "image/jpeg", quality = 0.88 } = {}) {
    const c = document.createElement("canvas");
    c.width = width; c.height = height;
    this._paint(c.getContext("2d"), width, height, 1, { view: "look", k: 1, px: 0, py: 0, tags: width >= 700 });
    return c.toDataURL(type, quality);
  }

  setAutoRotate() { /* no turntable for flat shots */ }

  /* ---------- internals ---------- */

  _item() { return this.items[this.piece] || this.items[ORDER.find((s) => this.items[s])]; }

  _changed(resetZoom = false) {
    if (this.view !== "look" && !this._item()) this.view = "look";
    if (this.view === "back" && !this._item()?.back) this.view = "front";
    if (resetZoom) { this.k = 1; this.px = 0; this.py = 0; }
    this._syncChips();
    this._crossfade();
    this.onChange?.(this);
  }

  _syncChips() {
    if (!this.chips) return;
    const it = this._item();
    for (const b of this.chips.querySelectorAll("[data-view]")) {
      const v = b.dataset.view;
      b.setAttribute("aria-pressed", v === this.view);
      b.disabled = v !== "look" && (!it || (v === "back" && !it.back));
      if (v === "back") b.title = it && !it.back ? "The brand book has no back drawing of this piece" : "";
    }
  }

  _resize() {
    const r = this.host.getBoundingClientRect();
    this.w = Math.max(1, r.width); this.h = Math.max(1, r.height);
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    for (const c of [this.canvas, this.prev]) { c.width = Math.round(this.w * this.dpr); c.height = Math.round(this.h * this.dpr); }
    this.canvas.style.width = this.w + "px"; this.canvas.style.height = this.h + "px";
    this._draw();
  }

  _crossfade() {
    if (this.reduced || !this.canvas.width) { this._draw(); return; }
    const p = this.prev.getContext("2d");
    p.clearRect(0, 0, this.prev.width, this.prev.height);
    p.drawImage(this.canvas, 0, 0);
    const t0 = performance.now(), dur = 260;
    cancelAnimationFrame(this.raf);
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      this.fade = 1 - easeOut(t);
      this._draw();
      if (t < 1) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }

  _zoomTo(k, px = this.px * (k / this.k), py = this.py * (k / this.k)) {
    if (k === 1) { px = 0; py = 0; }
    const from = { k: this.k, px: this.px, py: this.py }, to = { k, px, py };
    if (this.reduced) { Object.assign(this, to); this._draw(); return; }
    const t0 = performance.now(), dur = 220;
    cancelAnimationFrame(this.zraf);
    const step = (now) => {
      const t = easeOut(Math.min(1, (now - t0) / dur));
      this.k = from.k + (to.k - from.k) * t; this.px = from.px + (to.px - from.px) * t; this.py = from.py + (to.py - from.py) * t;
      this._draw();
      if (t < 1) this.zraf = requestAnimationFrame(step);
    };
    this.zraf = requestAnimationFrame(step);
  }

  _bindPointer() {
    const el = this.host;
    let drag = null;
    el.addEventListener("pointerdown", (e) => {
      if (this.k <= 1.001) return;
      drag = { x: e.clientX, y: e.clientY, px: this.px, py: this.py };
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener("pointermove", (e) => {
      if (!drag) return;
      this.px = drag.px + (e.clientX - drag.x); this.py = drag.py + (e.clientY - drag.y);
      this._clampPan(); this._draw();
    });
    const end = () => { drag = null; };
    el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
    el.addEventListener("wheel", (e) => {
      e.preventDefault();
      const k = Math.min(4, Math.max(1, this.k * Math.exp(-e.deltaY * 0.0015)));
      this.px *= k / this.k; this.py *= k / this.k; this.k = k;
      if (k === 1) { this.px = 0; this.py = 0; }
      this._clampPan(); this._draw();
    }, { passive: false });
    el.addEventListener("dblclick", () => (this.k > 1 ? this.fit() : this._zoomTo(2)));
  }

  _clampPan() {
    const mx = (this.w * (this.k - 1)) / 2, my = (this.h * (this.k - 1)) / 2;
    this.px = Math.max(-mx, Math.min(mx, this.px)); this.py = Math.max(-my, Math.min(my, this.py));
  }

  _draw() {
    if (!this.w) return;
    this.host.classList.toggle("is-zoomed", this.k > 1.001);
    const x = this.ctx;
    x.setTransform(1, 0, 0, 1, 0, 0);
    this._paint(x, this.w, this.h, this.dpr, { view: this.view, k: this.k, px: this.px, py: this.py, tags: this.w >= 640 && this.h >= 520 });
    if (this.fade > 0.001) {
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.globalAlpha = this.fade; x.drawImage(this.prev, 0, 0); x.globalAlpha = 1;
    }
  }

  /** Paints a frame into any 2D context: the live canvas or a snapshot. */
  _paint(x, W, H, dpr, { view, k, px, py, tags }) {
    x.save();
    x.scale(dpr, dpr);
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, CARD_TOP); g.addColorStop(1, CARD_BOTTOM);
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // A soft studio light falling on the card.
    const r = x.createRadialGradient(W * 0.5, H * 0.42, 0, W * 0.5, H * 0.42, Math.max(W, H) * 0.6);
    r.addColorStop(0, "rgba(255,255,255,0.16)"); r.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = r; x.fillRect(0, 0, W, H);

    const slots = ORDER.filter((s) => this.items[s]);
    if (!slots.length) {
      x.fillStyle = MUTED; x.textAlign = "center";
      x.font = `700 12px "Archivo", sans-serif`;
      x.fillText("PICK A PIECE TO START A LOOK", W / 2, H / 2);
      x.restore(); return;
    }

    x.translate(W / 2 + px, H / 2 + py); x.scale(k, k); x.translate(-W / 2, -H / 2);
    const top = Math.max(58, Math.min(84, H * 0.13)), bottom = Math.max(70, Math.min(84, H * 0.11));
    const box = { x: W * 0.06, y: top, w: W * 0.88, h: H - top - bottom };

    if (view === "look") this._paintLook(x, slots, box, tags);
    else this._paintPiece(x, view, box, tags);
    x.restore();
  }

  _paintLook(x, slots, box, tags) {
    // Stack the pieces as a flat-lay: cap, then the top overlapping the waistband.
    const parts = slots.map((s) => {
      const it = this.items[s], sc = SCALE[s] || 1;
      return { s, it, w: it.front.naturalWidth * sc, h: it.front.naturalHeight * sc };
    });
    // Worn pieces stack top to bottom; a bag is carried beside them at the hip.
    const worn = parts.filter((p) => p.s !== "acc"), bag = parts.find((p) => p.s === "acc");
    let y = 0; const placed = [];
    worn.forEach((p, i) => {
      const prev = worn[i - 1];
      if (prev) y += prev.s === "head" ? 18 : -Math.round(p.h * 0.03);
      placed.push({ ...p, y, dx: 0 });
      y += p.h;
      if (p.s === "top" || p.s === "outer") y -= p.h * 0.16;   // the hem sits over the waistband
    });
    const stackW = worn.length ? Math.max(...worn.map((p) => p.w)) : 0;
    if (bag) {
      const hip = placed.find((p) => p.s === "bottom") || placed.find((p) => p.s === "top" || p.s === "outer");
      const by = hip ? hip.y + (hip.s === "bottom" ? -bag.h * 0.12 : hip.h * 0.35) : 0;
      // the bag's centre sits just past the outfit's right edge, overlapping it a little
      placed.push({ ...bag, y: Math.max(0, by), dx: stackW ? stackW * 0.36 + bag.w * 0.36 : 0 });
    }
    const totalH = placed.length ? Math.max(...placed.map((p) => p.y + p.h)) : 1;
    const left = Math.min(...placed.map((p) => p.dx - p.w / 2)), right = Math.max(...placed.map((p) => p.dx + p.w / 2));
    const totalW = right - left;
    const tagW = tags ? 150 : 0;
    const s = Math.min(box.h / totalH, (box.w - tagW * 2) / totalW, 1.6);
    const cx = box.x + box.w / 2 - ((left + right) / 2) * s, oy = box.y + (box.h - totalH * s) / 2;
    // Draw bottom-up so tops lie over trousers; the bag goes on top of everything.
    const drawOrder = [...placed].sort((a, b) => (a.s === "acc") - (b.s === "acc") || ORDER.indexOf(b.s) - ORDER.indexOf(a.s));
    const rects = {};
    for (const p of drawOrder) {
      const w = p.w * s, h = p.h * s, X = cx + p.dx * s - w / 2, Y = oy + p.y * s;
      this._shot(x, p.it.hero, X, Y, w, h);
      rects[p.s] = { X, Y, w, h };
    }
    if (tags) placed.forEach((p, i) => {
      const R = rects[p.s], it = p.it;
      const side = p.s === "acc" ? 1 : i % 2 ? -1 : 1;
      const ax = side > 0 ? R.X + R.w * 0.86 : R.X + R.w * 0.14, ay = R.Y + R.h * (p.s === "bottom" ? 0.3 : p.s === "acc" ? 0.62 : 0.4);
      const tx = side > 0 ? cx + right * s + 28 : cx + left * s - 28;
      this._tag(x, ax, ay, tx, ay, side, `${it.product.no} ${it.product.name.replace(/^The /, "")}`, `${it.colour.name} · ${it.colour.code}`);
    });
  }

  _paintPiece(x, view, box, tags) {
    const it = this._item();
    const im = view === "back" && it.back ? it.back : it.front;
    const slot = ORDER.find((s) => this.items[s] === it) || "top";
    let s = Math.min(box.w / im.naturalWidth, box.h / im.naturalHeight, slot === "head" ? 1.15 : 1.5);
    let w = im.naturalWidth * s, h = im.naturalHeight * s;
    let X = box.x + (box.w - w) / 2, Y = box.y + (box.h - h) / 2;
    if (view === "detail") {
      const [fx, fy, z] = DETAIL[slot];
      const fs = s * z;   // relative to the Front framing, so small pieces don't blow up
      w = im.naturalWidth * fs; h = im.naturalHeight * fs;
      X = box.x + box.w / 2 - fx * w; Y = box.y + box.h * 0.45 - fy * h;
    }
    this._shot(x, im, X, Y, w, h);
    if (tags || view !== "detail") {
      x.fillStyle = INK; x.textAlign = "center";
      x.font = `700 11px "Archivo", sans-serif`;
      const label = { front: "FRONT", back: "BACK", detail: "DETAIL" }[view];
      x.fillText(`${it.product.name.toUpperCase()}  ·  ${it.colour.name.toUpperCase()}  ·  ${label}`, box.x + box.w / 2, box.y + box.h + 22);
    }
  }

  _shot(x, im, X, Y, w, h) {
    x.save();
    x.shadowColor = "rgba(20,20,20,0.28)";
    x.shadowBlur = Math.max(10, h * 0.035);
    x.shadowOffsetY = Math.max(4, h * 0.012);
    x.imageSmoothingQuality = "high";
    x.drawImage(im, X, Y, w, h);
    x.restore();
  }

  _tag(x, ax, ay, tx, ty, side, a, b) {
    x.save();
    x.strokeStyle = INK; x.lineWidth = 1;
    x.beginPath(); x.arc(ax, ay, 2.5, 0, Math.PI * 2); x.fillStyle = INK; x.fill();
    x.beginPath(); x.moveTo(ax, ay); x.lineTo(tx - side * 6, ty); x.stroke();
    x.textAlign = side > 0 ? "left" : "right";
    x.font = `700 11px "Archivo", sans-serif`; x.fillText(a.toUpperCase(), tx, ty - 3);
    x.font = `400 11px "Archivo", sans-serif`; x.fillStyle = MUTED; x.fillText(b.toUpperCase(), tx, ty + 12);
    x.restore();
  }
}
