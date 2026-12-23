import Link from "next/link";
import { pool, ensureSchema } from "@/lib/db";
import { ProductCard } from "@/components/product-card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureSchema();
  const { rows } = await pool.query(
    "SELECT slug, name, description, price, emoji, color, stock FROM products WHERE active = true ORDER BY id DESC LIMIT 8"
  );

  return (
    <div>
      <section className="hero">
        <h1>ঘরে বসে কেনাকাটা, <span className="highlight">নিশ্চিন্তে</span></h1>
        <p>
          পছন্দের পণ্য বেছে নিন, অর্ডার করুন — বাকিটা আমরা সামলে নেব। অনলাইন পেমেন্ট ও ক্যাশ অন
          ডেলিভারি, দুটোই আছে।
        </p>
        <div className="hero-actions">
          <Link href="/products" className="btn">কেনাকাটা শুরু করুন →</Link>
        </div>
      </section>

      <section className="features">
        <div className="feature">🚚 <b>দ্রুত ডেলিভারি</b><span>সারা দেশে ২–৫ দিনে পৌঁছে যাবে</span></div>
        <div className="feature">💳 <b>সহজ পেমেন্ট</b><span>bKash · Nagad · কার্ড · COD</span></div>
        <div className="feature">🔄 <b>সহজ রিটার্ন</b><span>৭ দিনের নো-ঝামেলা রিটার্ন</span></div>
      </section>

      <section>
        <div className="section-head">
          <h2>নতুন পণ্য</h2>
          <Link href="/products">সব দেখুন →</Link>
        </div>
        <div className="grid">
          {rows.map((p: any) => (
            <ProductCard key={p.slug} p={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
