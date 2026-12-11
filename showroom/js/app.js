import { CATEGORIES, PRODUCTS, COLLECTION, UNSET, byId, catOf } from "./products.js?v=20261211e";
import { Outfit, Looks, SLOTS, encodeLook, decodeLook } from "./outfit.js?v=20261211e";
import { Lookboard } from "./lookboard.js?v=20261211e";

/*
 * Showroom interface: catalogue rail, product-shot stage, piece details,
 * the look (outfit builder), saved looks, compare, share and export.
 */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const G = window.gsap || null;
const anim = (fn) => { if (G && !reduced) fn(G); };

const DEFAULT_LOOK = { top: { productId: "moth-tee", colourId: "carbon" }, bottom: { productId: "downtown-baggy", colourId: "indigo" } };

const outfit = new Outfit();
const ui = { cat: "tops", productId: "moth-tee", colourId: "carbon", img: 0, lookName: "Unsaved", savedItems: null, tab: "pieces" };
let stage = null;

const slotOf = (product) => catOf(product).slot;
const wornIn = (product) => { const it = outfit.get(slotOf(product)); return it && it.productId === product.id ? it.colourId : null; };
const colourOf = (product, id) => product.colours.find((c) => c.id === id) || product.colours[0];
const swatchBg = (c) => (c.hex2 ? `linear-gradient(135deg, ${c.hex} 50%, ${c.hex2} 50%)` : c.hex);

/* ---------- toast ---------- */
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg; t.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("is-on"), 2600);
}

/* ---------- loader ---------- */
function progress(p, label) {
  $(".sr-loader__bar i").style.transform = `scaleX(${p})`;
  if (label) $(".sr-loader__state").textContent = label;
}
function revealUI() {
  document.body.classList.remove("is-loading");
  const loader = $(".sr-loader");
  if (!G || reduced) { loader.remove(); return; }
  G.timeline()
    .to(loader, { yPercent: -100, duration: 0.9, ease: "power3.inOut", onComplete: () => loader.remove() })
    .from([".sr-head", ".sr-rail > *", ".sr-detail > *", ".sr-look > *"], { opacity: 0, y: 12, duration: 0.7, stagger: 0.04, ease: "power3.out", clearProps: "transform,opacity" }, "-=0.35")
    .from(".sr-stage__top, .sr-zoom, .sr-hint", { opacity: 0, duration: 0.6 }, "<");
}

/* ---------- categories ---------- */
function renderCats() {
  $("#cats").innerHTML = CATEGORIES.map((c, i) => {
    const n = PRODUCTS.filter((p) => p.category === c.id).length;
    return `<li><button class="sr-cat" role="tab" data-cat="${c.id}" aria-selected="${c.id === ui.cat}" data-empty="${!n}">
      <span class="sr-cat__no">${String(i + 1).padStart(2, "0")}</span><span class="sr-cat__name">${c.label}</span><span class="sr-cat__count">${n ? String(n).padStart(2, "0") : "—"}</span></button></li>`;
  }).join("");
}

function selectCat(id, { focus = true } = {}) {
  ui.cat = id;
  $$(".sr-cat").forEach((b) => b.setAttribute("aria-selected", b.dataset.cat === id));
  const list = PRODUCTS.filter((p) => p.category === id);
  if (list.length) {
    const cat = CATEGORIES.find((c) => c.id === id);
    const worn = outfit.get(cat.slot);
    const p = (worn && byId(worn.productId)) || list[0];
    selectProduct(p.id, { wear: false });
  }
  renderProducts(true);
  if (focus && stage) stage.setFocus(list.length ? CATEGORIES.find((c) => c.id === id).focus : "full");
}

