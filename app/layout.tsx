import type { Metadata } from "next";

import "./globals.css";
import { SideNav } from "@/components/SideNav";

export const metadata: Metadata = {
  title: "应季 YingJi",
  description: "一个根据季节、天气与目标安排当下行动的自我提升助手。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        <div className="mx-auto grid min-h-screen max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:px-6 lg:py-8">
          <SideNav />
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
