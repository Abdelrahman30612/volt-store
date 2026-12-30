import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Volt Store | فولت ستور — متجر إلكترونيات وإكسسوارات",
  description: "متجر إلكتروني كامل: تسوق، سلة، دفع، تتبع طلبات، وداش بورد إدارة.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
