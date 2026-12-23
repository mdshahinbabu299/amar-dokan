import { NextRequest, NextResponse } from "next/server";
import { adminToken } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => null);
  const password = String(b?.password || "");

  if (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD)
    return NextResponse.json({ error: "ভুল পাসওয়ার্ড" }, { status: 401 });

  const res = NextResponse.json({ ok: true });
  res.cookies.set("ad_token", adminToken(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set("ad_token", "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
