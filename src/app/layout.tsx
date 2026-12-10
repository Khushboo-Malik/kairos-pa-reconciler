import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pre-Submission Evidence Conflict Checker | Unofficial Concept for Kairos Health",
  description:
    "Unofficial concept prototype by Khushboo Malik for Kairos Health: pre-submission evidence reconciliation across EHR charts, insurance cards, visit notes, and payer portals.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
