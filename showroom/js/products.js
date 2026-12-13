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
    description: "One tee, three colours, nothing printed. A boxy cut that ends a little higher than usual, with wide sleeves and a deep, dense rib neckline that holds its shape. Heavy cotton, garment-dyed and washed so the colour sits soft and uneven. A tobacco stitch at the hem is the only mark on the front.",
    spec: ["280 gsm heavy cotton jersey", "Short boxy body, wide sleeves", "Deep rib neckline, garment-dyed", "Tobacco stitch at the hem"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "black", name: "Washed Black", hex: "#2A2A29", code: "MR-T01-WBK", images: [IMG + "v2-tee-washedblack-front.webp", IMG + "v2-tee-washedblack-back.webp"] },
      { id: "offwhite", name: "Off-White", hex: "#E8E4D8", code: "MR-T01-OFW", images: [IMG + "v2-tee-offwhite-front.webp", IMG + "v2-tee-offwhite-back.webp"] },
      { id: "chocolate", name: "Chocolate", hex: "#4A342A", code: "MR-T01-CHC", images: [IMG + "v2-tee-chocolate-front.webp", IMG + "v2-tee-chocolate-back.webp"] },
    ],
  },
  {
    id: "grand-hotel-tee",
    no: "02",
    name: "The 11:48 Tee",
    category: "tops",
    line: "Graphic tee",
    description: "The drop's one graphic. A printed photograph of a street lamp on a summer night, with the moths around it, set slightly off square on the back with the time and temperature underneath. On the chest, one small line of script: drawn to the light.",
    spec: ["Heavy cotton jersey, garment-washed", "Halftone photo print on the back", "Small script print on the chest", "Short boxy body, wide sleeves"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "black", name: "Washed Black", hex: "#2A2A29", code: "MR-T03-WBK", images: [IMG + "v2-tee-1148-back.webp", IMG + "v2-tee-1148-front.webp"] },
    ],
  },
  {
    id: "rooftop-stripe",
    no: "03",
    name: "The Rooftop Stripe",
    category: "tops",
    line: "Striped tees",
    description: "The summer staple. A wide yarn-dyed stripe with a fine one under it, a solid rib collar and the same short, boxy shape as the Moth Tee. Washed after knitting so the stripes soften.",
    spec: ["260 gsm yarn-dyed jersey", "Wide and fine paired stripe", "Solid rib collar", "Signature at the back neck"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "navy", name: "Navy / Ecru", hex: "#1F2842", hex2: "#E9E1CF", code: "MR-T02-NVY", images: [IMG + "v2-stripe-navyecru-front.webp", IMG + "v2-stripe-navyecru-back.webp"] },
      { id: "blue", name: "Faded Blue / Off-White", hex: "#7C97AE", hex2: "#E9E1CF", code: "MR-T02-FBL", images: [IMG + "v2-stripe-fadedblue-front.webp", IMG + "v2-stripe-fadedblue-back.webp"] },
    ],
  },
  {
    id: "polo",
    no: "04",
    name: "The Polo",
    category: "tops",
    line: "Polo",
    description: "A textured cotton polo with fine paired stripes, a wider, longer collar worn open and slightly relaxed sleeves. A small moth is embroidered tone on tone on the chest.",
    spec: ["Cotton piqué, garment-washed", "Long-point open collar, one horn-effect button", "Tonal moth embroidery", "Relaxed short sleeves"],
    price: UNSET.price, sizes: UNSET.sizes,
    colours: [
      { id: "brown", name: "Washed Brown", hex: "#4B3830", hex2: "#B2845C", code: "MR-P01-BRN", images: [IMG + "v2-polo-brown-front.webp", IMG + "v2-polo-brown-back.webp"] },
      { id: "black", name: "Washed Black / Grey", hex: "#2A2A29", hex2: "#8F8F8B", code: "MR-P01-BLK", images: [IMG + "v2-polo-black-front.webp", IMG + "v2-polo-black-back.webp"] },
    ],
  },
  {
    id: "pinstripe-shirt",
    no: "05",
    name: "The Pinstripe Shirt",
    category: "tops",
    line: "Shirt",
    description: "A long-sleeve pinstripe shirt in light poplin, made for warm evenings. Point collar, one chest pocket, buttoned cuffs and a curved hem on a short boxy body. Wear it open over a tee or buttoned on its own.",
    spec: ["Light cotton poplin", "Short boxy body, curved hem", "One chest pocket, buttoned cuffs", "Signature at the back neck"],
    price: UNSET.price, sizes: UNSET.sizes,
    colours: [
      { id: "navy", name: "Midnight / White", hex: "#1A2136", hex2: "#E8E9E6", code: "MR-S04-NVY", images: [IMG + "v2-pin-midnight-front.webp", IMG + "v2-pin-midnight-back.webp"] },
      { id: "blue", name: "Light Blue / White", hex: "#A9C0D4", hex2: "#F4F3EE", code: "MR-S04-LBL", images: [IMG + "v2-pin-lightblue-front.webp", IMG + "v2-pin-lightblue-back.webp"] },
    ],
  },
  {
    id: "work-shirt",
    no: "06",
    name: "The Work Shirt",
    category: "tops",
    line: "Shirt",
    description: "The signature piece. A heavy twill work shirt with an antique brass zip and ring pull, a contrast spread collar, a pleated chest pocket with a two-snap flap and a slanted welt pocket low on the other side. Washed until it looks worn in.",
    spec: ["Cotton twill, garment-washed", "Antique brass zip with ring pull, metal snaps", "Pleated flap pocket and welt pocket", "Contrast collar, back yoke and seams"],
    price: UNSET.price, sizes: UNSET.sizes,
    colours: [
      { id: "charcoal", name: "Faded Charcoal / Tobacco", hex: "#444442", hex2: "#8A6444", code: "MR-S03-CHR", images: [IMG + "v2-work-charcoal-front.webp", IMG + "v2-work-charcoal-back.webp"] },
      { id: "olive", name: "Washed Olive / Brown", hex: "#5E6243", hex2: "#3C2C22", code: "MR-S03-OLV", images: [IMG + "v2-work-olive-front.webp", IMG + "v2-work-olive-back.webp"] },
    ],
  },
  {
    id: "downtown-baggy",
    no: "07",
    name: "The Downtown Straight",
    category: "bottoms",
    line: "Denim",
    description: "Wide, straight legs from hip to hem, a low crotch and a long inseam that stacks at the ankle. Five pockets and a button fly, in three washes with soft fading at the thighs, knees and seams.",
    spec: ["Heavy cotton denim", "Wide straight leg, stacks at the ankle", "Dark indigo, washed charcoal or faded mid-blue", "Tobacco stitch at the coin pocket"],
    price: UNSET.price, sizes: ["S", "M", "L"],
    colours: [
      { id: "indigo", name: "Dark Vintage Indigo", hex: "#1F2C49", code: "MR-D01-IND", images: [IMG + "v2-denim-indigo.webp"] },
      { id: "black", name: "Washed Charcoal", hex: "#3A3A39", code: "MR-D01-CHR", images: [IMG + "v2-denim-washed-black.webp"] },
      { id: "blue", name: "Faded Mid-Blue", hex: "#6E8FB0", code: "MR-D01-MID", images: [IMG + "v2-denim-midblue.webp"] },
    ],
  },
];

/* Only the categories that have pieces in this drop are shown. */
export const CATEGORIES = ALL_CATEGORIES.filter((c) => PRODUCTS.some((p) => p.category === c.id));

export const byId = (id) => PRODUCTS.find((p) => p.id === id);
export const catOf = (product) => CATEGORIES.find((c) => c.id === product.category);
