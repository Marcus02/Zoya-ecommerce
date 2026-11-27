import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

type AuthShellProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  badge?: string;
};

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
  badge,
}: AuthShellProps) {
  return (
    <div className="auth-stage relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="auth-orb auth-orb-a" />
        <div className="auth-orb auth-orb-b" />
        <div className="auth-grid" />
        <div className="auth-vignette" />
      </div>

      <div className="absolute right-5 top-5 z-20 md:right-8 md:top-8">
        <ThemeToggle />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center px-5 py-10 md:px-8 lg:px-10">
        <div className="auth-panel grid overflow-hidden rounded-[1.75rem] border border-[var(--border-gold)] bg-[var(--panel-bg)] shadow-[0_30px_80px_rgba(0,0,0,0.18)] backdrop-blur-xl lg:grid-cols-[1.05fr_0.95fr]">
          <aside className="relative hidden border-r border-[var(--border-gold)]/60 p-10 lg:flex lg:flex-col lg:justify-between">
            <Logo />
            <div className="auth-copy space-y-5">
              <p className="text-xs uppercase tracking-[0.35em] text-[var(--gold)]">
                {eyebrow}
              </p>
              <h1 className="font-[family-name:var(--font-display)] text-5xl leading-[1.05] text-[var(--gold-soft)]">
                Crafted for
                <br />
                modern luxury.
              </h1>
              <p className="max-w-sm text-sm leading-relaxed text-[var(--muted)]">
                A black-and-gold marketplace experience with premium motion,
                curated sellers, and seamless checkout.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs uppercase tracking-[0.28em] text-[var(--muted)]">
              <span className="h-px w-8 bg-[var(--gold)]/50" />
              Secure · Elegant · Premium
            </div>
          </aside>

          <section className="relative p-6 sm:p-8 md:p-10">
            <div className="mb-8 flex items-start justify-between gap-4 lg:hidden">
              <Logo size="sm" />
              {badge ? <span className="auth-badge">{badge}</span> : null}
            </div>

            <div className="mb-8 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs uppercase tracking-[0.32em] text-[var(--gold)]">
                  {eyebrow}
                </p>
                {badge ? (
                  <span className="auth-badge hidden lg:inline-flex">{badge}</span>
                ) : null}
              </div>
              <h2 className="font-[family-name:var(--font-display)] text-3xl text-[var(--gold-soft)] sm:text-4xl">
                {title}
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-[var(--muted)]">
                {subtitle}
              </p>
            </div>

            {children}

            {footer ? <div className="mt-8 text-sm text-[var(--muted)]">{footer}</div> : null}
          </section>
        </div>
      </div>
    </div>
  );
}
