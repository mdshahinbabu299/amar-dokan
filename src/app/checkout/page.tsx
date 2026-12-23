"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart-provider";
import { fmt } from "@/lib/util";

type P = { slug: string; name: string; price: number };

export default function CheckoutPage() {
  const { items, clear } = useCart();
  const router = useRouter();
  const [products, setProducts] = useState<P[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (items.length === 0) return;
    fetch("/api/products?slugs=" + items.map((i) => i.slug).join(","))
      .then((r) => r.json())
      .then((d) => setProducts(Array.isArray(d) ? d : []))
      .catch(() => setProducts([]));
  }, [items]);

  const rows = items
    .map((i) => ({ ...i, product: products.find((p) => p.slug === i.slug) }))
    .filter((r) => r.product);
  const total = rows.reduce((n, r) => n + (r.product?.price || 0) * r.qty, 0);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (phone.replace(/\D/g, "").length < 11) {
      setError("সঠিক ১১ ডিজিটের মোবাইল নাম্বার দিন");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ slug: i.slug, qty: i.qty })),
          customer_name: name,
          phone,
          address,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "অর্ডার নিতে সমস্যা হলো");
        setBusy(false);
        return;
      }
      clear();
      router.push(`/payment/${data.order_number}`);
    } catch {
      setError("নেটওয়ার্ক সমস্যা — আবার চেষ্টা করুন");
      setBusy(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <div className="big">🧾</div>
        চেকআউট করার জন্য কার্টে কিছু নেই।
        <div style={{ marginTop: 14 }}>
          <Link href="/products" className="btn">পণ্য দেখুন</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="section-head"><h1>চেকআউট</h1></div>
      <div className="card form-card">
        <b>অর্ডার সারাংশ</b>
        {rows.map((r) => (
          <div className="cart-row" key={r.slug}>
            <div className="cart-info">
              <b>{r.product?.name}</b>
              <small>{r.qty} × {fmt(r.product?.price || 0)}</small>
            </div>
            <b>{fmt((r.product?.price || 0) * r.qty)}</b>
          </div>
        ))}
        <div className="total-row"><span>মোট</span><span>{fmt(total)}</span></div>

        <form onSubmit={submit}>
          <label className="label" htmlFor="nm">আপনার নাম</label>
          <input id="nm" className="input" value={name} onChange={(e) => setName(e.target.value)} required placeholder="যেমন: রফিক উদ্দিন" />
          <label className="label" htmlFor="ph">মোবাইল নাম্বার</label>
          <input id="ph" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="01XXXXXXXXX" inputMode="tel" />
          <label className="label" htmlFor="ad">ডেলিভারি ঠিকানা</label>
          <textarea id="ad" className="textarea" value={address} onChange={(e) => setAddress(e.target.value)} required placeholder="গ্রাম/রোড, থানা, জেলা" />
          {error && <p className="error-text">{error}</p>}
          <div className="qty-row">
            <button className="btn" disabled={busy}>{busy ? "অর্ডার হচ্ছে…" : "অর্ডার কনফার্ম করুন →"}</button>
            <Link href="/cart">কার্টে ফিরুন</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
