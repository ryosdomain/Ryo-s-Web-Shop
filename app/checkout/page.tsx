import type { Metadata } from "next";
import CheckoutView from "@/components/CheckoutView";
import { SITE } from "@/config/site";

export const metadata: Metadata = { title: `Checkout · ${SITE.name}` };

export default function CheckoutPage() {
  return (
    <main className="mx-auto px-(--g) pt-28 pb-20" style={{ maxWidth: "calc(var(--w) + 2*var(--g))" }}>
      <CheckoutView />
    </main>
  );
}
