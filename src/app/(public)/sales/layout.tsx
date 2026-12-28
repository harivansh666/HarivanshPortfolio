import { StoreCartProvider } from "@/components/store/store-cart";
import StoreSubNav from "@/components/store/StoreSubNav";

export default function SalesLayout({ children }: { children: React.ReactNode }) {
  return (
    <StoreCartProvider>
      <StoreSubNav />
      {children}
    </StoreCartProvider>
  );
}
