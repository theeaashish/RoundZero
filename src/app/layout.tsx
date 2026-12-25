import type { Metadata } from "next";
import { Inter } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import { Toaster } from "@/components/ui/sonner";
import { Providers } from "./providers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RoundZero — AI Mock Interviews & System Design Arena",
  description:
    "Practice full-duplex voice interviews with live barge-in, resume-grounded follow-ups, STAR scorecards, and deterministic system design load simulations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <body className="antialiased">
        <NextTopLoader color="var(--primary)" showSpinner={false} />
        <Providers>{children}</Providers>
        <Toaster />
      </body>
    </html>
  );
}
