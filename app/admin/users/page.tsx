import { redirect } from "next/navigation";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { masterNav } from "@/lib/dashboard-nav";
import { User } from "@/models/User";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { UserActions } from "@/components/admin/UserActions";

export const instant = false;

async function logoutAction() {
  "use server";
  await clearSessionCookie();
  redirect("/admin");
}

export default async function AdminUsersPage() {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/admin");
  await connectDB();
  const users = await User.find({ role: "user" })
    .select("name email phone isActive createdAt")
    .sort({ createdAt: -1 })
    .lean();

  return (
    <DashboardShell
      title="Master Admin"
      subtitle="Users"
      badge="Master Admin"
      userName={session.name}
      nav={masterNav}
      logoutAction={logoutAction}
    >
      <div className="space-y-6">
        <h2 className="font-[family-name:var(--font-display)] text-3xl text-[var(--gold-soft)]">
          Customers
        </h2>
        <UserActions
          users={users.map((u) => ({
            _id: String(u._id),
            name: u.name,
            email: u.email,
            phone: u.phone || "",
            isActive: u.isActive,
          }))}
        />
      </div>
    </DashboardShell>
  );
}
