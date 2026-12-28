"use client";

import { ShoppingCart } from "lucide-react";
import toast from "react-hot-toast";
import type { StoreCartLine } from "./store-cart";
import { useStoreCart } from "./store-cart";

interface AddToCartButtonProps {
  line: StoreCartLine;
  className?: string;
  size?: "sm" | "md";
}

export default function AddToCartButton({ line, className = "", size = "md" }: AddToCartButtonProps) {
  const { addLine, hasLine } = useStoreCart();
  const inCart = hasLine(line.id);

  const py = size === "sm" ? "py-2 px-3 text-xs" : "py-2.5 px-4 text-sm";

  return (
    <button
      type="button"
      disabled={inCart}
      onClick={() => {
        if (hasLine(line.id)) {
          toast.error("Already in cart");
          return;
        }
        addLine(line);
        toast.success("Added to cart");
      }}
      className={`inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all border ${py} ${
        inCart
          ? "border-border bg-surface-3 text-text-subtle cursor-default"
          : "border-accent/40 bg-accent/10 text-accent-light hover:bg-accent/20 hover:border-accent/60"
      } ${className}`}
    >
      <ShoppingCart size={size === "sm" ? 14 : 16} />
      {inCart ? "In cart" : "Add to cart"}
    </button>
  );
}
