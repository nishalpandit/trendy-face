export type Category = "Xpress" | "Premium" | "Prestige" | "Signature";

export const CATEGORY: Record<Category, { color: string; line: string }> = {
  Xpress: { color: "#1f5cb8", line: "Quick, precise care that fits between appointments." },
  Premium: { color: "#b91c66", line: "Elevated hair and skin services with unhurried detail." },
  Prestige: { color: "#4a1f7a", line: "Advanced treatments in a more private setting." },
  Signature: { color: "#145239", line: "The fullest TrendyFace ritual, from arrival to finish." },
};

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export const clock = (m: number) => {
  const h = Math.floor(m / 60);
  return `${((h + 11) % 12) + 1}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

export const prettyDate = (iso: string, long = false) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-IN", {
    weekday: long ? "long" : "short",
    day: "numeric",
    month: long ? "long" : "short",
    year: long ? "numeric" : undefined,
    timeZone: "UTC",
  });

/** Salons run on India Standard Time regardless of where the browser is. */
export const nowIST = () => {
  const d = new Date(Date.now() + 330 * 60_000);
  return { date: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
};

export const addDays = (iso: string, n: number) => {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export const BOOKING_WINDOW_DAYS = 30;

export const DEMO_LOCATION = { lat: 12.9719, lng: 77.6412, label: "Indiranagar, Bengaluru (preview location)" };

export type SalonSummary = {
  id: number;
  slug: string;
  name: string;
  category: Category;
  address: string;
  lat: number;
  lng: number;
  photos: string[];
  distance: number;
  rating: number;
  reviewCount: number;
  services: string[];
  fromPrice: number;
  slotDate: string | null;
  slots: number[];
};