/* ---------- product rail ---------- */
function renderProducts(animate) {
  const cat = CATEGORIES.find((c) => c.id === ui.cat);
  const list = PRODUCTS.filter((p) => p.category === ui.cat);
  const box = $("#products");
  if (!list.length) {
    box.innerHTML = `<div class="sr-products__head"><p class="sr-label">${cat.label}</p><span class="sr-mono">${COLLECTION.issue}</span></div>
      <p class="sr-empty"><b>Nothing here yet</b>${esc(cat.empty)}</p>`;
  } else {
    box.innerHTML = `<div class="sr-products__head"><p class="sr-label">${cat.label}</p><span class="sr-mono">${list.length} of ${COLLECTION.total}</span></div>` +
      list.map((p) => {
        const worn = wornIn(p);
        const img = colourOf(p, worn || (p.id === ui.productId ? ui.colourId : null)).images[0];
        return `<button class="sr-prod" data-prod="${p.id}" aria-current="${p.id === ui.productId}">
          <span class="sr-prod__img"><img src="${img}" alt="" loading="lazy" width="84" height="84"></span>
          <span><span class="sr-prod__no">${p.no} / ${String(COLLECTION.total).padStart(2, "0")} · ${esc(p.line)}</span>
          <span class="sr-prod__name">${esc(p.name)}</span>
          <span class="sr-prod__dots">${p.colours.map((c) => `<i class="sr-dot" style="background:${swatchBg(c)}" title="${esc(c.name)}"></i>`).join("")}${worn ? `<span class="sr-prod__wearing">On</span>` : ""}</span></span>
        </button>`;
      }).join("");
  }
  if (animate) anim((g) => g.from(box.children, { opacity: 0, y: 10, duration: 0.45, stagger: 0.05, ease: "power3.out", clearProps: "all" }));
}

/* ---------- detail ---------- */
function selectProduct(id, { wear = true, colourId } = {}) {
  const p = byId(id);
  if (!p) return;
  const changed = ui.productId !== id;
  ui.productId = id;
  ui.colourId = colourId || wornIn(p) || (changed ? p.colours[0].id : ui.colourId);
  if (!p.colours.some((c) => c.id === ui.colourId)) ui.colourId = p.colours[0].id;
  if (changed) ui.img = 0;
  if (wear) outfit.wear(p, ui.colourId);
  renderDetail(changed);
  $$(".sr-prod").forEach((b) => b.setAttribute("aria-current", b.dataset.prod === id));
  if (stage) stage.setFocus(catOf(p).focus);
}

function renderDetail(animate) {
  const p = byId(ui.productId);
  const c = colourOf(p, ui.colourId);
  const worn = wornIn(p);
  const cat = catOf(p);
  const img = c.images[Math.min(ui.img, c.images.length - 1)];
  const views = c.images.length > 1 ? `<div class="sr-flat__tabs">${c.images.map((_, i) => `<button data-img="${i}" aria-pressed="${i === ui.img}">${i ? "Back" : "Front"}</button>`).join("")}</div>` : "";
  const price = p.price != null ? esc(p.price) : `<span class="sr-tag">Not set</span><span class="sr-note">The brand book has no prices yet.</span>`;
  const sizes = p.sizes ? esc(p.sizes.join(" · ")) : `<span class="sr-tag">To be confirmed</span><span class="sr-note">${esc(UNSET.sizeNote)}</span>`;
  let cta;
  if (!worn) cta = `<button class="sr-btn sr-btn--ink sr-btn--full" data-act="wear">Add to the look</button>`;
  else if (worn === c.id) cta = `<button class="sr-btn sr-btn--ghost sr-btn--full" data-act="off">Remove from the look</button>`;
  else cta = `<button class="sr-btn sr-btn--ink sr-btn--full" data-act="wear">Switch to ${esc(c.name)}</button>`;

  $("#detail").innerHTML = `
    <span class="sr-detail__no">${p.no} / ${String(COLLECTION.total).padStart(2, "0")} · ${esc(p.line)}</span>
    <h2 class="sr-detail__name">${esc(p.name)}</h2>
    <figure class="sr-flat"><img src="${img}" alt="${esc(p.name)}, ${esc(c.name)}, flat drawing">${views}</figure>
    <div class="sr-flat__cap"><span>${esc(c.name)}</span><span>${esc(c.code)}</span></div>
    <p class="sr-desc">${esc(p.description)}</p>
    <div class="sr-block">
      <div class="sr-block__head"><p class="sr-label">Colour</p><span class="sr-mono">${esc(c.name)}</span></div>
      <div class="sr-swatches" role="radiogroup" aria-label="Colour">${p.colours.map((k) => `<button class="sr-swatch" role="radio" data-colour="${k.id}" aria-checked="${k.id === c.id}" aria-label="${esc(k.name)}" title="${esc(k.name)}" style="background:${swatchBg(k)}"></button>`).join("")}</div>
    </div>
    <div class="sr-block">
      <dl class="sr-facts">
        <dt>Category</dt><dd>${cat.label}</dd>
        <dt>Code</dt><dd class="sr-mono" style="letter-spacing:.06em">${esc(c.code)}</dd>
        <dt>Sizes</dt><dd>${sizes}</dd>
        <dt>Price</dt><dd>${price}</dd>
      </dl>
    </div>
    <div class="sr-block"><p class="sr-label" style="margin-bottom:.5rem">Details</p><ul class="sr-spec">${p.spec.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>
    <div class="sr-detail__cta">${cta}</div>`;
  if (animate) anim((g) => g.from($("#detail").children, { opacity: 0, y: 10, duration: 0.5, stagger: 0.035, ease: "power3.out", clearProps: "all" }));
}

