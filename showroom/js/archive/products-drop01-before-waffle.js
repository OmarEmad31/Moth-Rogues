/*
 * Moth Rogues showroom: product data.
 *
 * Everything here comes from the brand book (Issue 01 "Downtown"), cut to the
 * six pieces of the first drop. The full ten-piece list is kept in
 * js/archive/products-issue01-full.js.
 * Fields the brand book does not settle are left as `null` and the
 * interface shows them as "to be confirmed". Never fill them with guesses.
 *
 * Adding a product:
 *   1. Add an entry to PRODUCTS with a category id from CATEGORIES.
 *   2. Give each colour its swatch hex, code and flat images
 *      (front first, then back if one is drawn).
 *   3. Run showroom/tools/shots/cutout.py so the stage gets a cut-out shot
 *      of every image in showroom/assets/shots/.
 *   4. Bump the ?v= version on the module imports (showroom/index.html,
 *      js/app.js, js/outfit.js) so browsers load the new list, not a cached one.
 */

const IMG = "../assets/img/mock/";

export const COLLECTION = { issue: "Issue 01", title: "Downtown", total: 6 };

/* `slot` decides what replaces what: one garment per slot. */
const ALL_CATEGORIES = [
  { id: "headwear",    label: "Headwear",    slot: "head",   focus: "head",  empty: "No headwear in the first drop." },
  { id: "tops",        label: "Tops",        slot: "top",    focus: "torso", empty: "" },
  { id: "outerwear",   label: "Outerwear",   slot: "outer",  focus: "torso", empty: "Issue 01 has no outerwear. Jackets and overshirts appear here once they are designed." },
  { id: "bottoms",     label: "Bottoms",     slot: "bottom", focus: "legs",  empty: "" },
  { id: "footwear",    label: "Footwear",    slot: "feet",   focus: "feet",  empty: "Moth Rogues does not make footwear yet. Shoes appear here once they exist." },
  { id: "accessories", label: "Accessories", slot: "acc",    focus: "torso", empty: "No accessories yet." },
];

/* Shown wherever the brand book leaves a field open. */
export const UNSET = {
  price: null,
  sizes: null,
  sizeNote: "One unisex size run is planned. The size chart is not set yet.",
};

export const PRODUCTS = [
  {
    id: "moth-tee",
    no: "01",
    name: "The Moth Tee",
    category: "tops",
    line: "Core tees",
    description: "One tee, two colours, no logo. Heavy cotton in a regular fit, dyed then sun-faded to soft, even tones, like it has already lived a few summers.",
    spec: ["280 gsm", "Regular fit", "Straight body", "Branding: none"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "carbon", name: "Carbon", hex: "#3D3B37", code: "MR-T01-CRB", images: [IMG + "tee-carbon.webp?v=6"] },
      { id: "cream",  name: "Cream",  hex: "#E8DCC2", code: "MR-T01-CRM", images: [IMG + "tee-cream.webp?v=6"] },
    ],
  },
  {
    id: "moon-tee",
    no: "02",
    name: "The Moon Tee",
    category: "tops",
    line: "Graphic tee",
    description: "A moth crossing a full moon, printed large on the chest in faded grey, with MOTH ROGUES and CAIRO · 2027 set small underneath. A small moth sits below the back neck.",
    spec: ["Washed black", "Faded grey ink", "Worn print", "Chest print"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "black", name: "Washed Black", hex: "#2A2A29", code: "MR-T03-MON", images: [IMG + "moon-front.webp?v=1", IMG + "moon-back.webp?v=1"] },
    ],
  },
  {
    id: "rooftop-stripe",
    no: "03",
    name: "The Rooftop Stripe",
    category: "tops",
    line: "Striped tees",
    description: "The same regular-fit block, yarn-dyed in stripes. Solid rib collar, stripes matched at the side seams, signature stitched small inside the first stripe below the back neck.",
    spec: ["260 gsm", "Even 12 mm stripe or mixed widths", "Signature at the back neck"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "navy",   name: "Navy / Faded Denim", hex: "#1E2A47", hex2: "#5D7896", code: "MR-T02-NVY", images: [IMG + "stripe-navy.webp?v=6", IMG + "stripe-navy-back.webp?v=6"] },
      { id: "coffee", name: "Coffee",      hex: "#6B4B31", hex2: "#E9DFC7", code: "MR-T02-COF", images: [IMG + "stripe-coffee.webp?v=6", IMG + "stripe-coffee-back.webp?v=6"] },
    ],
  },
  {
    id: "henley",
    no: "04",
    name: "The Henley",
    category: "tops",
    line: "Summer henley",
    description: "Short-sleeved for summer, in a regular fit, with a three-button placket and rib bands on the sleeves. In black and cream. A small tonal signature sits below the back neck.",
    spec: ["240 gsm cotton", "Tonal horn buttons", "Black and cream"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "black", name: "Black", hex: "#242423", code: "MR-L01-BLK", images: [IMG + "henley-front.webp?v=6", IMG + "henley-back.webp?v=6"] },
      { id: "cream", name: "Cream", hex: "#E8DCC2", code: "MR-L01-CRM", images: [IMG + "henley-cream-front.webp?v=2", IMG + "henley-cream-back.webp?v=2"] },
    ],
  },
  {
    id: "stripe-shirt",
    no: "05",
    name: "The Stripe Shirt",
    category: "tops",
    line: "Shirt",
    description: "A long-sleeve cotton shirt in a classic vertical stripe, made to wear open over a tee or buttoned up. Boxy, with a button-down collar on a stand, five buttons, a clean front with no pocket and buttoned cuffs. The signature sits tone on tone below the back neck.",
    spec: ["100% cotton stripe", "Button-down collar", "No chest pocket", "Signature at the back neck"],
    price: UNSET.price, sizes: UNSET.sizes,
    colours: [
      { id: "sky", name: "Sky Bengal", hex: "#7FA3C6", hex2: "#F4F4F0", code: "MR-S02-SKY", images: [IMG + "shirt-sky-front.webp?v=1", IMG + "shirt-sky-back.webp?v=1"] },
      { id: "sand", name: "Sand Stripe", hex: "#9A7856", hex2: "#F1EBDD", code: "MR-S02-SND", images: [IMG + "shirt-sand-front.webp?v=1", IMG + "shirt-sand-back.webp?v=1"] },
    ],
  },

  {
    id: "downtown-baggy",
    no: "06",
    name: "The Downtown Straight",
    category: "bottoms",
    line: "Denim",
    description: "Wide, straight legs from hip to hem, a low crotch and a long inseam that stacks at the ankle. Five pockets, button fly.",
    spec: ["Signature tone on tone on the coin pocket", "Even fade, no wash marks"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "indigo", name: "Raw Indigo",  hex: "#1F2944", code: "MR-D01-IND", images: [IMG + "denim-indigo.webp?v=9"] },
      { id: "white",  name: "Off-White",   hex: "#EEEEE9", code: "MR-D01-WHT", images: [IMG + "denim-white.webp?v=9"] },
    ],
  },
];

/* Only the categories that have pieces in this drop are shown. */
export const CATEGORIES = ALL_CATEGORIES.filter((c) => PRODUCTS.some((p) => p.category === c.id));

export const byId = (id) => PRODUCTS.find((p) => p.id === id);
export const catOf = (product) => CATEGORIES.find((c) => c.id === product.category);
