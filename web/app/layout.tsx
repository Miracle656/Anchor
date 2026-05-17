import type { Metadata } from "next";
import { DM_Sans, DM_Mono } from "next/font/google";
import "./globals.css";
import { WalletProvider } from "@/components/WalletProvider";
import Nav from "@/components/Nav";

const dmSans = DM_Sans({ subsets: ["latin"], weight: "400", variable: "--font-dm-sans" });
const dmMono = DM_Mono({ subsets: ["latin"], weight: "400", variable: "--font-dm-mono" });

export const metadata: Metadata = {
  title: "Anchor — the sBTC liquidity layer",
  description:
    "Trade at exchange speed. Settle on Bitcoin. A non-custodial liquidity and settlement layer for sBTC on Stacks.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${dmMono.variable}`}>
      <body>
        <WalletProvider>
          <Nav />
          {children}
        </WalletProvider>
      </body>
    </html>
  );
}