/* ---------- the look ---------- */
function renderSlots(changed = []) {
  $("#slots").innerHTML = CATEGORIES.map((cat) => {
    const it = outfit.get(cat.slot);
    const p = it && byId(it.productId);
    const c = p && colourOf(p, it.colourId);
    return `<li class="sr-slot" data-slot="${cat.slot}" data-empty="${!p}">
      <button class="sr-slot__btn" data-goto="${cat.id}" ${p ? `data-prod="${p.id}"` : ""}>
        <span class="sr-slot__cat">${cat.label}</span>
        <span class="sr-slot__name">${p ? esc(p.name.replace(/^The /, "")) : "Empty"}</span>
        ${p ? `<span class="sr-slot__colour"><i class="sr-dot" style="background:${swatchBg(c)}"></i>${esc(c.name)}</span>` : ""}
      </button>
      ${p ? `<button class="sr-slot__x" data-remove="${cat.slot}" aria-label="Take off ${esc(p.name)}">&times;</button>` : ""}
    </li>`;
  }).join("");
  const n = outfit.count();
  $("#lookCount").textContent = `${n} piece${n === 1 ? "" : "s"}`;
  $("#tabCount").textContent = n;
  changed.forEach((s) => anim((g) => {
    const el = $(`.sr-slot[data-slot="${s}"] .sr-slot__btn`);
    if (el) g.fromTo(el, { backgroundColor: "#F2F2F0" }, { backgroundColor: "rgba(242,242,240,0)", duration: 1.1, ease: "power2.out", clearProps: "backgroundColor" });
  }));
}

function syncLookName() {
  const same = ui.savedItems && encodeLook(ui.savedItems) === encodeLook(outfit.items);
  if (!same) ui.lookName = "Unsaved";
  $("#lookName").textContent = ui.lookName;
}

async function dressSlots(slots) {
  if (!stage) return;
  await Promise.all(slots.map(async (slot) => {
    const it = outfit.get(slot);
    const p = it && byId(it.productId);
    try {
      await stage.dress(slot, p || null, p ? colourOf(p, it.colourId) : null);
    } catch {
      toast(`Could not show ${p ? p.name : "that piece"}.`);
    }
  }));
}

outfit.addEventListener("change", (e) => {
  const { slots } = e.detail;
  ui.dressing = dressSlots(slots);
  renderSlots(slots);
  renderProducts(false);
  if (byId(ui.productId)) {
    const w = wornIn(byId(ui.productId));
    if (w) ui.colourId = w;
    renderDetail(false);
  }
  syncLookName();
  history.replaceState(null, "", outfit.count() ? `#look=${encodeLook(outfit.items)}` : location.pathname + location.search);
});

