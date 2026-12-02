// Import the market images from the assets folder.
import ceramics from "./assets/market/vendor-kiln.png";
import candles from "./assets/market/vendor-candle.png";
import bakes from "./assets/market/vendor-bakery.png";
import market from "./assets/market/hero-market.png";
import bowl from "./assets/market/product-bowl.png";
import mug from "./assets/market/product-mug.png";
import ornament from "./assets/market/product-ornament.png";
import giftBox from "./assets/market/gift-boxes.png";
import clayMugs from "./assets/market/clay-mugs.png";

// Group all the imported images into one object.
export const IMG = { ceramics, candles, bakes, market, bowl, mug, ornament, giftBox, clayMugs };

// Looks up an image by the file name stored in the database.
const imagesByFile = {
  // Match each image file name to its imported image.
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

// Find the correct image to display using the image value from the database.
export function marketImage(image) {
  // If no image is provided, display the main market image instead.
  if (!image) return market;

  // Extract just the file name from the image path.
  const fileName = image.split("/").pop();

  // Return the matching imported image if it exists.
  // Otherwise, return the original image value.
  return imagesByFile[fileName] || image;
}

// List of categories used to organise and filter market vendors.
export const categories = ["Food & drink", "Craft & design", "Gifts & home", "Fashion", "Family"];

// Create stall objects from a list of stall IDs.
// Each stall receives the same row and category/type.
const makeStalls = (ids, row, kind) => ids.map((id) => ({ id, row, kind }));

// Store the stall information used to display the market map.
export const stalls = [
  // Create the top row of makers' stalls.
  ...makeStalls(["A8", "A9", "A10", "A11", "A12"], "top", "Makers"),

  // Create the bottom row of makers' stalls.
  ...makeStalls(["A13", "A14", "A15", "A16", "A17"], "bottom", "Makers"),

  // Create the right-hand row of food and drink stalls.
  ...makeStalls(["C03", "C04", "C05", "C06", "C07", "C08"], "right", "Food & drink"),
];

// Store information about important facilities available at the market.
export const essentials = [
  { icon: "P", title: "Parking", note: "2 nearby" },
  { icon: "WC", title: "Accessible toilets", note: "3 locations" },
  { icon: "+", title: "First aid", note: "Abbey entrance" },
  { icon: "i", title: "Information point", note: "Main gate" },
];