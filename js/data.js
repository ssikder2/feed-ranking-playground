// Made-up sample data: topics, boards, pins and users. Nothing here is real.
// Pin details (age, saves, color) come from simple arithmetic on the pin
// number, so the data is the same every time the page loads.

export const TOPICS = [
  { id: "home-decor", label: "Home decor", hue: 28 },
  { id: "recipes", label: "Recipes", hue: 2 },
  { id: "travel", label: "Travel", hue: 195 },
  { id: "fashion", label: "Fashion", hue: 320 },
  { id: "diy", label: "DIY", hue: 140 },
];

export function topicLabel(topicId) {
  const topic = TOPICS.find((t) => t.id === topicId);
  return topic ? topic.label : topicId;
}

export function topicHue(topicId) {
  const topic = TOPICS.find((t) => t.id === topicId);
  return topic ? topic.hue : 0;
}

// Each board belongs to one creator and one topic.
export const BOARDS = [
  { id: "b1", name: "Cozy Corners", creator: "Ana Ruiz", topic: "home-decor" },
  { id: "b2", name: "Small Space Ideas", creator: "Leo Park", topic: "home-decor" },
  { id: "b3", name: "Weeknight Dinners", creator: "Maya Chen", topic: "recipes" },
  { id: "b4", name: "Bake Club", creator: "Sam Okafor", topic: "recipes" },
  { id: "b5", name: "Slow Travel", creator: "Iris Novak", topic: "travel" },
  { id: "b6", name: "City Breaks", creator: "Leo Park", topic: "travel" },
  { id: "b7", name: "Capsule Wardrobe", creator: "Nina Vale", topic: "fashion" },
  { id: "b8", name: "Thrift Finds", creator: "Ana Ruiz", topic: "fashion" },
  { id: "b9", name: "Weekend Builds", creator: "Tom Brandt", topic: "diy" },
  { id: "b10", name: "Paint & Patch", creator: "Maya Chen", topic: "diy" },
];

// 15 pin ideas per topic: [title, sub-tag].
const PIN_IDEAS = {
  "home-decor": [
    ["Linen bedding in warm neutrals", "bedroom"], ["Gallery wall above the sofa", "living-room"],
    ["Open shelving for everyday dishes", "kitchen"], ["Trailing pothos on a bookshelf", "plants"],
    ["Paper lanterns for soft evening light", "lighting"], ["Headboard from reclaimed wood", "bedroom"],
    ["Rug layering for a small lounge", "living-room"], ["Brass hardware on white cabinets", "kitchen"],
    ["Fiddle leaf fig corner", "plants"], ["Plug-in wall sconces, no wiring", "lighting"],
    ["Moody green reading nook", "living-room"], ["Bedside tables that hide clutter", "bedroom"],
    ["Herb pots on a windowsill", "plants"], ["Terracotta tile backsplash", "kitchen"],
    ["Candle clusters on a tray", "lighting"],
  ],
  recipes: [
    ["Sourdough loaf with crackly crust", "baking"], ["20-minute lemon garlic pasta", "weeknight"],
    ["Roasted tomato soup", "soup"], ["Overnight oats three ways", "breakfast"],
    ["Crispy chickpea grain bowl", "vegetarian"], ["Brown butter chocolate chip cookies", "baking"],
    ["Sheet pan chicken and vegetables", "weeknight"], ["Coconut lentil curry soup", "soup"],
    ["Fluffy buttermilk pancakes", "breakfast"], ["Stuffed peppers with rice", "vegetarian"],
    ["Cinnamon rolls for a crowd", "baking"], ["One-pot chili", "weeknight"],
    ["Miso noodle soup", "soup"], ["Savory egg muffins", "breakfast"],
    ["Mushroom and spinach lasagna", "vegetarian"],
  ],
  travel: [
    ["Quiet beaches on the southern coast", "beaches"], ["48 hours in an old harbor city", "cities"],
    ["Lakeside loop trail at sunrise", "hiking"], ["Carry-on only packing list", "packing"],
    ["Coastal road trip in five stops", "road-trips"], ["Hidden coves worth the walk", "beaches"],
    ["Night markets to visit once", "cities"], ["Ridge hike with wildflower views", "hiking"],
    ["Packing cubes, explained", "packing"], ["Desert drive with starry campsites", "road-trips"],
    ["Tide pools and cliff paths", "beaches"], ["Rooftop cafes with a view", "cities"],
    ["Hut-to-hut mountain trek", "hiking"], ["What to pack for rainy trips", "packing"],
    ["Vineyard backroads weekend", "road-trips"],
  ],
  fashion: [
    ["Ten-piece autumn capsule", "capsule"], ["Thrifted denim jacket styling", "thrift"],
    ["Wool coat in camel", "outerwear"], ["White sneakers with everything", "shoes"],
    ["Silk scarf tying ideas", "accessories"], ["Neutral workwear capsule", "capsule"],
    ["Vintage knitwear haul", "thrift"], ["Lightweight rain shell", "outerwear"],
    ["Loafers for spring", "shoes"], ["Layered gold necklaces", "accessories"],
    ["Weekend capsule for travel", "capsule"], ["Upcycled tote from old jeans", "thrift"],
    ["Puffer vest layering", "outerwear"], ["Ankle boots in suede", "shoes"],
    ["Woven bags for summer", "accessories"],
  ],
  diy: [
    ["Dresser flip with new handles", "furniture"], ["Two-tone painted wall", "paint"],
    ["Simple floating shelves", "woodwork"], ["Fix a squeaky door hinge", "repairs"],
    ["Dried flower wall hanging", "crafts"], ["Cane chair restoration", "furniture"],
    ["Painting kitchen cabinets", "paint"], ["Cutting board from scrap wood", "woodwork"],
    ["Patch a hole in drywall", "repairs"], ["Hand-stamped tea towels", "crafts"],
    ["Bench from a single board", "furniture"], ["Stencil a tiled floor", "paint"],
    ["Plant stand with dowels", "woodwork"], ["Re-caulk a bathtub", "repairs"],
    ["Macrame plant hanger", "crafts"],
  ],
};

