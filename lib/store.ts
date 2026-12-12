// ─────────────────────────────────────────────────────────────────
// StayOn — הגדרות חנות
// כל המחירים והפרטים העסקיים במקום אחד. לשינוי מחיר — לערוך כאן בלבד.
// ─────────────────────────────────────────────────────────────────

/** מארזים לצרכנים — המחירים כוללים מע״מ ומשלוח לנקודת חלוקה */
export type PackId = "pack3" | "pack6";

export const RETAIL_PACKS: {
  id: PackId;
  units: number;
  price: number;
  label: string;
  tagline: string;
  badge?: string;
}[] = [
  { id: "pack3", units: 3, price: 79, label: "מארז 3", tagline: "לתיק, לרכב ולבית" },
  { id: "pack6", units: 6, price: 129, label: "מארז 6", tagline: "לכל המשפחה", badge: "הכי משתלם" },
];

export function getPack(id: string) {
  return RETAIL_PACKS.find((p) => p.id === id);
}

/** כמה מארזים אפשר להזמין בהזמנה אחת (מעבר לזה — מחירי עסקים) */
export const MAX_PACKS_PER_ORDER = 5;

/** אפשרויות משלוח — לעדכן מחיר לאחר סגירה מול חברת השילוח */
export type ShippingId = "pickup-point" | "courier" | "self";

export const SHIPPING: {
  id: ShippingId;
  label: string;
  note: string;
  price: number;
  eta: string;
}[] = [
  {
    id: "pickup-point",
    label: "איסוף מנקודת חלוקה",
    note: "לוקר או חנות קרובה אליכם",
    price: 0,
    eta: "2-4 ימי עסקים",
  },
  {
    id: "courier",
    label: "שליח עד הבית",
    note: "מסירה לכתובת שתזינו",
    price: 15,
    eta: "1-3 ימי עסקים",
  },
  {
    id: "self",
    label: "איסוף עצמי",
    note: "הדקל 3, שובה — בתיאום מראש",
    price: 0,
    eta: "בתיאום טלפוני",
  },
];

/** מדרגות כמות לעסקים — המחירים כוללים מע״מ */
export const BUSINESS_TIERS = [
  { units: 30, price: 660 },
  { units: 100, price: 2000 },
  { units: 500, price: 9000 },
  { units: 1000, price: 17000 },
] as const;

/** המחיר הנמוך ביותר ליחידה מבין המדרגות */
export const LOWEST_UNIT_PRICE = Math.min(
  ...BUSINESS_TIERS.map((t) => t.price / t.units)
);

/** תוספת מיתוג ליחידה */
export const BRANDING_PER_UNIT = 5;

/** מדבקת המיתוג והפאה שעליה היא מודבקת (מ״מ) */
export const BRANDING_AREA = {
  boxFace: { width: 78, height: 38 }, // הפאה הריקה של האריזה
  sticker: { width: 50, height: 30 }, // מדבקה 5x3 ס״מ
  ink: "דיו שחור",
} as const;

/** פרטי העסק — מופיעים בדפים המשפטיים ובחשבוניות */
export const BUSINESS = {
  name: "חופית ימית גואטה",
  brand: "StayOn",
  taxId: "315934158",
  address: "הדקל 3, שובה",
  phone: "050-6226569",
  phoneIntl: "972506226569",
  email: "hello@stayon.co.il",
  site: "www.stayon.co.il",
} as const;

export const WHATSAPP = `https://wa.me/${BUSINESS.phoneIntl}`;

/** מע״מ — לתצוגה בלבד; המחירים באתר כוללים מע״מ */
export const VAT_RATE = 0.18;

// ── עזרי חישוב ───────────────────────────────────────────────────

/** תוספת המשלוח (נקודת חלוקה כלולה במחיר המארז) */
export function shippingPrice(shippingId: ShippingId): number {
  return SHIPPING.find((s) => s.id === shippingId)?.price ?? 0;
}

export function orderTotal(packId: PackId, qty: number, shippingId: ShippingId): number {
  const pack = getPack(packId);
  if (!pack) return 0;
  return pack.price * qty + shippingPrice(shippingId);
}

export function formatILS(amount: number): string {
  return `₪${amount.toLocaleString("he-IL")}`;
}
