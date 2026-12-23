import { NextRequest, NextResponse } from "next/server";
import { pool, ensureSchema } from "@/lib/db";
import { isAdmin } from "@/lib/server-auth";
import { genOrderNumber } from "@/lib/util";

export const dynamic = "force-dynamic";

type IncomingItem = { slug?: unknown; qty?: unknown };

export async function POST(req: NextRequest) {
  await ensureSchema();

  const b = await req.json().catch(() => null);
  if (!b || !Array.isArray(b.items) || b.items.length === 0 || !b.customer_name || !b.phone || !b.address)
    return NextResponse.json({ error: "সব ঘর সঠিকভাবে পূরণ করুন" }, { status: 400 });

  const name = String(b.customer_name).trim();
  const phone = String(b.phone).trim();
  const address = String(b.address).trim();
  if (!name || phone.replace(/\D/g, "").length < 11 || !address)
    return NextResponse.json({ error: "নাম, সঠিক ফোন নাম্বার ও ঠিকানা দিন" }, { status: 400 });

  const items = (b.items as IncomingItem[]).slice(0, 40);
  const slugs = items.map((i) => String(i.slug || ""));

  const { rows: prods } = await pool.query(
    "SELECT id, slug, name, price, stock FROM products WHERE active = true AND slug = ANY($1)",
    [slugs]
  );
  const map = new Map<number | string, { id: number; slug: string; name: string; price: number; stock: number }>(
    prods.map((p: any) => [p.slug, p])
  );

  let total = 0;
  const lines: Array<{ p: { id: number; name: string; price: number }; qty: number }> = [];

  for (const it of items) {
    const p = map.get(String(it.slug || ""));
    const qty = Math.max(1, Math.round(Number(it.qty) || 1));
    if (!p) return NextResponse.json({ error: "একটি পণ্য পাওয়া যায়নি: " + String(it.slug) }, { status: 400 });
    if (p.stock < qty) return NextResponse.json({ error: `${p.name}-এর স্টক যথেষ্ট নেই` }, { status: 400 });
    total += p.price * qty;
    lines.push({ p, qty });
  }

  const orderNumber = genOrderNumber();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      "INSERT INTO orders (order_number, customer_name, phone, address, total) VALUES ($1,$2,$3,$4,$5) RETURNING id",
      [orderNumber, name, phone, address, total]
    );
    const orderId = rows[0].id;
    for (const { p, qty } of lines) {
      await client.query(
        "INSERT INTO order_items (order_id, product_id, product_name, price, qty) VALUES ($1,$2,$3,$4,$5)",
        [orderId, p.id, p.name, p.price, qty]
      );
      await client.query("UPDATE products SET stock = stock - $1 WHERE id = $2", [qty, p.id]);
    }
    await client.query("COMMIT");
    return NextResponse.json({ order_number: orderNumber, total }, { status: 201 });
  } catch {
    await client.query("ROLLBACK");
    return NextResponse.json({ error: "অর্ডার নিতে সমস্যা হলো — আবার চেষ্টা করুন" }, { status: 500 });
  } finally {
    client.release();
  }
}

export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "লগইন দরকার" }, { status: 401 });
  await ensureSchema();

  const { rows } = await pool.query(
    `SELECT o.id, o.order_number, o.customer_name, o.phone, o.total, o.status,
            o.payment_status, o.created_at,
            (SELECT COALESCE(SUM(qty),0)::int FROM order_items oi WHERE oi.order_id = o.id) AS item_count
     FROM orders o ORDER BY o.id DESC LIMIT 100`
  );
  return NextResponse.json(rows);
}
