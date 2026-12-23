"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { fmt } from "@/lib/util";

type Order = {
  order_number: string;
  customer_name: string;
  total: number;
  status: string;
  payment_status: string;
};

const METHODS = [
  { id: "bkash", label: "bKash", icon: "📱" },
  { id: "nagad", label: "Nagad", icon: "🧾" },
  { id: "card", label: "ডেবিট/ক্রেডিট কার্ড", icon: "💳" },
];

export default function PaymentPage() {
  const params = useParams<{ orderNumber: string }>();
  const orderNumber = params.orderNumber;
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [method, setMethod] = useState("bkash");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/orders/${orderNumber}`)
      .then((r) => r.json())
      .then((d) => {
        setOrder(d.order || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [orderNumber]);

  async function pay() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/payment/mock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_number: orderNumber, method }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "পেমেন্ট ব্যর্থ হয়েছে");
        setBusy(false);
        return;
      }
      router.push(`/orders/${orderNumber}?paid=1`);
    } catch {
      setError("নেটওয়ার্ক সমস্যা — আবার চেষ্টা করুন");
      setBusy(false);
    }
  }

  if (loading) return <p className="empty-state">লোড হচ্ছে…</p>;

  if (!order)
    return (
      <div className="empty-state">
        <div className="big">🔍</div>
        অর্ডার পাওয়া যায়নি।
      </div>
    );

  if (order.payment_status === "paid")
    return (
      <div className="empty-state">
        <div className="big">✅</div>
        এই অর্ডারের পেমেন্ট আগেই সম্পন্ন!
        <div style={{ marginTop: 14 }}>
          <Link href={`/orders/${orderNumber}`} className="btn">অর্ডার দেখুন</Link>
        </div>
      </div>
    );

  return (
    <div>
      <div className="section-head"><h1>পেমেন্ট করুন</h1></div>
      <div className="card form-card">
        <p>
          অর্ডার <b>{order.order_number}</b> — মোট <b className="price">{fmt(order.total)}</b>
        </p>
        <div className="notice">
          🔒 এটা <b>টেস্ট (মক) গেটওয়ে</b> — কোনো আসল টাকা কাটবে না। পরে এখানে AamarPay/SSLCommerz
          বসানো হবে।
        </div>

        <label className="label">পেমেন্ট মাধ্যম</label>
        <div className="pay-methods">
          {METHODS.map((m) => (
            <div
              key={m.id}
              className={"pay-method" + (method === m.id ? " selected" : "")}
              onClick={() => setMethod(m.id)}
            >
              <div style={{ fontSize: 26 }}>{m.icon}</div>
              {m.label}
            </div>
          ))}
        </div>

        {error && <p className="error-text">{error}</p>}
        <button className="btn" style={{ width: "100%", padding: 13 }} onClick={pay} disabled={busy}>
          {busy ? "প্রসেস হচ্ছে…" : "পেমেন্ট সম্পন্ন করুন"}
        </button>
        <p style={{ textAlign: "center", marginTop: 12 }}>
          <Link href={`/orders/${orderNumber}`}>পরে পেমেন্ট করব (COD-এর মতো) →</Link>
        </p>
      </div>
    </div>
  );
}
