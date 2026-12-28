const API_VERSION = "2025-01-01";

export type CashfreeEnv = "sandbox" | "production";

export function getCashfreeEnv(): CashfreeEnv {
  const raw = process.env.CASHFREE_ENV?.toLowerCase().trim();
  return raw === "production" ? "production" : "sandbox";
}

export function getCashfreeBaseUrl(): string {
  return getCashfreeEnv() === "production"
    ? "https://api.cashfree.com/pg"
    : "https://sandbox.cashfree.com/pg";
}

export function getCashfreeCredentials(): { appId: string; secret: string } | null {
  const appId = process.env.CASHFREE_APP_ID?.trim();
  const secret = process.env.CASHFREE_SECRET_KEY?.trim();
  if (!appId || !secret) return null;
  return { appId, secret };
}

export function cashfreeConfigured(): boolean {
  return Boolean(getCashfreeCredentials());
}

function cfHeaders(): Record<string, string> {
  const c = getCashfreeCredentials();
  if (!c) throw new Error("Cashfree not configured");
  return {
    "x-client-id": c.appId,
    "x-client-secret": c.secret,
    "x-api-version": API_VERSION,
    Accept: "application/json",
    "Content-Type": "application/json",
  };
}

export type CashfreeOrderEntity = {
  order_id?: string;
  order_status?: string;
  payment_session_id?: string;
  message?: string;
};

export async function cashfreeCreateOrder(body: Record<string, unknown>): Promise<CashfreeOrderEntity> {
  const res = await fetch(`${getCashfreeBaseUrl()}/orders`, {
    method: "POST",
    headers: cfHeaders(),
    body: JSON.stringify(body),
  });
  const data = (await res.json()) as CashfreeOrderEntity & { message?: string };
  if (!res.ok) {
    const msg = data.message || `Cashfree create order failed (${res.status})`;
    throw new Error(msg);
  }
  return data;
}

export async function cashfreeFetchOrder(merchantOrderId: string): Promise<CashfreeOrderEntity> {
  const res = await fetch(`${getCashfreeBaseUrl()}/orders/${encodeURIComponent(merchantOrderId)}`, {
    method: "GET",
    headers: cfHeaders(),
  });
  const data = (await res.json()) as CashfreeOrderEntity & { message?: string };
  if (!res.ok) {
    const msg = data.message || `Cashfree fetch order failed (${res.status})`;
    throw new Error(msg);
  }
  return data;
}
