import { Suspense } from "react";
import type { Metadata } from "next";
import GradientOrbs from "@/components/ui/GradientOrbs";
import SalesCartClient from "./SalesCartClient";

export const metadata: Metadata = {
  title: "Cart",
  description: "Your Unity package cart.",
};

export default function SalesCartPage() {
  return (
    <div className="relative min-h-screen bg-background dot-bg overflow-hidden">
      <GradientOrbs />
      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <Suspense
          fallback={
            <div className="max-w-2xl mx-auto py-20 text-center text-text-subtle text-sm">
              Loading cart…
            </div>
          }
        >
          <SalesCartClient />
        </Suspense>
      </div>
    </div>
  );
}