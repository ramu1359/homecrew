import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import TopProgressBar from "@/components/TopProgressBar";
import { Suspense } from "react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://vijayawadacrew.vercel.app"),
  title: {
    default: "Vijayawada Crew — Trusted Local Home Services in Vijayawada",
    template: "%s | Vijayawada Crew",
  },
  description:
    "Book verified electricians, plumbers, AC repair technicians, carpenters, and painters in Vijayawada on Vijayawada Crew.",
  keywords: [
    "Vijayawada Crew",
    "VijayawadaCrew",
    "home services in Vijayawada",
    "electrician in Vijayawada",
    "plumber in Vijayawada",
    "AC repair in Vijayawada",
    "carpenter in Vijayawada",
    "painter in Vijayawada",
  ],
  openGraph: {
    title: "Vijayawada Crew — Trusted Local Home Services in Vijayawada",
    description:
      "Find and book verified electricians, plumbers, AC technicians, carpenters, and painters in Vijayawada.",
    url: "https://vijayawadacrew.vercel.app",
    siteName: "Vijayawada Crew",
    locale: "en_IN",
    type: "website",
  },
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