"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { SidebarStocks } from "@/components/SidebarStocks";

const navItems = [
  { href: "/", label: "首页" },
  { href: "/goals", label: "目标页" },
  { href: "/reminders", label: "提醒页" },
  { href: "/review", label: "回顾页" },
];

export function SideNav() {
  const pathname = usePathname();

  return (
    <aside className="card-shell h-fit p-5 lg:sticky lg:top-8">
      <div className="rounded-[24px] bg-[rgba(124,148,115,0.12)] p-5">
        <p className="text-sm tracking-[0.2em] text-[color:var(--sage-deep)]">应季 YINGJI</p>
        <h1 className="mt-3 text-2xl font-semibold">顺着时间与季节，安排今天。</h1>
      </div>
      <nav className="mt-5 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm transition ${
                isActive
                  ? "bg-[rgba(124,148,115,0.14)] text-[color:var(--text-main)]"
                  : "text-[color:var(--text-soft)] hover:bg-[rgba(255,255,255,0.5)] hover:text-[color:var(--text-main)]"
              }`}
            >
              <span>{item.label}</span>
              <span className="text-xs tracking-[0.08em]">进入</span>
            </Link>
          );
        })}
      </nav>
      <SidebarStocks />
    </aside>
  );
}
