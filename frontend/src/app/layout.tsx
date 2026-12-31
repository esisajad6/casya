import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/vazirmatn";
import { Footer, Header } from "@/components/layout";
import "./globals.css";

export const metadata: Metadata = {
  title: "کاسیا | دفتر وکالت آنلاین",
  description:
    "پلتفرم دفتر وکالت آنلاین کاسیا؛ مشاوره حقوقی، چت با وکیل و هوش مصنوعی، پیگیری پرونده",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body id="top" className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
