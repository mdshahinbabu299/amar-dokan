"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { fmt } from "@/lib/util";

type P = { slug: string; name: string; price: number; emoji: string; color: string; stock: number };

export default function CartPage() {
  const { items, setQty, remove, clear } = useCart();
  const [products, setProducts] = useState<P[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (items.length === 0) {
      setLoading(false);
      return;
    }
    fetch("/api/products?slugs=" + items.map((i) => i.slug).join(","))
      .then((r) => r.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [items]);

  const rows = items
    .map((i) => ({ ...i, product: products.find((p) => p.slug === i.slug) }))
    .filter((r) => r.product);
  const total = rows.reduce((n, r) => n + (r.product?.price || 0) * r.qty, 0);

  return (
    <div>
      <div className="section-head">
        <h1>আপনার কার্ট</h1>
        {rows.length > 0 && <span>{rows.length} টি পণ্য</span>}
      </div>

      {loading ? (
        <p className="empty-state">লোড হচ্ছে…</p>
      ) : rows.length === 0 ? (
        <div className="empty-state">
          <div className="big">🛒</div>
          কার্ট এখন খালি!
          <div style={{ marginTop: 14 }}>
            <Link href="/products" className="btn">কেনাকাটা শুরু করুন</Link>
          </div>
        </div>
      ) : (
        <>
          <div className="card">
            {rows.map((r) => (
              <div className="cart-row" key={r.slug}>
                <div className="cart-emoji" style={{ background: (r.product?.color || "#0f766e") + "18" }}>
                  {r.product?.emoji}
                </div>
                <div className="cart-info">
                  <b>{r.product?.name}</b>
                  <small>{fmt(r.product?.price || 0)} × {r.qty}</small>
                </div>
                <div className="qty-stepper">
                  <button onClick={() => setQty(r.slug, r.qty - 1)}>−</button>
                  <span>{r.qty}</span>
                  <button onClick={() => setQty(r.slug, Math.min(r.product?.stock || 99, r.qty + 1))}>+</button>
                </div>
                <b style={{ minWidth: 72, textAlign: "right" }}>{fmt((r.product?.price || 0) * r.qty)}</b>
                <button className="btn btn-danger" style={{ padding: "6px 12px" }} onClick={() => remove(r.slug)}>✕</button>
              </div>
            ))}
            <div className="total-row">
              <span>মোট</span>
              <span>{fmt(total)}</span>
            </div>
          </div>
          <div className="qty-row" style={{ marginTop: 16 }}>
            <Link href="/checkout" className="btn">চেকআউট করুন →</Link>
            <button className="btn btn-outline-dark" onClick={clear}>কার্ট খালি করুন</button>
          </div>
        </>
      )}
    </div>
  );
}
