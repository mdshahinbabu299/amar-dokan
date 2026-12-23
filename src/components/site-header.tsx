"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./cart-provider";

export function SiteHeader() {
  const { count } = useCart();
  const path = usePathname();
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="logo">🛍️ আমার দোকান</Link>
        <nav>
          <Link href="/" className={path === "/" ? "active" : ""}>হোম</Link>
          <Link href="/products" className={path.startsWith("/products") ? "active" : ""}>পণ্য</Link>
        </nav>
        <Link href="/cart" className="cart-link">🛒 কার্ট{count > 0 ? ` (${count})` : ""}</Link>
      </div>
    </header>
  );
}
