import { pool, ensureSchema } from "@/lib/db";
import { fmt, STATUS_BN } from "@/lib/util";

export const dynamic = "force-dynamic";

export const metadata = { title: "অর্ডারের অবস্থা — আমার দোকান" };

const STEPS = ["pending", "confirmed", "shipped", "delivered"];

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ paid?: string }>;
}) {
  const { orderNumber } = await params;
  const { paid } = await searchParams;
  await ensureSchema();

  const { rows } = await pool.query("SELECT * FROM orders WHERE order_number = $1", [orderNumber]);
  if (!rows[0])
    return (
      <div className="empty-state">
        <div className="big">🔍</div>
        &quot;{orderNumber}&quot; নাম্বারে কোনো অর্ডার পাওয়া যায়নি।
      </div>
    );

  const o = rows[0];
  const { rows: items } = await pool.query(
    "SELECT product_name, price, qty FROM order_items WHERE order_id = $1",
    [o.id]
  );

  const currentIdx = STEPS.indexOf(o.status);
  const cancelled = o.status === "cancelled";

  return (
    <div>
      <div className="section-head">
        <h1>অর্ডার {o.order_number}</h1>
        <span>{new Date(o.created_at).toLocaleDateString("bn-BD")}</span>
      </div>

      {paid === "1" && (
        <div className="notice green">🎉 পেমেন্ট সফল! আপনার অর্ডার নিশ্চিত হয়েছে।</div>
      )}
      {cancelled && <div className="notice">😢 এই অর্ডারটা বাতিল করা হয়েছে।</div>}

      {!cancelled && (
        <div className="timeline">
          {STEPS.map((s, i) => (
            <div
              key={s}
              className={
                "timeline-step" +
                (i < currentIdx ? " done" : "") +
                (i === currentIdx ? " current" : "")
              }
            >
              {STATUS_BN[s]}
            </div>
          ))}
        </div>
      )}

      <div className="order-meta">
        <div className="card"><b>কাস্টমার</b>{o.customer_name}</div>
        <div className="card"><b>ফোন</b>{o.phone}</div>
        <div className="card"><b>ঠিকানা</b>{o.address}</div>
        <div className="card">
          <b>পেমেন্ট</b>
          {o.payment_status === "paid"
            ? `পরিশোধিত (${o.payment_method || ""})`
            : "অপরিশোধিত"}
        </div>
      </div>

      <div className="card">
        <b>পণ্যসমূহ</b>
        {items.map((it: any) => (
          <div className="cart-row" key={it.id}>
            <div className="cart-info">
              <b>{it.product_name}</b>
              <small>{fmt(it.price)} × {it.qty}</small>
            </div>
            <b>{fmt(it.price * it.qty)}</b>
          </div>
        ))}
        <div className="total-row"><span>মোট</span><span>{fmt(o.total)}</span></div>
      </div>

      <p style={{ marginTop: 16, fontSize: 14 }}>
        বর্তমান অবস্থা: <b>{STATUS_BN[o.status] || o.status}</b> ·{" "}
        <a href={`/orders/${o.orderNumber ?? orderNumber}`}>🔄 রিফ্রেশ</a>
      </p>
    </div>
  );
}
