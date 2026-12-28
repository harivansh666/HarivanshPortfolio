import { Suspense } from "react";
import type { Metadata } from "next";
import GradientOrbs from "@/components/ui/GradientOrbs";
import SalesSuccessClient from "./SalesSuccessClient";

export const metadata: Metadata = {
  title: "Order complete",
  robots: { index: false, follow: false },
};

export default function SalesSuccessPage() {
  return (
    <div className="relative min-h-screen bg-background dot-bg overflow-hidden">
      <GradientOrbs />
      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <Suspense
          fallback={
            <div className="max-w-lg mx-auto py-24 text-center text-text-subtle text-sm">
              Loading…
            </div>
          }
        >
          <SalesSuccessClient />
        </Suspense>
      </div>
    </div>
  );
}
