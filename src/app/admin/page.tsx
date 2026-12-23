"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { fmt, STATUS_BN } from "@/lib/util";

type Order = {
  id: number;
  order_number: string;
  customer_name: string;
  phone: string;
  total: number;
  status: string;
  payment_status: string;
  created_at: string;
  item_count: number;
};

type Product = {
  id: number;
  slug: string;
  name: string;
  description: string;
  price: number;
  emoji: string;
  color: string;
  stock: number;
  active: boolean;
};

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
const EMOJIS = ["📦", "📱", "🎧", "⌚", "🔋", "🔊", "🔌", "👕", "👟", "🧴", "🎁", "💻"];
const COLORS = ["#0f766e", "#7c3aed", "#db2777", "#ea580c", "#2563eb", "#16a34a", "#d97706", "#dc2626"];

type FormState = {
  id?: number;
  name: string;
  description: string;
  price: number | string;
  emoji: string;
  color: string;
  stock: number | string;
};

const EMPTY_FORM: FormState = { name: "", description: "", price: "", emoji: "📦", color: "#0f766e", stock: 10 };

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState<"orders" | "products">("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<FormState>({ ...EMPTY_FORM });
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const [o, p] = await Promise.all([
      fetch("/api/orders").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/products?all=1").then((r) => (r.ok ? r.json() : [])),
    ]);
    setOrders(Array.isArray(o) ? o : []);
    setProducts(Array.isArray(p) ? p : []);
  }, []);

  useEffect(() => {
    fetch("/api/admin/me")
      .then((r) => r.json())
      .then((d) => setAuthed(!!d.ok))
      .catch(() => setAuthed(false));
  }, []);

  useEffect(() => {
    if (authed) load();
  }, [authed, load]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) setAuthed(true);
    else setLoginError("ভুল পাসওয়ার্ড!");
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthed(false);
  }

  async function setStatus(orderNumber: string, status: string) {
    await fetch(`/api/orders/${orderNumber}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const editing = !!form.id;
    const res = await fetch(editing ? `/api/products/${form.id}` : "/api/products", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const d = await res.json();
    if (!res.ok) {
      setMsg(d.error || "সমস্যা হলো");
      return;
    }
    setMsg(editing ? "✓ পণ্য আপডেট হয়েছে" : "✓ নতুন পণ্য যোগ হয়েছে");
    setForm({ ...EMPTY_FORM });
    load();
  }

  async function del(id: number) {
    if (!window.confirm("এই পণ্যটা মুছে ফেলবেন?")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    load();
  }

  if (authed === null) return <p className="empty-state">লোড হচ্ছে…</p>;

  if (!authed)
    return (
      <div className="empty-state" style={{ maxWidth: 380, margin: "60px auto" }}>
        <div className="big">🔐</div>
        <h1 style={{ fontSize: 20 }}>অ্যাডমিন লগইন</h1>
        <form onSubmit={login}>
          <input
            className="input"
            type="password"
            placeholder="অ্যাডমিন পাসওয়ার্ড"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ marginTop: 10 }}
          />
          {loginError && <p className="error-text">{loginError}</p>}
          <button className="btn" style={{ width: "100%", marginTop: 10 }}>প্রবেশ করুন</button>
        </form>
      </div>
    );

  return (
    <div>
      <div className="section-head">
        <h1>অ্যাডমিন প্যানেল</h1>
        <button className="btn btn-outline-dark" onClick={logout}>লগআউট</button>
      </div>

      <div className="tabs">
        <button className={"tab" + (tab === "orders" ? " active" : "")} onClick={() => setTab("orders")}>
          📦 অর্ডার ({orders.length})
        </button>
        <button className={"tab" + (tab === "products" ? " active" : "")} onClick={() => setTab("products")}>
          🏷️ পণ্য ({products.length})
        </button>
      </div>

      {tab === "orders" && (
        <div className="card" style={{ overflowX: "auto" }}>
          {orders.length === 0 ? (
            <p className="empty-state">এখনো কোনো অর্ডার আসেনি।</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>নাম্বার</th><th>কাস্টমার</th><th>ফোন</th><th>পণ্য</th><th>মোট</th><th>পেমেন্ট</th><th>স্ট্যাটাস</th><th></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.order_number}>
                    <td><b>{o.order_number}</b></td>
                    <td>{o.customer_name}</td>
                    <td>{o.phone}</td>
                    <td>{o.item_count} টি</td>
                    <td>{fmt(o.total)}</td>
                    <td>{o.payment_status === "paid" ? "✅ পরিশোধিত" : "⏳ অপরিশোধিত"}</td>
                    <td>
                      <select
                        className="input"
                        style={{ padding: "5px 8px" }}
                        value={o.status}
                        onChange={(e) => setStatus(o.order_number, e.target.value)}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{STATUS_BN[s]}</option>
                        ))}
                      </select>
                    </td>
                    <td><Link href={`/orders/${o.order_number}`}>দেখুন</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "products" && (
        <>
          <div className="card form-card" style={{ marginBottom: 16 }}>
            <b>{form.id ? "✏️ পণ্য এডিট করুন" : "➕ নতুন পণ্য যোগ করুন"}</b>
            {msg && <div className="notice green">{msg}</div>}
            <form onSubmit={saveProduct}>
              <div className="form-grid">
                <div className="full">
                  <label className="label">নাম</label>
                  <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="পণ্যের নাম" />
                </div>
                <div>
                  <label className="label">দাম (৳)</label>
                  <input className="input" type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required placeholder="999" />
                </div>
                <div>
                  <label className="label">স্টক</label>
                  <input className="input" type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
                </div>
                <div>
                  <label className="label">ইমোজি</label>
                  <select className="input" value={form.emoji} onChange={(e) => setForm({ ...form, emoji: e.target.value })}>
                    {EMOJIS.map((em) => <option key={em} value={em}>{em}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">রং</label>
                  <select className="input" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })}>
                    {COLORS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="full">
                  <label className="label">বিবরণ</label>
                  <textarea className="textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="পণ্যের সংক্ষিপ্ত বিবরণ" />
                </div>
              </div>
              <div className="qty-row">
                <button className="btn">{form.id ? "আপডেট করুন" : "যোগ করুন"}</button>
                {form.id && <button type="button" className="btn btn-outline-dark" onClick={() => setForm({ ...EMPTY_FORM })}>বাতিল</button>}
              </div>
            </form>
          </div>

          <div className="card" style={{ overflowX: "auto" }}>
            {products.length === 0 ? (
              <p className="empty-state">কোনো পণ্য নেই।</p>
            ) : (
              <table className="table">
                <thead>
                  <tr><th></th><th>নাম</th><th>দাম</th><th>স্টক</th><th>অবস্থা</th><th></th></tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td style={{ fontSize: 24 }}>{p.emoji}</td>
                      <td><b>{p.name}</b><br /><small style={{ color: "var(--muted)" }}>{p.slug}</small></td>
                      <td>{fmt(p.price)}</td>
                      <td>{p.stock}</td>
                      <td>{p.active ? "✅ চালু" : "⛔ বন্ধ"}</td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        <button
                          className="btn btn-outline-dark"
                          style={{ padding: "4px 10px", marginRight: 6 }}
                          onClick={() =>
                            setForm({
                              id: p.id, name: p.name, description: p.description,
                              price: p.price, emoji: p.emoji, color: p.color, stock: p.stock,
                            })
                          }
                        >
                          এডিট
                        </button>
                        <button className="btn btn-danger" style={{ padding: "4px 10px" }} onClick={() => del(p.id)}>মুছুন</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
