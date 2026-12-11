import { CATEGORIES, byId } from "./products.js?v=20261212b";

/*
 * Outfit state: one garment per slot, each slot independent.
 * Saved looks keep the exact product and colour per slot.
 */

export const SLOTS = CATEGORIES.map((c) => c.slot);
const STORE = "mothrogues.showroom.looks.v1";

export class Outfit extends EventTarget {
  constructor() {
    super();
    this.items = {}; // slot -> { productId, colourId }
  }
  get(slot) { return this.items[slot] || null; }
  wear(product, colourId) {
    const slot = CATEGORIES.find((c) => c.id === product.category).slot;
    this.items[slot] = { productId: product.id, colourId };
    this._emit([slot]);
  }
  remove(slot) {
    if (!this.items[slot]) return;
    delete this.items[slot];
    this._emit([slot]);
  }
  reset() {
    const changed = Object.keys(this.items);
    this.items = {};
    this._emit(changed);
  }
  load(items) {
    const clean = sanitize(items);
    const changed = SLOTS.filter((s) => JSON.stringify(this.items[s] || null) !== JSON.stringify(clean[s] || null));
    this.items = clean;
    this._emit(changed);
  }
  snapshot() { return JSON.parse(JSON.stringify(this.items)); }
  count() { return Object.keys(this.items).length; }
  _emit(slots) { this.dispatchEvent(new CustomEvent("change", { detail: { slots } })); }
}

/* Drop anything that no longer exists in the catalogue. */
export function sanitize(items = {}) {
  const out = {};
  for (const slot of SLOTS) {
    const it = items[slot];
    const p = it && byId(it.productId);
    if (!p) continue;
    const cat = CATEGORIES.find((c) => c.id === p.category);
    if (cat.slot !== slot) continue;
    const colour = p.colours.find((c) => c.id === it.colourId) || p.colours[0];
    out[slot] = { productId: p.id, colourId: colour.id };
  }
  return out;
}

/* ---------- saved looks ---------- */

export const Looks = {
  all() {
    try { return JSON.parse(localStorage.getItem(STORE)) || []; } catch { return []; }
  },
  _write(list) {
    try { localStorage.setItem(STORE, JSON.stringify(list)); return true; }
    catch { return false; } // storage full or blocked
  },
  save(name, items, thumb) {
    const list = this.all();
    const look = { id: "look-" + Date.now().toString(36), name: name.trim() || "Untitled look", items: sanitize(items), thumb, savedAt: new Date().toISOString() };
    list.unshift(look);
    if (!this._write(list)) {
      look.thumb = null; // retry without the picture
      if (!this._write(list)) throw new Error("This browser would not save the look.");
    }
    return look;
  },
  remove(id) { this._write(this.all().filter((l) => l.id !== id)); },
  rename(id, name) { this._write(this.all().map((l) => (l.id === id ? { ...l, name } : l))); },
};

/* ---------- share links ---------- */

export function encodeLook(items) {
  return SLOTS.filter((s) => items[s]).map((s) => `${s}.${items[s].productId}.${items[s].colourId}`).join("~");
}
export function decodeLook(str) {
  const items = {};
  for (const part of (str || "").split("~")) {
    const [slot, productId, colourId] = part.split(".");
    if (slot && productId) items[slot] = { productId, colourId };
  }
  return sanitize(items);
}
