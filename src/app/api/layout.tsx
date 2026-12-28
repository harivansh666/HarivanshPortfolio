/** Force all `/api/*` routes to handle POST/PUT/DELETE at runtime (avoids static “GET-only” optimization → 405 on mutations). */
export const dynamic = "force-dynamic";

export default function ApiLayout({ children }: { children: React.ReactNode }) {
  return children;
}
