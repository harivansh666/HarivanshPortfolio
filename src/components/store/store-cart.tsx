"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type StoreCartLine = {
  id: string;
  slug: string;
  title: string;
  priceCents: number;
  currency: string;
  image: string | null;
  checkoutUrl: string | null;
  downloadUrl: string | null;
};

const STORAGE_KEY = "pd-unity-store-cart";

type StoreCartContextValue = {
  lines: StoreCartLine[];
  hydrated: boolean;
  addLine: (line: StoreCartLine) => void;
  removeLine: (id: string) => void;
  /** Remove several lines at once (e.g. after Stripe checkout). */
  removeLines: (ids: string[]) => void;
  clear: () => void;
  hasLine: (id: string) => boolean;
  /** Sum when all lines share the same currency; otherwise null */
  subtotalCents: number | null;
  dominantCurrency: string;
};

const StoreCartContext = createContext<StoreCartContextValue | null>(null);

export function StoreCartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<StoreCartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoreCartLine[];
        if (Array.isArray(parsed)) setLines(parsed);
      }
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  const addLine = useCallback((line: StoreCartLine) => {
    setLines((prev) => {
      if (prev.some((l) => l.id === line.id)) return prev;
      return [...prev, line];
    });
  }, []);

  const removeLine = useCallback((id: string) => {
    setLines((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const removeLines = useCallback((ids: string[]) => {
    const set = new Set(ids);
    setLines((prev) => prev.filter((l) => !set.has(l.id)));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const hasLine = useCallback(
    (id: string) => lines.some((l) => l.id === id),
    [lines]
  );

  const { subtotalCents, dominantCurrency } = useMemo(() => {
    if (lines.length === 0) {
      return { subtotalCents: 0 as number | null, dominantCurrency: "USD" };
    }
    const cur = lines[0]!.currency;
    const same = lines.every((l) => l.currency === cur);
    if (!same) {
      return { subtotalCents: null, dominantCurrency: "USD" };
    }
    return {
      subtotalCents: lines.reduce((s, l) => s + l.priceCents, 0),
      dominantCurrency: cur,
    };
  }, [lines]);

  const value = useMemo(
    () => ({
      lines,
      hydrated,
      addLine,
      removeLine,
      removeLines,
      clear,
      hasLine,
      subtotalCents,
      dominantCurrency,
    }),
    [lines, hydrated, addLine, removeLine, removeLines, clear, hasLine, subtotalCents, dominantCurrency]
  );

  return <StoreCartContext.Provider value={value}>{children}</StoreCartContext.Provider>;
}

export function useStoreCart() {
  const ctx = useContext(StoreCartContext);
  if (!ctx) {
    throw new Error("useStoreCart must be used within StoreCartProvider");
  }
  return ctx;
}
