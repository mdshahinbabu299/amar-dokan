import { NextRequest, NextResponse } from "next/server";
import { pool, ensureSchema } from "@/lib/db";

export const dynamic = "force-dynamic";

// মক পেমেন্ট গেটওয়ে — শেখার জন্য সিমুলেশন।
// পরে এখানে AamarPay/SSLCommerz-এর আসল কল বসবে (PaymentProvider প্যাটার্ন)।

const METHODS = ["bkash", "nagad", "card"];

export async function POST(req: NextRequest) {
  await ensureSchema();

  const b = await req.json().catch(() => null);
  const orderNumber = String(b?.order_number || "");
  const method = String(b?.method || "");

  if (!orderNumber || !METHODS.includes(method))
    return NextResponse.json({ error: "অর্ডার নাম্বার ও সঠিক মাধ্যম দিন" }, { status: 400 });

  const { rows } = await pool.query("SELECT id, payment_status, total FROM orders WHERE order_number = $1", [orderNumber]);
  if (!rows[0]) return NextResponse.json({ error: "অর্ডার নেই" }, { status: 404 });
  if (rows[0].payment_status === "paid")
    return NextResponse.json({ error: "পেমেন্ট আগেই হয়ে গেছে" }, { status: 400 });

  // সিমুলেশন: ৯৫% সফল (শেখার জন্য ব্যর্থতাও দেখা যাক!)
  const success = Math.random() > 0.05;
  if (!success)
    return NextResponse.json({ error: "গেটওয়ে সাড়েনি — আবার চেষ্টা করুন (সিমুলেশন)" }, { status: 402 });

  const { rows: updated } = await pool.query(
    "UPDATE orders SET payment_status = 'paid', payment_method = $1, status = 'confirmed' WHERE order_number = $2 RETURNING order_number, status, payment_status",
    [method, orderNumber]
  );
  return NextResponse.json({ ok: true, order: updated[0] });
}
