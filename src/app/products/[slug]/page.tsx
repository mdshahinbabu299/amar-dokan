import Link from "next/link";
import { notFound } from "next/navigation";
import { pool, ensureSchema } from "@/lib/db";
import { AddToCart } from "@/components/add-to-cart";
import { fmt } from "@/lib/util";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await ensureSchema();
  const { rows } = await pool.query(
    "SELECT slug, name, description, price, emoji, color, stock FROM products WHERE slug = $1 AND active = true",
    [slug]
  );
  if (!rows[0]) notFound();
  const p = rows[0];

  return (
    <div className="product-detail">
      <div className="emoji-avatar big" style={{ background: p.color + "18" }}>{p.emoji}</div>
      <div>
        <h1>{p.name}</h1>
        <p className="price big">{fmt(p.price)}</p>
        <p className="desc">{p.description}</p>
        <AddToCart slug={p.slug} stock={p.stock} />
        <p className="stock-note">{p.stock > 0 ? `স্টকে আছে: ${p.stock} টি` : "স্টক শেষ — দুঃখিত!"}</p>
        <Link href="/products" className="back-link">← সব পণ্যে ফিরে যান</Link>
      </div>
    </div>
  );
}
