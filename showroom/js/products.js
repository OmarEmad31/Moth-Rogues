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

export const COLLECTION = { issue: "Issue 01", title: "Check-In", total: 7 };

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
    description: "A plain tee with a shape of its own: wide and boxy, with sleeves to the elbow, a deep rib neck, a seam down each sleeve and split side hems. Garment-dyed so it fades softly along the seams.",
    spec: ["280 gsm heavy cotton jersey", "Boxy body, elbow-length sleeves", "Deep rib neck, raised sleeve seams", "Split side hems, garment-dyed"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "black", name: "Washed Black", hex: "#2A2A29", code: "MR-T01-WBK", images: [IMG + "r-tee-washedblack.webp"] },
      { id: "offwhite", name: "Off-White", hex: "#E9E6DC", code: "MR-T01-OFW", images: [IMG + "r-tee-offwhite.webp"] },
    ],
  },
  {
    id: "grand-hotel-tee",
    no: "02",
    name: "The History Tee",
    category: "tops",
    line: "Graphic tee",
    description: "The moth, large and off-white, across the back of a washed black tee, with the line made where history lives under it and Made in Cairo, 2027. A small moth sits on the chest.",
    spec: ["Heavy cotton jersey, washed black", "One-colour print in off-white", "Large back print, small moth on the chest", "Longer, relaxed body"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "black", name: "Washed Black", hex: "#232322", code: "MR-T03-WBK", images: [IMG + "r-graphic-back.webp", IMG + "r-graphic-front.webp"] },
    ],
  },
  {
    id: "rooftop-stripe",
    no: "03",
    name: "The Rooftop Stripe",
    category: "tops",
    line: "Striped tees",
    description: "A deep, high-contrast stripe on cream: one wide band with a fine line under it, a solid rib collar and a slightly longer body than the Moth Tee.",
    spec: ["260 gsm yarn-dyed jersey", "Wide and fine paired stripe", "Solid rib collar", "Longer, straight body"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "navy", name: "Navy / Cream", hex: "#1B2440", hex2: "#ECE5D3", code: "MR-T02-NVY", images: [IMG + "r-stripe-navy.webp"] },
      { id: "oxblood", name: "Black / Oxblood", hex: "#171516", hex2: "#6A1C29", code: "MR-T02-OXB", images: [IMG + "r-stripe-oxblood.webp"] },
    ],
  },
  {
    id: "polo",
    no: "04",
    name: "The Polo",
    category: "tops",
    line: "Polo",
    description: "A buttonless polo with a wide, flat open collar, ribbed cuffs and a ribbed waistband, so it sits short and neat over wide denim. Smooth textured cotton with fine paired stripes and a tonal moth.",
    spec: ["Cotton piqué, garment-washed", "Buttonless open collar", "Ribbed cuffs and waistband", "Tonal moth embroidery"],
    price: UNSET.price, sizes: UNSET.sizes,
    colours: [
      { id: "brown", name: "Dark Brown / Cream", hex: "#4B3830", hex2: "#D9CFBA", code: "MR-P01-BRN", images: [IMG + "r-polo-brown.webp"] },
      { id: "black", name: "Washed Black / Grey", hex: "#2A2A29", hex2: "#8F8F8B", code: "MR-P01-BLK", images: [IMG + "r-polo-black.webp"] },
    ],
  },
  {
    id: "pinstripe-shirt",
    no: "05",
    name: "The Pinstripe Shirt",
    category: "tops",
    line: "Shirt",
    description: "A long-sleeve pinstripe shirt in light poplin for warm evenings, with a point collar, one chest pocket, buttoned cuffs and a curved hem.",
    spec: ["Light cotton poplin", "Short boxy body, curved hem", "One chest pocket, buttoned cuffs", "Signature at the back neck"],
    price: UNSET.price, sizes: UNSET.sizes,
    colours: [
      { id: "navy", name: "Midnight / White", hex: "#1A2136", hex2: "#E8E9E6", code: "MR-S04-NVY", images: [IMG + "r-pin-midnight.webp"] },
      { id: "blue", name: "Light Blue / White", hex: "#A9C0D4", hex2: "#F4F3EE", code: "MR-S04-LBL", images: [IMG + "p-pin-lightblue.webp"] },
    ],
  },
  {
    id: "work-shirt",
    no: "06",
    name: "The Work Shirt",
    category: "tops",
    line: "Shirt",
    description: "The hero piece. A white short-sleeve twill jacket-shirt with an ink collar, a slim matte zip, a pleated flap pocket, a slanted welt pocket and buttoned tabs that pull in the hem. Made in one colour.",
    spec: ["Cotton twill, garment-washed", "Slim matte zip, dark buttons", "Flap pocket, welt pocket, hem tabs", "Contrast collar and back yoke"],
    price: UNSET.price, sizes: UNSET.sizes,
    colours: [
      { id: "white", name: "White / Ink", hex: "#E9E6DC", hex2: "#2B2B2A", code: "MR-S03-WHT", images: [IMG + "p-work-white.webp"] },
    ],
  },
  {
    id: "downtown-baggy",
    no: "07",
    name: "The Downtown Straight",
    category: "bottoms",
    line: "Denim",
    description: "Wide, straight legs from hip to hem, a low crotch and a long inseam that stacks at the ankle. Five pockets, button fly.",
    spec: ["Raw indigo or off-white", "Wide straight leg, stacks at the ankle", "Signature tone on tone on the coin pocket"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "indigo", name: "Raw Indigo", hex: "#1F2944", code: "MR-D01-IND", images: [IMG + "r-denim-indigo.webp"] },
      { id: "white", name: "Off-White", hex: "#EEEEE9", code: "MR-D01-WHT", images: [IMG + "p-denim-white.webp"] },
    ],
  },
];

/* Only the categories that have pieces in this drop are shown. */
export const CATEGORIES = ALL_CATEGORIES.filter((c) => PRODUCTS.some((p) => p.category === c.id));

export const byId = (id) => PRODUCTS.find((p) => p.id === id);
export const catOf = (product) => CATEGORIES.find((c) => c.id === product.category);