// Reposts: a different board saved the same image under a new title.
// These are the near-duplicates the pipeline should catch.
const REPOSTS = [
  { originalId: "p1", title: "Warm neutral linen bedding", boardId: "b2" },
  { originalId: "p16", title: "Crackly crust sourdough", boardId: "b3" },
  { originalId: "p31", title: "Southern coast quiet beaches", boardId: "b6" },
  { originalId: "p46", title: "Autumn capsule wardrobe", boardId: "b8" },
  { originalId: "p61", title: "Painted dresser makeover", boardId: "b10" },
];

function makePin(number, title, topic, subTag, boardId, imageId) {
  const board = BOARDS.find((b) => b.id === boardId);
  return {
    id: "p" + number,
    title,
    topic,
    tags: [topic, subTag],
    boardId,
    creator: board.creator,
    imageId,
    ageDays: 1 + ((number * 17) % 60),
    saves: 15 + ((number * 53) % 900),
    lightness: 52 + ((number * 7) % 22),
  };
}

function buildPins() {
  const pins = [];
  let number = 1;
  for (const topic of TOPICS) {
    const topicBoards = BOARDS.filter((b) => b.topic === topic.id);
    PIN_IDEAS[topic.id].forEach(([title, subTag], index) => {
      const boardId = topicBoards[index % topicBoards.length].id;
      pins.push(makePin(number, title, topic.id, subTag, boardId, "img" + number));
      number += 1;
    });
  }
  for (const repost of REPOSTS) {
    const original = pins.find((p) => p.id === repost.originalId);
    pins.push(makePin(number, repost.title, original.topic, original.tags[1],
      repost.boardId, original.imageId));
    number += 1;
  }
  return pins;
}

export const PINS = buildPins();

// Interests mix whole topics (e.g. "recipes") with sub-tags (e.g. "baking").
export const USERS = [
  {
    id: "cook",
    name: "Rosa, the home cook",
    interests: ["recipes", "home-decor", "baking", "weeknight", "breakfast", "kitchen"],
    followedBoards: ["b3", "b4", "b1"],
    savedPins: ["p16", "p22"],
    hiddenPins: ["p27"],
  },
  {
    id: "renovator",
    name: "Theo, the renovator",
    interests: ["diy", "home-decor", "paint", "furniture", "repairs", "lighting"],
    followedBoards: ["b9", "b10", "b2"],
    savedPins: ["p61", "p3"],
    hiddenPins: ["p12", "p70"],
  },
  {
    id: "traveler",
    name: "June, the traveler",
    interests: ["travel", "fashion", "hiking", "packing", "capsule", "beaches"],
    followedBoards: ["b5", "b6", "b7"],
    savedPins: ["p34", "p49"],
    hiddenPins: ["p42"],
  },
];
