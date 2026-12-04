import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import TopProgressBar from "@/components/TopProgressBar";
import { Suspense } from "react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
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