import crypto from "crypto";

// Server-only helpers: admin cookie check (API routes ব্যবহার করে)

export function adminToken(): string {
  return crypto
    .createHash("sha256")
    .update((process.env.ADMIN_PASSWORD || "") + "amar-dokan-salt")
    .digest("hex");
}

export function isAdmin(req: Request): boolean {
  const cookie = req.headers.get("cookie") || "";
  const m = cookie.match(/ad_token=([a-f0-9]{64})/);
  return !!m && m[1] === adminToken();
}
