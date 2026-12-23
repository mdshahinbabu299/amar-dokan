import { NextRequest, NextResponse } from "next/server";
import { pool, ensureSchema } from "@/lib/db";
import { isAdmin } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdmin(req)) return NextResponse.json({ error: "লগইন দরকার" }, { status: 401 });
  await ensureSchema();

  const { id } = await params;
  const b = await req.json().catch(() => ({}));

  const sets: string[] = [];
  const vals: unknown[] = [];
  for (const key of ["name", "description", "price", "emoji", "color", "stock", "active"]) {
    if (key in b) {
      sets.push(`${key} = $${vals.length + 1}`);
      vals.push(key === "active" ? !!b[key] : b[key]);
    }
  }
  if (sets.length === 0) return NextResponse.json({ error: "বদলানোর কিছু নেই" }, { status: 400 });

  vals.push(id);
  const { rows } = await pool.query(
    `UPDATE products SET ${sets.join(", ")} WHERE id = $${vals.length} RETURNING *`,
    vals
  );
  if (!rows[0]) return NextResponse.json({ error: "পণ্য নেই" }, { status: 404 });
  return NextResponse.json(rows[0]);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdmin(req)) return NextResponse.json({ error: "লগইন দরকার" }, { status: 401 });
  await ensureSchema();

  const { id } = await params;
  await pool.query("DELETE FROM products WHERE id = $1", [id]);
  return NextResponse.json({ ok: true });
}
