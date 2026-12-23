import { pool, ensureSchema } from "@/lib/db";
import { ProductCard } from "@/components/product-card";

export const dynamic = "force-dynamic";

export const metadata = { title: "সব পণ্য — আমার দোকান" };

export default async function ProductsPage() {
  await ensureSchema();
  const { rows } = await pool.query(
    "SELECT slug, name, description, price, emoji, color, stock FROM products WHERE active = true ORDER BY id DESC"
  );

  return (
    <div>
      <div className="section-head">
        <h1>সব পণ্য</h1>
        <span>{rows.length} টি পণ্য</span>
      </div>
      <div className="grid">
        {rows.map((p: any) => (
          <ProductCard key={p.slug} p={p} />
        ))}
      </div>
    </div>
  );
}
