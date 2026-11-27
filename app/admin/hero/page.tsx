import { redirect } from "next/navigation";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { masterNav } from "@/lib/dashboard-nav";
import { HeroSlide } from "@/models/HeroSlide";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { HeroManager } from "@/components/admin/HeroManager";

export const instant = false;

async function logoutAction() {
  "use server";
  await clearSessionCookie();
  redirect("/admin");
}

export default async function AdminHeroPage() {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/admin");
  await connectDB();
  const slides = await HeroSlide.find().sort({ sortOrder: 1, createdAt: -1 }).lean();

  return (
    <DashboardShell
      title="Master Admin"
      subtitle="Homepage hero"
      badge="Master Admin"
      userName={session.name}
      nav={masterNav}
      logoutAction={logoutAction}
    >
      <div className="space-y-6">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-3xl text-[var(--gold-soft)]">
            Hero carousel
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            These images rotate every 2 seconds on the homepage hero background.
          </p>
        </div>
        <HeroManager
          initial={slides.map((s) => ({
            _id: String(s._id),
            image: s.image,
            title: s.title,
            subtitle: s.subtitle,
            isActive: s.isActive,
            sortOrder: s.sortOrder,
          }))}
        />
      </div>
    </DashboardShell>
  );
}
