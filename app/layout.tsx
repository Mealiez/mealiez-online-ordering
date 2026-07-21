import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mealiez Online Ordering",
  description: "Consumer marketplace for meal planning and ordering",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}