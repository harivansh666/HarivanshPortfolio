import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import SessionProvider from "@/components/ui/SessionProvider";
import ThemeProvider from "@/components/ui/ThemeProvider";
import CustomCursor from "@/components/ui/CustomCursor";
import { getSiteOrigin } from "@/lib/site-url";

const BASE_URL = getSiteOrigin() ?? "http://localhost:3024";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Harivansh — Backend Developer",
    template: "%s | Harivansh",
  },
  description:
    "Backend Developer specializing in Node.js, NestJS, and TypeScript: APIs, caching, and CI/CD-driven deployments.",
  keywords: ["Backend Developer", "Node.js", "NestJS", "TypeScript", "PostgreSQL", "Redis", "Docker", "Harivansh"],
  authors: [{ name: "Harivansh", url: BASE_URL }],
  creator: "Harivansh",
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: BASE_URL,
    title: "Harivansh — Backend Developer",
    description:
      "Scalable APIs, caching layers, and CI/CD-driven deployments.",
    siteName: "Harivansh",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Harivansh — Backend Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Harivansh — Backend Developer",
    description: "Scalable APIs, caching layers, and CI/CD-driven deployments.",
    creator: "@harivansh666",
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <CustomCursor />
          <SessionProvider>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: "var(--color-surface-2)",
                  color: "var(--color-text)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "10px",
                  fontSize: "14px",
                },
                success: { iconTheme: { primary: "#10b981", secondary: "transparent" } },
                error:   { iconTheme: { primary: "#ef4444", secondary: "transparent" } },
              }}
            />
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
