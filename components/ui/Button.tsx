import Link from "next/link";

type Variant = "primary" | "ghost" | "outline" | "danger";

const styles: Record<Variant, string> = {
  primary:
    "border border-[rgba(198,167,94,0.55)] bg-[linear-gradient(120deg,#8a6f2e_0%,#c6a75e_45%,#e8d5a3_100%)] text-[#1a1408] hover:brightness-105 shadow-[0_10px_30px_rgba(198,167,94,0.22)]",
  ghost: "border border-transparent text-[var(--gold-soft)] hover:bg-[rgba(198,167,94,0.08)]",
  outline:
    "border border-[var(--border-gold)] text-[var(--gold-soft)] hover:bg-[rgba(198,167,94,0.08)]",
  danger: "border border-[rgba(212,106,106,0.5)] bg-[rgba(212,106,106,0.12)] text-[#f0b4b4]",
};

type ButtonProps = {
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
  href?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
};

export function Button({
  children,
  variant = "primary",
  className = "",
  href,
  type = "button",
  disabled,
  onClick,
}: ButtonProps) {
  const cls = `inline-flex items-center justify-center rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition disabled:opacity-60 ${styles[variant]} ${className}`;
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={cls} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}
