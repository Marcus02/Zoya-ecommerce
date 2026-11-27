import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export type DashNavItem = {
  label: string;
  href: string;
  group?: string;
};

type DashboardShellProps = {
  title: string;
  subtitle: string;
  badge: string;
  userName: string;
  nav: DashNavItem[];
  logoutAction: () => Promise<void>;
  children: React.ReactNode;
};

export function DashboardShell({
  title,
  subtitle,
  badge,
  userName,
  nav,
  logoutAction,
  children,
}: DashboardShellProps) {
  const groups = nav.reduce<Record<string, DashNavItem[]>>((acc, item) => {
    const key = item.group || "Menu";
    acc[key] = acc[key] || [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <div className="auth-stage min-h-screen">
      <aside className="z-40 border-b border-[var(--border-gold)] bg-[var(--header-bg)] p-5 backdrop-blur-xl lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-[260px] lg:flex-col lg:border-b-0 lg:border-r">
        <div className="shrink-0">
          <div className="flex items-start justify-between gap-3">
            <Logo size="sm" />
            <ThemeToggle />
          </div>
          <div className="mt-6 space-y-1">
            <span className="auth-badge">{badge}</span>
            <h1 className="font-[family-name:var(--font-display)] text-2xl text-[var(--gold-soft)]">
              {title}
            </h1>
            <p className="text-xs text-[var(--muted)]">{subtitle}</p>
          </div>
        </div>

        <nav className="mt-8 space-y-5 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-1">
          {Object.entries(groups).map(([group, items]) => (
            <div key={group}>
              <p className="mb-2 text-[0.65rem] uppercase tracking-[0.28em] text-[var(--gold)]/70">
                {group}
              </p>
              <ul className="space-y-1">
                {items.map((item) => (
                  <li key={item.href + item.label}>
                    <Link
                      href={item.href}
                      className="block rounded-lg px-3 py-2 text-sm text-[var(--muted)] transition hover:bg-[rgba(198,167,94,0.08)] hover:text-[var(--gold-soft)]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="mt-8 shrink-0 border-t border-[var(--border-gold)] pt-5 lg:mt-auto">
          <p className="text-sm text-[var(--gold-soft)]">{userName}</p>
          <form action={logoutAction} className="mt-3">
            <button
              type="submit"
              className="text-xs uppercase tracking-[0.2em] text-[var(--muted)] hover:text-[var(--gold)]"
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <main className="p-5 md:p-8 lg:ml-[260px]">{children}</main>
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border-gold)] bg-black/45 p-5 backdrop-blur transition hover:-translate-y-0.5 hover:border-[rgba(198,167,94,0.5)]">
      <p className="text-[0.65rem] uppercase tracking-[0.22em] text-[var(--muted)]">
        {label}
      </p>
      <p className="mt-3 font-[family-name:var(--font-display)] text-3xl text-[var(--gold-soft)]">
        {value}
      </p>
      {hint ? <p className="mt-2 text-xs text-[var(--muted)]">{hint}</p> : null}
    </div>
  );
}

export function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[var(--border-gold)] bg-black/40 p-5 backdrop-blur md:p-6">
      <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--gold-soft)]">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}
