export function fmt(n: number): string {
  return "৳" + Number(n || 0).toLocaleString("en-IN");
}

export function genOrderNumber(): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let r = "";
  for (let i = 0; i < 6; i++) r += chars[Math.floor(Math.random() * chars.length)];
  return "AD-" + r;
}

export const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"] as const;

export const STATUS_BN: Record<string, string> = {
  pending: "অর্ডার পেন্ডিং",
  confirmed: "পেমেন্ট সম্পন্ন",
  shipped: "শিপড (পাঠানো হয়েছে)",
  delivered: "ডেলিভারড",
  cancelled: "বাতিল",
};
