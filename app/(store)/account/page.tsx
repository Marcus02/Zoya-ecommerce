import Link from "next/link";
import { redirect } from "next/navigation";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { formatINR } from "@/lib/money";
import { Button } from "@/components/ui/Button";

export const instant = false;

async function logoutAction() {
  "use server";
  await clearSessionCookie();
  redirect("/login");
}

export default async function AccountPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  await connectDB();
  const orders = await Order.find({ userId: session.sub }).sort({ createdAt: -1 }).limit(10).lean();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-[var(--gold)]">Account</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl text-[var(--gold-soft)]">
            Hello, {session.name}
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">{session.email}</p>
        </div>
        <form action={logoutAction}>
          <Button type="submit" variant="outline">
            Sign out
          </Button>
        </form>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-[family-name:var(--font-display)] text-2xl text-[var(--gold-soft)]">
            Recent orders
          </h2>
          <Link href="/wishlist" className="text-xs uppercase tracking-[0.16em] text-[var(--gold)]">
            Wishlist
          </Link>
        </div>
        {orders.length === 0 ? (
          <p className="rounded-2xl border border-[var(--border-gold)] p-6 text-[var(--muted)]">
            No orders yet. <Link href="/shop" className="text-[var(--gold-soft)]">Start shopping</Link>
          </p>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <div
                key={String(o._id)}
                className="rounded-2xl border border-[var(--border-gold)] bg-black/35 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[var(--gold-soft)]">Order #{String(o._id).slice(-8)}</p>
                  <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                    {o.orderStatus} · {o.paymentStatus}
                  </p>
                </div>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  {o.items.length} items · {formatINR(o.total)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
