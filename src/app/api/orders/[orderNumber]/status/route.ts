import { NextRequest, NextResponse } from "next/server";
import { pool, ensureSchema } from "@/lib/db";
import { isAdmin } from "@/lib/server-auth";
import { ORDER_STATUSES } from "@/lib/util";

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ orderNumber: string }> }) {
  if (!isAdmin(req)) return NextResponse.json({ error: "লগইন দরকার" }, { status: 401 });
  await ensureSchema();

  const { orderNumber } = await params;
  const b = await req.json().catch(() => null);
  const status = String(b?.status || "");

  if (!(ORDER_STATUSES as readonly string[]).includes(status))
    return NextResponse.json({ error: "অজানা স্ট্যাটাস" }, { status: 400 });

  const { rows } = await pool.query(
    "UPDATE orders SET status = $1 WHERE order_number = $2 RETURNING order_number, status",
    [status, orderNumber]
  );
  if (!rows[0]) return NextResponse.json({ error: "অর্ডার নেই" }, { status: 404 });
  return NextResponse.json(rows[0]);
}
