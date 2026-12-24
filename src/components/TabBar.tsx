"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./Icon";

const TABS: { href: string; label: string; icon: IconName; also?: string[] }[] = [
  { href: "/", label: "Buổi chơi", icon: "calendar-check" },
  { href: "/history", label: "Lịch sử", icon: "history", also: ["/events"] },
  { href: "/stats", label: "Thống kê", icon: "trophy" },
  { href: "/training", label: "Training", icon: "dumbbell" },
  {
    href: "/more",
    label: "Thêm",
    icon: "menu",
    also: ["/account", "/login", "/guide", "/rules", "/feedback", "/admin"],
  },
];

export function TabBar() {
  return <Tabs path={usePathname()} />;
}

/** Tách riêng để dựng sẵn được khi chưa biết đang ở trang nào. */
export function Tabs({ path }: { path?: string }) {
  const at = (p: string) => path === p || (p !== "/" && !!path?.startsWith(`${p}/`));
  return (
    <nav
      aria-label="Menu chính"
      className="fixed bottom-(--nav-bottom) left-1/2 z-10 flex h-16 w-[calc(100%-24px)] max-w-[436px] -translate-x-1/2 rounded-full border border-ink/10 bg-white/95 p-1 shadow-float backdrop-blur-xl"
    >
      {TABS.map((t) => {
        const active = [t.href, ...(t.also ?? [])].some(at);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[12px] whitespace-nowrap transition active:opacity-60 ${
              active ? "bg-brand-soft font-extrabold text-brand-dark" : "font-semibold text-ink/70"
            }`}
          >
            <Icon name={t.icon} size={23} />
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
