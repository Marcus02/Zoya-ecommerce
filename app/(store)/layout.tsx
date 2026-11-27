import { StoreFooter } from "@/components/store/StoreFooter";
import { StoreHeader } from "@/components/store/StoreHeader";

export const instant = false;

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-stage min-h-screen">
      <StoreHeader />
      <div className="mx-auto max-w-7xl px-5 py-8 md:px-8">{children}</div>
      <StoreFooter />
    </div>
  );
}