/* ---------- saved looks ---------- */
function piecesText(items) {
  return SLOTS.filter((s) => items[s]).map((s) => {
    const p = byId(items[s].productId), c = colourOf(p, items[s].colourId);
    return `${p.name.replace(/^The /, "")} — ${c.name}`;
  });
}

function openSave() {
  if (!outfit.count()) return toast("Add a piece first.");
  const dlg = $("#saveDlg");
  ui.pendingThumb = stage ? stage.snapshot() : null;
  $("#saveThumb").src = ui.pendingThumb || "";
  $("#saveThumb").hidden = !ui.pendingThumb;
  $("#saveName").value = ui.lookName !== "Unsaved" ? ui.lookName : "";
  $("#savePieces").innerHTML = piecesText(outfit.items).map(esc).join("<br>");
  dlg.showModal();
  $("#saveName").focus();
}
$("#saveDlg").addEventListener("close", () => {
  if ($("#saveDlg").returnValue !== "save") return;
  try {
    const look = Looks.save($("#saveName").value, outfit.snapshot(), ui.pendingThumb);
    ui.lookName = look.name; ui.savedItems = look.items;
    syncLookName(); updateLooksCount();
    toast(`Saved “${look.name}”`);
  } catch (e) { toast(e.message); }
});

function updateLooksCount() { $("#looksCount").textContent = Looks.all().length; }

const compareSel = new Set();
function renderLooks() {
  const list = Looks.all();
  for (const id of [...compareSel]) if (!list.some((l) => l.id === id)) compareSel.delete(id);
  $("#looksList").innerHTML = list.length ? list.map((l) => `
    <li class="sr-lk" data-look="${l.id}">
      ${l.thumb ? `<img class="sr-lk__img" src="${l.thumb}" alt="">` : `<span class="sr-lk__img"></span>`}
      <div>
        <p class="sr-lk__name">${esc(l.name)}</p>
        <p class="sr-lk__meta">${piecesText(l.items).map(esc).join(" · ") || "Empty"}</p>
        <div class="sr-lk__row">
          <button class="sr-btn sr-btn--ink" data-wear-look="${l.id}">Wear</button>
          <label class="sr-check"><input type="checkbox" data-cmp="${l.id}" ${compareSel.has(l.id) ? "checked" : ""}> Compare</label>
          <button class="sr-btn sr-btn--ghost" data-del-look="${l.id}">Delete</button>
        </div>
      </div>
    </li>`).join("") : `<li class="sr-none">No saved looks yet. Build a look and press Save look.</li>`;
  const btn = $("#compareBtn");
  btn.disabled = compareSel.size !== 2;
  btn.textContent = `Compare ${compareSel.size} / 2`;
}

function wearLook(look) {
  outfit.load(look.items);
  ui.lookName = look.name; ui.savedItems = look.items;
  syncLookName();
}

function openCompare() {
  const looks = Looks.all().filter((l) => compareSel.has(l.id));
  if (looks.length !== 2) return;
  const [a, b] = looks;
  const col = (l, other) => `<figure>
      ${l.thumb ? `<img src="${l.thumb}" alt="">` : `<span class="sr-lk__img" style="width:100%;display:block"></span>`}
      <h3>${esc(l.name)}</h3>
      <ul>${CATEGORIES.map((c) => {
        const it = l.items[c.slot], o = other.items[c.slot];
        const p = it && byId(it.productId);
        const diff = JSON.stringify(it || null) !== JSON.stringify(o || null);
        return `<li data-diff="${diff}"><span>${c.label}</span><span>${p ? esc(p.name.replace(/^The /, "")) + " — " + esc(colourOf(p, it.colourId).name) : "—"}</span></li>`;
      }).join("")}</ul>
      <button class="sr-btn sr-btn--ink sr-btn--full" data-wear-look="${l.id}">Wear this look</button>
    </figure>`;
  $("#compareBody").innerHTML = col(a, b) + col(b, a);
  $("#looksDlg").close();
  $("#compareDlg").showModal();
}

