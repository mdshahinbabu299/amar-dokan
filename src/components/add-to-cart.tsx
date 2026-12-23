"use client";

import { useState } from "react";
import { useCart } from "./cart-provider";

export function AddToCart({ slug, stock }: { slug: string; stock: number }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (stock <= 0) return <button className="btn" disabled>স্টক শেষ</button>;

  return (
    <div className="qty-row">
      <div className="qty-stepper">
        <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="কমান">−</button>
        <span>{qty}</span>
        <button onClick={() => setQty(Math.min(stock, qty + 1))} aria-label="বাড়ান">+</button>
      </div>
      <button
        className="btn"
        onClick={() => {
          add(slug, qty);
          setAdded(true);
        }}
      >
        কার্টে যোগ করুন
      </button>
      {added && <span className="added-note">✓ যোগ হয়েছে!</span>}
    </div>
  );
}
