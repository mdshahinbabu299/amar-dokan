import { NextRequest, NextResponse } from "next/server";
import { pool, ensureSchema } from "@/lib/db";
import { isAdmin } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  await ensureSchema();
  const sp = req.nextUrl.searchParams;
  const slugs = sp.get("slugs");

  if (slugs !== null) {
    const list = slugs.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 60);
    if (list.length === 0) return NextResponse.json([]);
    const { rows } = await pool.query(
      "SELECT slug, name, description, price, emoji, color, stock FROM products WHERE active = true AND slug = ANY($1)",
      [list]
    );
    return NextResponse.json(rows);
  }

  if (isAdmin(req)) {
    const { rows } = await pool.query(
      "SELECT id, slug, name, description, price, emoji, color, stock, active FROM products ORDER BY id DESC"
    );
    return NextResponse.json(rows);
  }

  const { rows } = await pool.query(
    "SELECT slug, name, description, price, emoji, color, stock FROM products WHERE active = true ORDER BY id DESC"
  );
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "লগইন দরকার" }, { status: 401 });
  await ensureSchema();

  const b = await req.json().catch(() => null);
  if (!b || !b.name || !b.price)
    return NextResponse.json({ error: "নাম ও দাম দরকার" }, { status: 400 });

  const slug =
    (typeof b.slug === "string" && b.slug.trim()) || "product-" + Date.now().toString(36);

  try {
    const { rows } = await pool.query(
      "INSERT INTO products (slug, name, description, price, emoji, color, stock) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *",
      [
        slug,
        String(b.name),
        String(b.description || ""),
        Math.max(0, Math.round(Number(b.price) || 0)),
        String(b.emoji || "📦"),
        String(b.color || "#0f766e"),
        Math.max(0, Math.round(Number(b.stock ?? 10))),
      ]
    );
    return NextResponse.json(rows[0], { status: 201 });
  } catch {
    return NextResponse.json({ error: "এই slug আগে থেকেই আছে — অন্যটা দিন" }, { status: 400 });
  }
}
