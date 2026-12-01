/**
 * Illustrative food photos, matched to a dish by the words in its name.
 *
 * DineOnCampus has no photos, so a dish shows one of these only when its name
 * says it is exactly what the photo shows ("Pepperoni Pizza" gets the
 * pepperoni photo; "Cheese Pizza" gets none). The match is by name, so the
 * same dish gets the same photo on any day it is served. They are labelled "Photo for
 * illustration" wherever a visitor could take them for the hall's own plate,
 * and a student's photo of the dish always replaces them.
 *
 * Every photo is CC0 or public domain, found through Openverse, cropped,
 * compressed and served from /food/ (thumbnails from /food/t/).
 */
export const FOOD_CREDITS = {
  pizza: { creator: "Smith6612", license: 'Public domain', source: "https://www.flickr.com/photos/91355143@N05/27505724630" },
  pasta: { creator: "roland", license: 'CC0', source: "https://www.flickr.com/photos/35034347371@N01/72707177" },
  burger: { creator: "niklasrhose", license: 'CC0', source: "https://www.flickr.com/photos/125178378@N02/15017552912" },
  chicken: { creator: "Wallboat", license: 'CC0', source: "https://www.flickr.com/photos/151415985@N06/36888489224" },
  stirfry: { creator: "roland", license: 'CC0', source: "https://www.flickr.com/photos/35034347371@N01/465565" },
  curry: { creator: "Ocdp", license: 'CC0', source: "https://commons.wikimedia.org/w/index.php?curid=60610316" },
  rice: { creator: "roland", license: 'CC0', source: "https://www.flickr.com/photos/35034347371@N01/258296802" },
  soup: { creator: "Unknown", license: 'CC0', source: "https://www.rawpixel.com/image/5922901/photo-image-public-domain-leaf-fruit" },
  salad: { creator: "FOCA Stock", license: 'CC0', source: "https://stocksnap.io/photo/salad-bowl-PLOA1CWIRK" },
  taco: { creator: "cogdogblog", license: 'CC0', source: "https://www.flickr.com/photos/37996646802@N01/24926715648" },
  sushi: { creator: "eshao5721", license: 'CC0', source: "https://www.flickr.com/photos/165868022@N02/47098028862" },
  noodles: { creator: "Unknown", license: 'CC0', source: "https://www.rawpixel.com/image/3282761/free-photo-image-asia-asian-cuisine" },
  sandwich: { creator: "Kim Siever", license: 'Public domain', source: "https://www.flickr.com/photos/57873306@N00/7346865110" },
  pancakes: { creator: "roland", license: 'CC0', source: "https://www.flickr.com/photos/35034347371@N01/2858854" },
  cookies: { creator: "Unknown", license: 'CC0', source: "https://www.rawpixel.com/image/3303470/free-photo-image-cookie-food-photography-chocolate" },
  brownie: { creator: "Unknown", license: 'CC0', source: "https://www.rawpixel.com/image/5926110/photo-image-public-domain-food-chocolate" },
  cake: { creator: "Unknown", license: 'CC0', source: "https://www.rawpixel.com/image/5916247/image-public-domain-food-chocolate" },
  fries: { creator: "CC0photo", license: 'CC0', source: "https://www.flickr.com/photos/137346712@N07/25434078495" },
  fish: { creator: "Unknown", license: 'CC0', source: "https://www.rawpixel.com/image/5905447/photo-image-public-domain-leaf-plant" },
  beef: { creator: "Unknown", license: 'CC0', source: "https://www.rawpixel.com/image/5908873/image-light-public-domain-green" },
  veg: { creator: "Jennifer Bourn", license: 'CC0', source: "https://wordpress.org/photos/photo/3466206d62/" },
  fruit: { creator: "Kim Siever", license: 'Public domain', source: "https://www.flickr.com/photos/57873306@N00/9222161675" },
  bagel: { creator: "Midwest Region FJMC", license: 'Public domain', source: "https://www.flickr.com/photos/72297159@N07/14122317271" },
  dumplings: { creator: "roland", license: 'CC0', source: "https://www.flickr.com/photos/35034347371@N01/92009159" },
};

