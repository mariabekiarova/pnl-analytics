import type { Metadata } from "next";
import { Geist, Playfair_Display } from "next/font/google";
import { cn } from "@/lib/utils";
import "./globals.css";
import "./dashboard.css";
import AppProviders from "./providers";
import AuthGate from "./auth-gate";
import AppThemeProvider from "./theme-provider";

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["700", "900"],
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "P&L Dashboard - Wealth Intelligence",
  description: "Premium profit and loss intelligence for modern businesses",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", playfair.variable, geist.variable)}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-background text-foreground">
        <AppThemeProvider>
          <AuthGate>
            <AppProviders>{children}</AppProviders>
          </AuthGate>
        </AppThemeProvider>
      </body>
    </html>
  );
}
