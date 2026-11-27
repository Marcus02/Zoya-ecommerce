type Props = { params: Promise<{ slug: string }> };

const copy: Record<string, { title: string; body: string }> = {
  shipping: {
    title: "Shipping",
    body: "Orders are processed within 2–4 business days. Free shipping over ₹1999. Tracking shared once shipped.",
  },
  returns: {
    title: "Returns",
    body: "Returns accepted within 7 days for unused items in original condition. Contact support to start a return.",
  },
  privacy: {
    title: "Privacy",
    body: "We store account, order, and address data securely to fulfill purchases. We never sell your personal data.",
  },
  terms: {
    title: "Terms",
    body: "By shopping at Zoya you agree to our marketplace terms, seller policies, and applicable Indian consumer law.",
  },
};

export default async function PolicyPage({ params }: Props) {
  const { slug } = await params;
  const page = copy[slug] || { title: "Policy", body: "Content coming soon." };
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--gold-soft)]">
        {page.title}
      </h1>
      <p className="leading-relaxed text-[var(--muted)]">{page.body}</p>
    </div>
  );
}