/* ---------- share and export ---------- */
async function share() {
  if (!outfit.count()) return toast("Dress the model first.");
  const url = `${location.origin}${location.pathname}#look=${encodeLook(outfit.items)}`;
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {
    try { await navigator.share({ title: "A Moth Rogues look", url }); return; } catch { /* cancelled */ }
  }
  try { await navigator.clipboard.writeText(url); toast("Link copied. It opens this exact look."); }
  catch { toast(url); }
}

function exportImage() {
  if (!stage) return;
  const W = 1200, H = 1600, band = 260;
  const shot = new Image();
  shot.onload = () => {
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d");
    x.fillStyle = "#E4E4E1"; x.fillRect(0, 0, W, H);
    x.drawImage(shot, 0, 0, W, H - band);
    x.fillStyle = "#141414"; x.fillRect(60, H - band, W - 120, 3);
    x.font = `128px "Herr Von Muellerhoff", cursive`; x.textBaseline = "alphabetic";
    x.fillText("moth rogues", 60, H - 70);
    x.font = `700 22px "Courier Prime", monospace`;
    x.textAlign = "right";
    const lines = [ui.lookName !== "Unsaved" ? ui.lookName.toUpperCase() : `${COLLECTION.issue} “${COLLECTION.title}”`.toUpperCase(), ...piecesText(outfit.items)];
    lines.slice(0, 6).forEach((t, i) => {
      x.font = i ? `400 21px "Courier Prime", monospace` : `700 22px "Courier Prime", monospace`;
      x.fillText(t, W - 60, H - band + 60 + i * 32);
    });
    const a = document.createElement("a");
    a.download = `moth-rogues-${(ui.lookName === "Unsaved" ? "look" : ui.lookName).toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
    a.href = c.toDataURL("image/png");
    a.click();
    toast("Image saved.");
  };
  shot.src = stage.snapshot({ width: W, height: H - band, type: "image/png" });
}

/* ---------- mobile panels ---------- */
function setTab(tab) {
  ui.tab = tab;
  $$(".sr-tab").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tab === tab));
  $$("[data-panel]").forEach((el) => el.classList.toggle("is-active", el.dataset.panel === tab));
}

/* ---------- events ---------- */
function bind() {
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button, input");
    if (!t) return;
    const d = t.dataset;
    if (d.cat) selectCat(d.cat);
    else if (t.classList.contains("sr-prod")) selectProduct(d.prod);
    else if (d.colour) { ui.colourId = d.colour; outfit.wear(byId(ui.productId), d.colour); renderDetail(false); }
    else if (d.img) { ui.img = +d.img; renderDetail(false); }
    else if (d.act === "wear") outfit.wear(byId(ui.productId), ui.colourId);
    else if (d.act === "off") outfit.remove(slotOf(byId(ui.productId)));
    else if (d.remove) outfit.remove(d.remove);
    else if (d.goto) {
      if (d.prod) { ui.cat = d.goto; renderCats(); selectProduct(d.prod, { wear: false }); renderProducts(true); if (stage) stage.setFocus(CATEGORIES.find((c) => c.id === d.goto).focus); }
      else selectCat(d.goto);
      if (matchMedia("(max-width: 760px)").matches) setTab(d.prod ? "details" : "pieces");
    }
    else if (d.act === "reset") { outfit.reset(); ui.savedItems = null; syncLookName(); stage?.setFocus("full"); toast("Outfit cleared."); }
    else if (d.act === "save") openSave();
    else if (d.act === "looks") { renderLooks(); $("#looksDlg").showModal(); }
    else if (d.act === "share") share();
    else if (d.act === "export") exportImage();
    else if (d.wearLook) { const l = Looks.all().find((x) => x.id === d.wearLook); if (l) { wearLook(l); t.closest("dialog")?.close(); toast(`Wearing “${l.name}”`); } }
    else if (d.delLook) {
      if (t.dataset.armed) { Looks.remove(d.delLook); compareSel.delete(d.delLook); renderLooks(); updateLooksCount(); toast("Look deleted."); }
      else { t.dataset.armed = "1"; t.textContent = "Delete?"; setTimeout(() => { if (t.isConnected) { delete t.dataset.armed; t.textContent = "Delete"; } }, 2500); }
    }
    else if (d.cmp) {
      if (t.checked) { if (compareSel.size >= 2) { t.checked = false; return toast("Pick two looks to compare."); } compareSel.add(d.cmp); }
      else compareSel.delete(d.cmp);
      renderLooks();
    }
    else if (t.id === "compareBtn") openCompare();
    else if ("close" in d) t.closest("dialog").close();
    else if (d.view) { stage?.setView(d.view); }
    else if (d.zoom) { if (!stage) return; d.zoom === "fit" ? stage.fit() : stage.zoom(d.zoom === "in" ? 0.8 : 1.25); }
    else if (d.tab) setTab(d.tab);
  });

  // Close the drawer by clicking its backdrop.
  for (const dlg of [$("#looksDlg"), $("#compareDlg")]) {
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  }

  const canvasEl = $("#canvas");
  const hideHint = () => { anim((g) => g.to(".sr-hint", { opacity: 0, duration: 0.5 })); if (reduced || !G) $(".sr-hint").style.opacity = 0; };
  canvasEl.addEventListener("pointerdown", hideHint, { once: true });
  canvasEl.addEventListener("wheel", hideHint, { once: true, passive: true });
  canvasEl.addEventListener("keydown", (e) => {
    if (!stage) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const views = [...document.querySelectorAll(".sr-views [data-view]:not(:disabled)")].map((b) => b.dataset.view);
      const i = views.indexOf(stage.view);
      stage.setView(views[(i + (e.key === "ArrowRight" ? 1 : views.length - 1)) % views.length]);
    } else if (e.key === "+" || e.key === "=") stage.zoom(0.8);
    else if (e.key === "-") stage.zoom(1.25);
    else if (e.key === "0") stage.fit();
  });

  window.addEventListener("hashchange", () => {
    const m = location.hash.match(/^#look=(.*)$/);
    if (m) { outfit.load(decodeLook(decodeURIComponent(m[1]))); ui.savedItems = null; syncLookName(); }
  });
}

/* ---------- boot ---------- */
async function boot() {
  renderCats();
  renderProducts(false);
  renderDetail(false);
  renderSlots();
  updateLooksCount();
  setTab("pieces");
  bind();
  progress(0.15, "Loading type");

  try { await Promise.race([Promise.all(['40px "Herr Von Muellerhoff"', '500 20px "Schibsted Grotesk"', '700 16px "Courier Prime"'].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 3500))]); }
  catch { /* fall back to system fonts */ }
  progress(0.35, "Setting the card");

  stage = new Lookboard($("#canvas"), { reducedMotion: reduced, chips: $(".sr-views") });
  window.__showroom = { stage, outfit, ui };
  progress(0.65, "Laying out the look");

  const m = location.hash.match(/^#look=(.*)$/);
  const start = m ? decodeLook(decodeURIComponent(m[1])) : DEFAULT_LOOK;
  outfit.load(start);
  const first = outfit.get("top") || Object.values(outfit.items)[0];
  if (first) {
    const p = byId(first.productId);
    ui.cat = p.category; renderCats(); selectProduct(p.id, { wear: false, colourId: first.colourId }); renderProducts(false);
  }
  if (ui.dressing) await ui.dressing;
  progress(1, "Ready");
  await new Promise((r) => setTimeout(r, reduced ? 0 : 250));
  revealUI();
}

boot();
