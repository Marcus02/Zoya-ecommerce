import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { formatINR } from "@/lib/money";
import { Badge } from "@/components/ui/Badge";

export const instant = false;

type Props = { searchParams: Promise<{ placed?: string }> };

export default async function OrdersPage({ searchParams }: Props) {
  const session = await getSession();
  if (!session) redirect("/login");
  const sp = await searchParams;

  await connectDB();
  const orders = await Order.find({ userId: session.sub }).sort({ createdAt: -1 }).lean();

  return (
    <div className="space-y-6">
      {sp.placed ? (
        <div className="rounded-2xl border border-[var(--gold)]/40 bg-[rgba(198,167,94,0.08)] p-5 text-[var(--gold-soft)]">
          Order placed successfully. Razorpay online pay comes next — this one uses COD / pay later.
        </div>
      ) : null}
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--gold-soft)]">
        Orders
      </h1>
      <div className="space-y-3">
        {orders.map((o) => (
          <div key={String(o._id)} className="rounded-2xl border border-[var(--border-gold)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[var(--gold-soft)]">#{String(o._id).slice(-8)}</p>
              <Badge>{o.orderStatus}</Badge>
            </div>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {formatINR(o.total)} · {o.paymentMethod.toUpperCase()} · {o.paymentStatus}
            </p>
            <ul className="mt-3 space-y-1 text-sm text-[var(--muted)]">
              {o.items.map((i: { title: string; qty: number }, idx: number) => (
                <li key={idx}>
                  {i.title} × {i.qty}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Link href="/shop" className="text-xs uppercase tracking-[0.16em] text-[var(--gold)]">
        Back to shop
      </Link>
    </div>
  );
}
