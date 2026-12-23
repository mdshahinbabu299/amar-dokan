import { NextRequest, NextResponse } from "next/server";
import { pool, ensureSchema } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ orderNumber: string }> }) {
  await ensureSchema();
  const { orderNumber } = await params;

  const { rows } = await pool.query("SELECT * FROM orders WHERE order_number = $1", [orderNumber]);
  if (!rows[0]) return NextResponse.json({ error: "অর্ডার নেই" }, { status: 404 });

  const { rows: items } = await pool.query(
    "SELECT id, product_name, price, qty FROM order_items WHERE order_id = $1 ORDER BY id",
    [rows[0].id]
  );

  return NextResponse.json({ order: rows[0], items });
}
