/*
 * Moth Rogues showroom: product data.
 *
 * Everything here comes from the brand book (Issue 01 "Downtown").
 * Fields the brand book does not settle are left as `null` and the
 * interface shows them as "to be confirmed". Never fill them with guesses.
 *
 * Adding a product:
 *   1. Add an entry to PRODUCTS with a category id from CATEGORIES.
 *   2. Give each colour its swatch hex, code and flat images
 *      (front first, then back if one is drawn).
 *   3. Run showroom/tools/shots/cutout.py so the stage gets a cut-out shot
 *      of every image in showroom/assets/shots/.
 */

const IMG = "../assets/img/mock/";

export const COLLECTION = { issue: "Issue 01", title: "Downtown", total: 10 };

/* `slot` decides what replaces what: one garment per slot. */
export const CATEGORIES = [
  { id: "headwear",    label: "Headwear",    slot: "head",   focus: "head",  empty: "No headwear beyond the Rogue Cap yet." },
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
    description: "One tee, three colours, no logo. Heavy cotton in a regular fit, dyed then sun-faded to soft, even tones, like it has already lived a few summers.",
    spec: ["280 gsm", "Regular fit", "Straight body", "Branding: none"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "carbon", name: "Carbon", hex: "#3D3B37", code: "MR-T01-CRB", images: [IMG + "tee-carbon.webp?v=6"] },
      { id: "cream",  name: "Cream",  hex: "#E8DCC2", code: "MR-T01-CRM", images: [IMG + "tee-cream.webp?v=6"] },
      { id: "coffee", name: "Coffee", hex: "#7D604E", code: "MR-T01-COF", images: [IMG + "tee-coffee.webp?v=6"] },
    ],
  },
  {
    id: "rooftop-stripe",
    no: "02",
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
    id: "stripe-polo",
    no: "03",
    name: "The Stripe Polo",
    category: "tops",
    line: "Polos",
    description: "Regular fit and short-sleeved, yarn-dyed in stripes with a contrast ecru collar and a two-button placket. The signature is embroidered on the chest.",
    spec: ["260 gsm jersey", "Knitted collar", "Regular fit"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "carbon", name: "Carbon", hex: "#3C3B37", hex2: "#E9E3D3", code: "MR-P01-CRB", images: [IMG + "polo-carbon.webp?v=6"] },
      { id: "stone", name: "Stone / Warm Yellow", hex: "#6B6A64", hex2: "#E0B44C", code: "MR-P01-STN", images: [IMG + "polo-stone.webp?v=6"] },
      { id: "burgundy", name: "Burgundy / Black", hex: "#5D2431", hex2: "#262624", code: "MR-P01-BUR", images: [IMG + "polo-burgundy.webp?v=6"] },
    ],
  },
  {
    id: "henley",
    no: "04",
    name: "The Henley",
    category: "tops",
    line: "Summer henley",
    description: "Black and short-sleeved for summer, in a regular fit, with a three-button placket and rib bands on the sleeves. A small tonal signature sits below the back neck.",
    spec: ["240 gsm cotton", "Tonal horn buttons", "Black only"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "black", name: "Black", hex: "#242423", code: "MR-L01-BLK", images: [IMG + "henley-front.webp?v=6", IMG + "henley-back.webp?v=6"] },
    ],
  },
  {
    id: "moon-tee",
    no: "05",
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
    id: "sunrise-tee",
    no: "06",
    name: "The Sunrise Tee",
    category: "tops",
    line: "Graphic tee",
    description: "The Moon Tee's daytime twin. A small moth on the chest; on the back, drawn to the light in an italic serif, the moth, and an ochre half-sun cut with three stripes.",
    spec: ["Washed cream", "Carbon and ochre ink", "Worn print", "Back print"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "cream", name: "Washed Cream", hex: "#E4D8BE", code: "MR-T04-SUN", images: [IMG + "sunrise-front.webp?v=1", IMG + "sunrise-back.webp?v=1"] },
    ],
  },
  {
    id: "downtown-baggy",
    no: "07",
    name: "The Downtown Straight",
    category: "bottoms",
    line: "Denim",
    description: "Wide, straight legs from hip to hem, a low crotch and a long inseam that stacks at the ankle. Five pockets, button fly.",
    spec: ["Signature tone on tone on the coin pocket", "Even fade, no wash marks"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "indigo", name: "Raw Indigo",  hex: "#1F2944", code: "MR-D01-IND", images: [IMG + "denim-indigo.webp?v=9"] },
      { id: "black",  name: "Faded Black", hex: "#333333", code: "MR-D01-FBK", images: [IMG + "denim-black.webp?v=9"] },
      { id: "white",  name: "Off-White",   hex: "#EEEEE9", code: "MR-D01-WHT", images: [IMG + "denim-white.webp?v=9"] },
    ],
  },
  {
    id: "rogue-cap",
    no: "08",
    name: "The Rogue Cap",
    category: "headwear",
    line: "Objects",
    description: "Washed cotton, six panels, unstructured with a soft curved brim. A clean front; the signature sits at the back, above the strap.",
    spec: ["Washed ash", "Graphite thread signature", "Metal buckle strap"],
    price: UNSET.price, sizes: ["One size"],
    colours: [
      { id: "ash", name: "Washed Ash", hex: "#B3B2AE", code: "MR-A01-ASH", images: [IMG + "cap-front.webp?v=7", IMG + "cap-back.webp?v=6"] },
    ],
  },
  {
    id: "check-shirt",
    no: "09",
    name: "The Check Shirt",
    category: "tops",
    line: "Shirt",
    description: "A long-sleeve shirt in a small, even cotton check, made to wear open over a tee. Boxy, with a button-down collar on a stand, five buttons, one chest pocket and buttoned cuffs. The signature sits tone on tone below the back neck.",
    spec: ["100% cotton check", "Button-down collar", "Signature at the back neck"],
    price: UNSET.price, sizes: UNSET.sizes,
    colours: [
      { id: "charcoal", name: "Charcoal Check", hex: "#5C5C59", hex2: "#161615", code: "MR-S01-CHR", images: [IMG + "check-charcoal-front.webp?v=8", IMG + "check-charcoal-back.webp?v=8"] },
      { id: "olive", name: "Olive Check", hex: "#5C6148", hex2: "#2E3624", code: "MR-S01-OLV", images: [IMG + "check-olive-front.webp?v=8", IMG + "check-olive-back.webp?v=8"] },
      { id: "slate", name: "Slate Check", hex: "#5A637E", hex2: "#232A3B", code: "MR-S01-SLT", images: [IMG + "check-slate-front.webp?v=8", IMG + "check-slate-back.webp?v=8"] },
    ],
  },
  {
    id: "tote",
    no: "10",
    name: "The Tote",
    category: "accessories",
    line: "Objects",
    description: "A heavy ecru canvas tote, long enough to carry over the shoulder, with MOTH ROGUES set small across the front. Plain back.",
    spec: ["12 oz cotton canvas", "38 × 42 cm, 26 cm drop", "Box-stitched handles"],
    price: UNSET.price, sizes: ["One size"],
    colours: [
      { id: "ecru", name: "Ecru", hex: "#E2DBC7", code: "MR-A02-ECR", images: [IMG + "tote-front.webp?v=7", IMG + "tote-back.webp?v=7"] },
    ],
  },
];

export const byId = (id) => PRODUCTS.find((p) => p.id === id);
export const catOf = (product) => CATEGORIES.find((c) => c.id === product.category);
