import { Pool } from "pg";

const g = globalThis as unknown as { __amarDokanPool?: Pool };

export const pool =
  g.__amarDokanPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 3,
  });

g.__amarDokanPool = pool;

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS products (
  id serial PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  price integer NOT NULL,
  emoji text NOT NULL DEFAULT '📦',
  color text NOT NULL DEFAULT '#0f766e',
  stock integer NOT NULL DEFAULT 10,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id serial PRIMARY KEY,
  order_number text UNIQUE NOT NULL,
  customer_name text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  total integer NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  payment_method text,
  payment_status text NOT NULL DEFAULT 'unpaid',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  id serial PRIMARY KEY,
  order_id integer NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id integer REFERENCES products(id),
  product_name text NOT NULL,
  price integer NOT NULL,
  qty integer NOT NULL
);
`;

const DEMO_PRODUCTS: Array<[string, string, string, number, string, string, number]> = [
  ["smart-phone-pro-max", "স্মার্ট ফোন প্রো ম্যাক্স", "৮GB র‍্যাম, ২৫৬GB স্টোরেজ, ১২০Hz AMOLED ডিসপ্লে — দৈনন্দিন ব্যবহারের জন্য পারফেক্ট কম্পানিয়ন।", 34999, "📱", "#0f766e", 12],
  ["wireless-headphone-deluxe", "ওয়্যারলেস হেডফোন ডেলাক্স", "অ্যাক্টিভ নয়েজ ক্যান্সেলেশন আর ৪০ ঘণ্টা ব্যাটারি ব্যাকআপ — গান এখন আরো গভীর।", 3499, "🎧", "#7c3aed", 25],
  ["fitness-smartwatch", "ফিটনেস স্মার্টওয়াচ", "হার্ট রেট, স্লিপ ট্র্যাকিং, ১০+ স্পোর্টস মোড — আপনার হাতের নিলামে ছোট্ট স্বাস্থ্যসহচর।", 2799, "⌚", "#db2777", 18],
  ["powerbank-20000", "২০০০০mAh পাওয়ার ব্যাংক", "দ্রুত চার্জিং, দুইটা আউটপুট পোর্ট — বাইরে থাকলেও ফোন অফ হবে না।", 1899, "🔋", "#ea580c", 30],
  ["bt-speaker", "পোর্টেবল ব্লুটুথ স্পিকার", "ওয়াটার রেসিস্ট্যান্ট, ১২ ঘণ্টা প্লেব্যাক — পিকনিক হোক বা ছাদে আড্ডা, বিট থামবে না।", 1590, "🔊", "#2563eb", 22],
  ["fast-charger-33w", "ফাস্ট চার্জার ৩৩W", "মাত্র ৩০ মিনিটে ৫০% চার্জ — ছোট্ট সাইজে বিশাল শক্তি।", 890, "🔌", "#16a34a", 40],
];

let schemaReady: Promise<void> | null = null;

export function ensureSchema(): Promise<void> {
  if (!schemaReady) schemaReady = initSchema();
  return schemaReady;
}

async function initSchema(): Promise<void> {
  await pool.query(SCHEMA_SQL);
  const { rows } = await pool.query("SELECT COUNT(*)::int AS n FROM products");
  if (rows[0].n === 0) {
    for (const [slug, name, description, price, emoji, color, stock] of DEMO_PRODUCTS) {
      await pool.query(
        "INSERT INTO products (slug, name, description, price, emoji, color, stock) VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (slug) DO NOTHING",
        [slug, name, description, price, emoji, color, stock]
      );
    }
  }
}