// Each photo lists only the dishes it genuinely shows. A name that merely
// shares a word ("Hamburger Patty", "Beef Taco Meat", "Cheese Pizza" for a
// pepperoni photo) gets no photo: a wrong plate is worse than none. The
// `not` pattern rules out look-alikes. First match wins.
const RULES = [
  ['pizza', /\bpepperoni pizza\b/],
  ['dumplings', /\b(shumai|siu mai|dumplings?|gyoza|potstickers?)\b/],
  ['sushi', /\b(sushi|maki|california rolls?|spicy tuna rolls?)\b/],
  ['noodles', /\b(lo mein|chow mein|udon|soba|pad thai|pad see ew|yakisoba|stir[- ]fried noodles)\b/, /\bsoup\b/],
  ['pasta', /\b(pasta|penne|rigatoni|spaghetti|ziti|fettuccine|linguine|tagliatelle|cavatappi)\b/, /\b(alfredo|mac|cheese|pesto|primavera|carbonara|salad|soup|cold)\b/],
  ['burger', /\b(cheese)?burgers?\b|\bhamburgers?\b/, /\b(patty|patties|veggie|black bean|impossible|beyond)\b/],
  ['taco', /\btacos?\b/, /\b(meat|seasoning|shells?|salad|bar)\b/],
  ['curry', /\bcurry\b/, /\b(soup|sauce|chicken salad)\b/],
  ['rice', /\bfried rice\b/],
  ['soup', /\b(tomato|butternut|squash|pumpkin|carrot|sweet potato|red pepper)\b.*\b(soup|bisque)\b|\bbisque\b/],
  ['salad', /\b(garden|house|tossed|mixed greens?|spring mix|side|green)\b.*\bsalad\b/],
  ['pancakes', /\b(pancakes?|flapjacks)\b/],
  ['cookies', /\b(chocolate chip|chocolate chunk) cookies?\b/],
  ['brownie', /\bbrownies?\b/],
  ['cake', /\bchocolate (layer )?cake\b/],
  ['fries', /\b(french fries|crinkle fries|shoestring fries|steak fries)\b|^fries$/],
  ['fish', /\bsalmon\b/, /\b(salad|cake|burger|sushi|roll)\b/],
  ['beef', /\bbeef stew\b|\bstew\b/],
  ['chicken', /\b(huli huli|teriyaki|bbq|barbecue|jerk|glazed|grilled|tandoori|honey|roast(ed)?|sticky)\b.*\bchicken\b/, /\b(sandwich|wrap|salad|pizza|pasta|soup|tenders|nuggets|parm|parmesan|alfredo|burger|quesadilla|tacos?|bowl)\b/],
  ['stirfry', /\b(vegetable|veggie|tofu) stir[- ]?fry\b|\bstir[- ]?fried (vegetables|tofu)\b/],
  ['veg', /\b(roasted (vegetables|veggies|root vegetables|broccoli|cauliflower)|vegetable medley)\b/],
  ['fruit', /\b(fruit salad|fresh fruit|fruit cup|mixed fruit|seasonal fruit)\b/],
  ['bagel', /\bbagels?\b/, /\b(sandwich|chips|pizza)\b/],
  ['sandwich', /\b(veggie|vegetable|hummus) (sandwich|wrap)\b/],
];

/** The photo key for a dish name, or null when the name does not clearly say. */
export function photoKeyFor(name) {
  const n = String(name ?? '').toLowerCase().replace(/&/g, ' and ');
  return RULES.find(([, yes, no]) => yes.test(n) && !(no && no.test(n)))?.[0] ?? null;
}

/** { src, thumb, key } for a dish, or null. */
export function foodPhotoFor(name) {
  const key = photoKeyFor(name);
  return key ? { key, src: `/food/${key}.jpg`, thumb: `/food/t/${key}.jpg` } : null;
}

/** Whether a dish shows an illustrative photo (so the sheet can say so). */
export const hasStockPhoto = name => Boolean(photoKeyFor(name));
