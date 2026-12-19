/**
 * ADD YOUR PRODUCTS HERE.
 * Every product you add is placed on the mart walls/racks automatically and
 * spread out evenly. If there are more products than the mart has room for,
 * the extra ones are left out of the 3D room and a "Browse the full shop"
 * button appears instead (products with `featured: true` get a place first).
 */
export type ModelType = "headphones" | "bottle" | "watch" | "lamp" | "gift" | "speaker";

export type Product = {
  id: string; // unique slug
  name: string;
  price: number;
  category: string;
  color: string; // accent colour: frame, glow, hero pedestal
  description: string;
  emoji?: string; // picture used when there is no image
  image?: string; // e.g. "/products/aura.jpg" (file lives in /public/products)
  model?: ModelType; // 3D shape in the hero carousel (optional)
  rating?: number;
  stock?: number;
  featured?: boolean;
};

export const products: Product[] = [
  { id: "aura-headphones", name: "Aura Wireless Headphones", price: 129, category: "Audio", color: "#ff3d9a", emoji: "🎧", model: "headphones", description: "Studio-grade 40mm drivers, adaptive noise cancelling and 36 hours of battery in a feather-light frame." },
  { id: "hydra-bottle", name: "Hydra Smart Bottle", price: 39, category: "Lifestyle", color: "#12d68a", emoji: "🥤", model: "bottle", description: "Keeps drinks cold for 24 hours and glows softly to remind you to sip. Leak-proof and dishwasher safe." },
  { id: "pulse-watch", name: "Pulse Fit Watch", price: 199, category: "Wearables", color: "#7c5cff", emoji: "⌚", model: "watch", description: "Tracks heart rate, sleep and 40 workouts on a bright AMOLED screen with a 7-day battery." },
  { id: "glow-lamp", name: "Glow Desk Lamp", price: 59, category: "Home", color: "#ff9f1c", emoji: "💡", model: "lamp", description: "Dimmable warm-to-cool light with touch controls and a wireless charging base." },
  { id: "surprise-gift", name: "Surprise Gift Box", price: 25, category: "Gifts", color: "#2ec4ff", emoji: "🎁", model: "gift", description: "A curated mix of four small treats in a reusable box, wrapped and ready to give." },
  { id: "boom-speaker", name: "Boom Mini Speaker", price: 79, category: "Audio", color: "#ff5d5d", emoji: "🔊", model: "speaker", description: "Pocket-sized, water-resistant speaker with surprisingly deep bass and 12 hours of play." },
  { id: "snap-camera", name: "Snap Instant Camera", price: 89, category: "Tech", color: "#a855f7", emoji: "📷", description: "Point, shoot and hold a printed photo in seconds. Includes a pastel strap and 10 films." },
  { id: "trail-backpack", name: "Trail Backpack", price: 69, category: "Outdoor", color: "#14b8a6", emoji: "🎒", description: "Water-repellent 24L pack with a padded laptop sleeve and hidden quick-grab pockets." },
  { id: "sunny-shades", name: "Sunny Shades", price: 45, category: "Style", color: "#f59e0b", emoji: "🕶️", description: "Polarised UV400 lenses in a lightweight, bendable frame that survives being sat on." },
  { id: "zen-pot", name: "Zen Plant Pot", price: 29, category: "Home", color: "#22c55e", emoji: "🪴", description: "Self-watering ceramic pot with a drainage tray. Keeps small plants happy for weeks." },
  { id: "brew-mug", name: "Brew Ceramic Mug", price: 19, category: "Kitchen", color: "#ec4899", emoji: "☕", description: "Hand-glazed 350ml mug with a comfy handle. Microwave and dishwasher safe." },
  { id: "kick-sneakers", name: "Kick Runner Sneakers", price: 99, category: "Style", color: "#6366f1", emoji: "👟", description: "Breathable knit upper with a springy foam sole. Light enough to forget you’re wearing them." },
  { id: "click-keyboard", name: "Click Mechanical Keyboard", price: 119, category: "Tech", color: "#06b6d4", emoji: "⌨️", description: "Hot-swappable switches, pastel keycaps and per-key RGB for the most satisfying typing sound on your desk." },
  { id: "glide-mouse", name: "Glide Wireless Mouse", price: 49, category: "Tech", color: "#f43f5e", emoji: "🖱️", description: "Ergonomic six-button mouse with silent clicks and a 70-day battery." },
  { id: "crown-cap", name: "Crown Snapback Cap", price: 27, category: "Style", color: "#84cc16", emoji: "🧢", description: "Structured cotton cap with an adjustable strap and a soft sweatband." },
  { id: "story-notebooks", name: "Story Notebook Set", price: 21, category: "Stationery", color: "#f97316", emoji: "📚", description: "Three dotted notebooks with thick paper that handles any pen without bleeding." },
  { id: "cuddle-bear", name: "Cuddle Bear Plush", price: 33, category: "Kids", color: "#fb7185", emoji: "🧸", description: "Super-soft recycled-fibre bear. Safe for all ages and machine washable." },
  { id: "pixel-controller", name: "Pixel Game Controller", price: 59, category: "Gaming", color: "#8b5cf6", emoji: "🎮", description: "Low-latency wireless controller with hall-effect sticks and a rechargeable battery." },
  { id: "dew-serum", name: "Dew Skin Serum", price: 34, category: "Beauty", color: "#e879f9", emoji: "🧴", description: "Lightweight hydrating serum with hyaluronic acid for a fresh, dewy finish." },
  { id: "choco-box", name: "Choco Treat Box", price: 17, category: "Snacks", color: "#a16207", emoji: "🍫", description: "Twelve small-batch chocolates with fruit, nut and caramel centres." },
  { id: "cruise-skateboard", name: "Cruise Mini Skateboard", price: 89, category: "Outdoor", color: "#0ea5e9", emoji: "🛹", description: "Compact 27-inch cruiser with a grippy deck and smooth 78A wheels." },
  { id: "drizzle-umbrella", name: "Drizzle Compact Umbrella", price: 24, category: "Lifestyle", color: "#10b981", emoji: "🌂", description: "Windproof auto-open umbrella that folds small enough for any bag." },
  { id: "splash-art-kit", name: "Splash Art Kit", price: 38, category: "Creative", color: "#f59e0b", emoji: "🎨", description: "48 vibrant pencils and markers plus a sketchpad, all in a zip case." },
  { id: "fresh-juice", name: "Fresh Juice Pack", price: 15, category: "Snacks", color: "#ef4444", emoji: "🧃", description: "Six cold-pressed juice bottles with no added sugar and big flavour." },
];
