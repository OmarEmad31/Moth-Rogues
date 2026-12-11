/*
 * Moth Rogues showroom: product data.
 *
 * Everything here comes from the brand book (Issue 01 "Check-In"), cut to the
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

export const COLLECTION = { issue: "Issue 01", title: "Check-In", total: 6 };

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
    description: "One tee, two colours, no logo. Heavy cotton in The Square, our fit: about as wide as it is long, ending at the hip bone, the shoulder seam just past the shoulder. Garment-dyed then sun-faded to soft, even tones, like it has already lived a few summers.",
    spec: ["280 gsm", "The Square fit", "Garment-dyed, sun-faded", "Branding: none"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "carbon", name: "Carbon", hex: "#3D3B37", code: "MR-T01-CRB", images: [IMG + "tee-carbon.webp?v=sq1"] },
      { id: "cream",  name: "Cream",  hex: "#E8DCC2", code: "MR-T01-CRM", images: [IMG + "tee-cream.webp?v=sq1"] },
    ],
  },
  {
    id: "grand-hotel-tee",
    no: "02",
    name: "The Grand Hotel Tee",
    category: "tops",
    line: "Graphic tee",
    description: "Washed black, with an old hotel-sticker oval printed on the back like a paper label: an off-white oval holding GRAND HOTEL, a large tobacco moth, Moth Rogues in italic and OPEN FROM SUNSET · SINCE 2027. A small off-white moth sits on the chest. The Square fit, garment-washed, so the print looks a summer old from day one.",
    spec: ["Black cotton, garment-washed", "Off-white, black and tobacco ink", "Back print", "The Square fit"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "black", name: "Washed Black", hex: "#232322", code: "MR-T03-GHT", images: [IMG + "grand-hotel-back.webp?v=blk2", IMG + "grand-hotel-front.webp?v=blk2"] },
    ],
  },
  {
    id: "rooftop-stripe",
    no: "03",
    name: "The Rooftop Stripe",
    category: "tops",
    line: "Striped tees",
    description: "The Square block, yarn-dyed in stripes and garment-washed after knitting so the stripes soften. Solid rib collar, stripes matched at the side seams, signature stitched small inside the first stripe below the back neck.",
    spec: ["260 gsm, garment-washed", "The Square fit", "Even 12 mm stripe or mixed widths", "Signature at the back neck"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "navy",   name: "Navy / Faded Denim", hex: "#1E2A47", hex2: "#5D7896", code: "MR-T02-NVY", images: [IMG + "stripe-navy.webp?v=sq1", IMG + "stripe-navy-back.webp?v=sq1"] },
      { id: "tobacco", name: "Tobacco",    hex: "#4F3A2C", hex2: "#E6DECD", code: "MR-T02-TOB", images: [IMG + "stripe-tobacco.webp?v=1", IMG + "stripe-tobacco-back.webp?v=1"] },
      { id: "charcoal", name: "Charcoal", hex: "#33332F", hex2: "#1F1F1E", code: "MR-T02-CHR", images: [IMG + "stripe-charcoal.webp?v=1", IMG + "stripe-charcoal-back.webp?v=1"] },
    ],
  },
  {
    id: "henley",
    no: "04",
    name: "The Henley",
    category: "tops",
    line: "Waffle henley",
    description: "Short-sleeved for summer, in a light waffle knit, with a smooth three-button placket, collar band and sleeve bands. In black only. A small tonal signature sits below the back neck. Garment-washed for soft colour, cut in The Square.",
    spec: ["Cotton waffle knit, garment-washed", "The Square fit", "Smooth placket and bands", "Tonal buttons"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "black", name: "Black", hex: "#2A2A29", code: "MR-L01-BLK", images: [IMG + "henley-waffle-black-front.webp?v=sq1", IMG + "henley-waffle-black-back.webp?v=sq1"] },
    ],
  },
  {
    id: "polo",
    no: "05",
    name: "The Polo",
    category: "tops",
    line: "Polo",
    description: "A classic three-button knit polo with a plain white collar and placket, and five wide stripes across the body, one on each sleeve. Cut in The Square and garment-washed. No logo. Red with white stripes, or off-white with dark green.",
    spec: ["Cotton knit, garment-washed", "The Square fit", "White collar and placket, three buttons", "Five body stripes, one per sleeve"],
    price: UNSET.price, sizes: UNSET.sizes,
    colours: [
      { id: "red",   name: "Red / White",   hex: "#9A2B25", hex2: "#F0EEE7", code: "MR-P01-RED", images: [IMG + "polo-stripe-red-front.webp?v=1", IMG + "polo-stripe-red-back.webp?v=1"] },
      { id: "green", name: "White / Green", hex: "#F0EEE7", hex2: "#1F4632", code: "MR-P01-GRN", images: [IMG + "polo-stripe-white-front.webp?v=1", IMG + "polo-stripe-white-back.webp?v=1"] },
    ],
  },
  {
    id: "check-shirt",
    no: "06",
    name: "The Check Shirt",
    category: "tops",
    line: "Shirt",
    description: "A classic long-sleeve shirt in a small black and white check, with a point collar, one chest pocket and buttoned cuffs. Cut boxy and a little short in The Square, so it sits right over wide denim, open or buttoned. Garment-washed for a soft, lived-in hand. The signature sits tone on tone below the back neck.",
    spec: ["Cotton check shirting, garment-washed", "The Square fit", "Point collar, one chest pocket", "Signature at the back neck"],
    price: UNSET.price, sizes: UNSET.sizes,
    colours: [
      { id: "black", name: "Black / White", hex: "#2A2A28", hex2: "#EDEDE8", code: "MR-S04-BLK", images: [IMG + "check-shirt-black-front.webp?v=1", IMG + "check-shirt-black-back.webp?v=1"] },
    ],
  },
  {
    id: "work-shirt",
    no: "07",
    name: "The Work Shirt",
    category: "tops",
    line: "Shirt",
    description: "A short-sleeve twill work shirt with a full metal zip, a contrast spread collar and one flap chest pocket. No print and no logo: a classic, cut boxy in The Square and garment-washed. Black with a tobacco collar for the night, cream with an ink collar for the day. The signature sits tone on tone below the back neck.",
    spec: ["Cotton twill, garment-washed", "The Square fit", "Full metal zip, contrast collar", "One flap chest pocket"],
    price: UNSET.price, sizes: UNSET.sizes,
    colours: [
      { id: "black", name: "Black / Tobacco", hex: "#262625", hex2: "#6E4F38", code: "MR-S03-BLK", images: [IMG + "work-shirt-black-front.webp?v=1", IMG + "work-shirt-black-back.webp?v=1"] },
      { id: "cream", name: "Cream / Ink",     hex: "#E6DFCF", hex2: "#262625", code: "MR-S03-CRM", images: [IMG + "work-shirt-cream-front.webp?v=1", IMG + "work-shirt-cream-back.webp?v=1"] },
    ],
  },
  {
    id: "downtown-baggy",
    no: "08",
    name: "The Downtown Straight",
    category: "bottoms",
    line: "Denim",
    description: "Wide, straight legs from hip to hem, a low crotch and a long inseam that stacks at the ankle. Five pockets, button fly.",
    spec: ["Raw indigo, off-white or washed black", "Wide straight leg, stacks at the ankle", "Signature tone on tone on the coin pocket"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "indigo", name: "Raw Indigo",  hex: "#1F2944", code: "MR-D01-IND", images: [IMG + "denim-indigo.webp?v=9"] },
      { id: "white",  name: "Off-White",   hex: "#EEEEE9", code: "MR-D01-WHT", images: [IMG + "denim-white.webp?v=sq1"] },
      { id: "black",  name: "Washed Black", hex: "#3E3E3C", code: "MR-D01-BLK", images: [IMG + "denim-washed-black.webp?v=1"] },
    ],
  },
];

/* Only the categories that have pieces in this drop are shown. */
export const CATEGORIES = ALL_CATEGORIES.filter((c) => PRODUCTS.some((p) => p.category === c.id));

export const byId = (id) => PRODUCTS.find((p) => p.id === id);
export const catOf = (product) => CATEGORIES.find((c) => c.id === product.category);
