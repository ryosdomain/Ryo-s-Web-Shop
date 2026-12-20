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
  details?: string[]; // optional bullet highlights shown on the product page
};

const base: Product[] = [
  { id: "aura-headphones", name: "Aura Wireless Headphones", price: 129, category: "Audio", color: "#ff3d9a", emoji: "🎧", model: "headphones", details: ["40mm drivers with deep, clear sound","Adaptive noise cancelling","36-hour battery, USB-C fast charge"], description: "Studio-grade 40mm drivers, adaptive noise cancelling and 36 hours of battery in a feather-light frame." },
  { id: "hydra-bottle", name: "Hydra Smart Bottle", price: 39, category: "Lifestyle", color: "#12d68a", emoji: "🥤", model: "bottle", details: ["Cold for 24 hours","Leak-proof lid","Dishwasher safe"], description: "Keeps drinks cold for 24 hours and glows softly to remind you to sip. Leak-proof and dishwasher safe." },
  { id: "pulse-watch", name: "Pulse Fit Watch", price: 199, category: "Wearables", color: "#7c5cff", emoji: "⌚", model: "watch", details: ["AMOLED always-on display","Heart rate and sleep tracking","7-day battery life"], description: "Tracks heart rate, sleep and 40 workouts on a bright AMOLED screen with a 7-day battery." },
  { id: "glow-lamp", name: "Glow Desk Lamp", price: 59, category: "Lifestyle", color: "#ff9f1c", emoji: "💡", model: "lamp", details: ["Warm-to-cool dimming","Touch controls","Wireless charging base"], description: "Dimmable warm-to-cool light with touch controls and a wireless charging base." },
  { id: "surprise-gift", name: "Surprise Gift Box", price: 25, category: "Gifts", color: "#2ec4ff", emoji: "🎁", model: "gift", details: ["Four curated treats","Reusable box","Wrapped and ready to give"], description: "A curated mix of four small treats in a reusable box, wrapped and ready to give." },
  { id: "boom-speaker", name: "Boom Mini Speaker", price: 79, category: "Audio", color: "#ff5d5d", emoji: "🔊", model: "speaker", details: ["Deep bass in a pocket size","Water resistant","12 hours of playtime"], description: "Pocket-sized, water-resistant speaker with surprisingly deep bass and 12 hours of play." },
    // ---- Audio ----
  { id: "bt-earbuds", name: "True Wireless Earbuds", price: 59, category: "Audio", color: "#a855f7", emoji: "🎵", description: "Bluetooth 5.3 earbuds with active noise cancelling, touch controls and a pocket charging case.", details: ["Active noise cancelling", "8 hours per charge, 32 with case", "IPX4 sweat resistant"] },
  { id: "desk-soundbar", name: "Compact Desktop Soundbar", price: 69, category: "Audio", color: "#06b6d4", emoji: "📻", description: "USB-powered stereo soundbar that sits under your monitor and fills a room with clear sound.", details: ["Bluetooth and 3.5mm input", "Built-in volume dial", "Fits under most monitors"] },
  { id: "podcast-mic", name: "USB Condenser Microphone", price: 79, category: "Audio", color: "#ec4899", emoji: "🎙️", description: "Plug-and-play cardioid microphone for streaming, calls and podcasts, with a desk stand and pop filter.", details: ["Cardioid pickup pattern", "Plug-and-play USB-C", "Mute button with LED"] },
  { id: "vinyl-turntable", name: "Bluetooth Vinyl Turntable", price: 149, category: "Audio", color: "#f59e0b", emoji: "📀", description: "Belt-drive turntable with built-in preamp and Bluetooth output to your favourite speakers.", details: ["33 and 45 RPM", "Built-in phono preamp", "Bluetooth output"] },

  // ---- Tech ----
  { id: "mech-keyboard", name: "Mechanical Keyboard", price: 119, category: "Tech", color: "#06b6d4", emoji: "⌨️", description: "Hot-swappable switches, PBT keycaps and per-key RGB for a satisfying typing feel.", details: ["Hot-swappable switches", "Per-key RGB", "USB-C and Bluetooth"] },
  { id: "wireless-mouse", name: "Ergonomic Wireless Mouse", price: 49, category: "Tech", color: "#f43f5e", emoji: "🖱️", description: "Six-button mouse with silent clicks, adjustable DPI and a long-lasting rechargeable battery.", details: ["Silent clicks", "Up to 4000 DPI", "70-day battery"] },
  { id: "power-bank", name: "20,000mAh Power Bank", price: 45, category: "Tech", color: "#22c55e", emoji: "🔋", description: "65W USB-C power bank that can charge a phone five times or top up a laptop.", details: ["65W USB-C fast charge", "Two USB-C and one USB-A", "Digital battery display"] },
  { id: "gamepad", name: "Wireless Game Controller", price: 59, category: "Tech", color: "#8b5cf6", emoji: "🎮", description: "Low-latency controller with hall-effect sticks, works on PC, phone and console.", details: ["Hall-effect sticks (no drift)", "Bluetooth and 2.4GHz", "20-hour battery"] },
  { id: "webcam-1080", name: "1080p Streaming Webcam", price: 55, category: "Tech", color: "#0ea5e9", emoji: "📷", description: "Full HD webcam with autofocus, dual microphones and a privacy shutter.", details: ["1080p at 30fps", "Autofocus", "Privacy shutter"] },
  { id: "usbc-hub", name: "7-in-1 USB-C Hub", price: 35, category: "Tech", color: "#14b8a6", emoji: "🔌", description: "Aluminium hub with 4K HDMI, SD and microSD readers, USB ports and 100W pass-through charging.", details: ["4K HDMI output", "100W pass-through", "SD and microSD readers"] },

  // ---- Wearables ----
  { id: "fit-band", name: "Slim Fitness Band", price: 49, category: "Wearables", color: "#ef4444", emoji: "⌚", description: "Lightweight tracker with heart rate, sleep and step tracking and a 14-day battery.", details: ["Heart rate and sleep tracking", "14-day battery", "5ATM water resistant"] },
  { id: "smart-ring", name: "Smart Health Ring", price: 179, category: "Wearables", color: "#6366f1", emoji: "💍", description: "Titanium ring that tracks sleep, readiness and activity without a screen.", details: ["Titanium body", "Sleep and readiness tracking", "5-day battery"] },
  { id: "sport-earclips", name: "Open-Ear Sport Earphones", price: 89, category: "Wearables", color: "#84cc16", emoji: "🏃", description: "Open-ear earphones that keep you aware of traffic while you run or ride.", details: ["Open-ear design", "IP67 sweat and rain proof", "10-hour battery"] },

  // ---- Lifestyle ----
  { id: "insulated-bottle", name: "Insulated Steel Bottle 750ml", price: 29, category: "Lifestyle", color: "#10b981", emoji: "💧", description: "Double-wall stainless steel bottle that keeps drinks cold for 24 hours or hot for 12.", details: ["Cold 24h, hot 12h", "BPA-free", "Fits most cup holders"] },
  { id: "aroma-diffuser", name: "Ultrasonic Aroma Diffuser", price: 32, category: "Lifestyle", color: "#e879f9", emoji: "🌿", description: "Quiet ultrasonic diffuser with a soft night light and auto shut-off.", details: ["300ml tank", "Up to 10 hours of mist", "Auto shut-off"] },
  { id: "travel-backpack", name: "Water-Resistant Backpack 24L", price: 69, category: "Lifestyle", color: "#14b8a6", emoji: "🎒", description: "Everyday pack with a padded 15-inch laptop sleeve and hidden anti-theft pocket.", details: ["24L capacity", "Fits 15-inch laptop", "Water-resistant fabric"] },

  // ---- Gifts ----
  { id: "gift-snack-box", name: "Gourmet Snack Gift Box", price: 34, category: "Gifts", color: "#a16207", emoji: "🍫", description: "Chocolates, nuts and dried fruit in a keepsake box, ready to give.", details: ["12 premium treats", "Reusable box", "Gift note included"] },
  { id: "photo-printer", name: "Pocket Photo Printer", price: 79, category: "Gifts", color: "#fb7185", emoji: "🖨️", description: "Print photos from your phone in seconds on sticky-back paper. Comes with 20 sheets.", details: ["Prints from your phone", "Sticky-back photo paper", "20 sheets included"] },
  { id: "led-night-globe", name: "Moon Night Light", price: 24, category: "Gifts", color: "#f59e0b", emoji: "🌙", description: "3D-printed moon lamp with touch control and 16 colour modes. A gift that suits any room.", details: ["16 colour modes", "Touch control", "USB rechargeable"] },
  { id: "coffee-grinder", name: "Electric Burr Coffee Grinder", price: 54, category: "Gifts", color: "#ec4899", emoji: "☕", description: "Adjustable burr grinder for a consistent grind from espresso to French press.", details: ["Burr grinder", "15 grind settings", "Easy-clean design"] },];
export const products: Product[] = base.map((p) => ({ ...p, image: p.image ?? `/products/${p.id}.jpg` }));