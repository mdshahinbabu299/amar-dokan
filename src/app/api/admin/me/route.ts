import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return NextResponse.json({ ok: isAdmin(req) });
}
