import ceramics from "./assets/market/vendor-kiln.png";
import candles from "./assets/market/vendor-candle.png";
import bakes from "./assets/market/vendor-bakery.png";
import market from "./assets/market/hero-market.png";
import bowl from "./assets/market/product-bowl.png";
import mug from "./assets/market/product-mug.png";
import ornament from "./assets/market/product-ornament.png";
import giftBox from "./assets/market/gift-boxes.png";
import clayMugs from "./assets/market/clay-mugs.png";

export const IMG = { ceramics, candles, bakes, market, bowl, mug, ornament, giftBox, clayMugs };

// Looks up an image by the file name stored in the database
const imagesByFile = {
  "vendor-kiln.png": ceramics,
  "vendor-candle.png": candles,
  "vendor-bakery.png": bakes,
  "hero-market.png": market,
  "product-bowl.png": bowl,
  "product-mug.png": mug,
  "product-ornament.png": ornament,
  "gift-boxes.png": giftBox,
  "clay-mugs.png": clayMugs,
};

export function marketImage(image) {
  if (!image) return market;
  const fileName = image.split("/").pop();
  return imagesByFile[fileName] || image;
}

export const categories = ["Food & drink", "Craft & design", "Gifts & home", "Fashion", "Family"];

const makeStalls = (ids, row, kind) => ids.map((id) => ({ id, row, kind }));

export const stalls = [
  ...makeStalls(["A8", "A9", "A10", "A11", "A12"], "top", "Makers"),
  ...makeStalls(["A13", "A14", "A15", "A16", "A17"], "bottom", "Makers"),
  ...makeStalls(["C03", "C04", "C05", "C06", "C07", "C08"], "right", "Food & drink"),
];

export const essentials = [
  { icon: "P", title: "Parking", note: "2 nearby" },
  { icon: "WC", title: "Accessible toilets", note: "3 locations" },
  { icon: "+", title: "First aid", note: "Abbey entrance" },
  { icon: "i", title: "Information point", note: "Main gate" },
];