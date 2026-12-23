"use client";

import Link from "next/link";
import { useCart } from "./cart-provider";
import { fmt } from "@/lib/util";

export type ProductView = {
  slug: string;
  name: string;
  description: string;
  price: number;
  emoji: string;
  color: string;
  stock: number;
};

export function ProductCard({ p }: { p: ProductView }) {
  const { add } = useCart();
  return (
    <div className="card product-card">
      <Link href={`/products/${p.slug}`} className="emoji-avatar" style={{ background: p.color + "18" }}>
        <span>{p.emoji}</span>
      </Link>
      <Link href={`/products/${p.slug}`} className="product-name">{p.name}</Link>
      <p className="product-desc">
        {p.description.slice(0, 62)}{p.description.length > 62 ? "…" : ""}
      </p>
      <div className="product-foot">
        <span className="price">{fmt(p.price)}</span>
        <button className="btn" disabled={p.stock <= 0} onClick={() => add(p.slug)}>
          {p.stock > 0 ? "কার্টে যোগ" : "স্টক শেষ"}
        </button>
      </div>
    </div>
  );
}
