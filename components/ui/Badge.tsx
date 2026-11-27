export function Badge({
  children,
  tone = "gold",
}: {
  children: React.ReactNode;
  tone?: "gold" | "muted" | "danger" | "success";
}) {
  const tones = {
    gold: "border-[var(--border-gold)] text-[var(--gold-soft)] bg-[rgba(198,167,94,0.08)]",
    muted: "border-white/10 text-[var(--muted)] bg-white/5",
    danger: "border-[rgba(212,106,106,0.4)] text-[#f0b4b4] bg-[rgba(212,106,106,0.1)]",
    success: "border-[rgba(110,180,120,0.4)] text-[#b6e0bc] bg-[rgba(110,180,120,0.1)]",
  };
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[0.65rem] uppercase tracking-[0.18em] ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
