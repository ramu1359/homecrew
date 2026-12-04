import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import TopProgressBar from "@/components/TopProgressBar";
import { Suspense } from "react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://homecrew-india.vercel.app"),
  title: "HomeCrew — Trusted Local Home Services & Professionals",
  description:
    "Book verified electricians, plumbers, AC technicians, carpenters, and painters near you on HomeCrew.",
  keywords: [
    "HomeCrew",
    "local services",
    "electrician near me",
    "plumber near me",
    "AC repair",
    "home maintenance",
  ],
  verification: {
    google: "ZXb5Ar15sIW4DBev7J8WFzSiGXD6t-Gr-i8Zb9H_bCo",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Suspense fallback={null}>
          <TopProgressBar />
        </Suspense>
        <Navbar />
        {children}
      </body>
    </html>
  );
}