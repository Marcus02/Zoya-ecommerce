type LogoProps = {
  className?: string;
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
};

const sizes = {
  sm: "h-9 w-9",
  md: "h-12 w-12",
  lg: "h-16 w-16",
};

export function Logo({
  className = "",
  showWordmark = true,
  size = "md",
}: LogoProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div
        className={`${sizes[size]} relative grid place-items-center rounded-full border border-[var(--gold)]/50 bg-[radial-gradient(circle_at_30%_30%,#2a2110_0%,#0a0a0a_70%)] shadow-[0_0_24px_rgba(198,167,94,0.25)]`}
        aria-hidden
      >
        <svg viewBox="0 0 64 64" className="h-[62%] w-[62%]">
          <defs>
            <linearGradient id="zoyaGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F2E2B4" />
              <stop offset="45%" stopColor="#C6A75E" />
              <stop offset="100%" stopColor="#8A6F2E" />
            </linearGradient>
          </defs>
          <path
            d="M18 14h28l-14 18 14 18H18l14-18L18 14z"
            fill="none"
            stroke="url(#zoyaGold)"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="32" r="3.2" fill="url(#zoyaGold)" />
        </svg>
      </div>
      {showWordmark ? (
        <div className="leading-none">
          <p className="font-[family-name:var(--font-display)] text-[1.55rem] tracking-[0.18em] text-[var(--gold-soft)]">
            ZOYA
          </p>
          <p className="mt-1 text-[0.65rem] uppercase tracking-[0.35em] text-[var(--muted)]">
            Maison
          </p>
        </div>
      ) : null}
    </div>
  );
}
