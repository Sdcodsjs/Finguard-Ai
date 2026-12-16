import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

export const metadata: Metadata = {
  title: "FinGuard AI — Enterprise Financial Risk Intelligence",
  description:
    "Upload any annual report and get an institutional-grade risk assessment, fraud analysis, and investment intelligence powered by Open Models on Nebius Token Factory.",
  keywords: ["financial analysis", "fraud detection", "AI", "annual report", "risk intelligence", "ESG"],
  openGraph: {
    title: "FinGuard AI",
    description: "Enterprise Financial Risk Intelligence Platform",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased bg-fg-bg text-fg-text">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
