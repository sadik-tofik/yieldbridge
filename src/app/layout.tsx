import type { Metadata } from "next";
import { Playfair_Display, DM_Sans, DM_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/layout/Providers";
import { Navbar } from "@/components/layout/Navbar";
import { Toaster } from "react-hot-toast";

const playfair = Playfair_Display({
  subsets:  ["latin"],
  variable: "--font-display",
  weight:   ["400", "500", "600", "700"],
  display:  "swap",
});

const dmSans = DM_Sans({
  subsets:  ["latin"],
  variable: "--font-body",
  weight:   ["300", "400", "500", "600"],
  display:  "swap",
});

const dmMono = DM_Mono({
  subsets:  ["latin"],
  variable: "--font-mono",
  weight:   ["400", "500"],
  display:  "swap",
});

export const metadata: Metadata = {
  title:       "YieldBridge — Tokenized MMF on HashKey Chain",
  description: "Access real-world money market fund yield on-chain. Deposit USDT, earn 4.9% APY, backed by institutional MMFs. Built on HashKey Chain.",
  keywords:    ["DeFi", "MMF", "RWA", "HashKey Chain", "yield", "stablecoin", "tokenized assets"],
  openGraph: {
    title:       "YieldBridge",
    description: "Real-world MMF yield, on-chain.",
    type:        "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable} ${dmMono.variable}`}>
      <body className="bg-slate-950 text-white font-body antialiased">
        <Providers>
          <div className="min-h-screen flex flex-col bg-dark-gradient bg-grid-pattern">
            <Navbar />
            <main className="flex-1">
              {children}
            </main>
            <footer className="border-t border-white/5 py-8 text-center text-sm text-white/30 font-body">
              <p>YieldBridge © 2026 · Built on HashKey Chain · Not financial advice</p>
              <p className="mt-1 text-xs">Smart contracts audited · RWA backed · Fully on-chain</p>
            </footer>
          </div>
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: { background: "#0F172A", color: "#F1F5F9", border: "1px solid rgba(245,158,11,0.2)", fontFamily: "var(--font-body)" },
              success: { iconTheme: { primary: "#F59E0B", secondary: "#0F172A" } },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
