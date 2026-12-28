declare module "@cashfreepayments/cashfree-js" {
  export type CFMode = "sandbox" | "production";

  export type CashfreeInstance = {
    checkout: (options: { paymentSessionId: string }) => void | Promise<void>;
  };

  export function load(opts: { mode: CFMode }): Promise<CashfreeInstance>;
}
