import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Book an appointment",
  description: "Pick a time and book your clinic appointment.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-lg text-slate-900">{children}</body>
    </html>
  );
}
