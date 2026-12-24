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
      className="fixed bottom-0 left-1/2 z-10 flex w-full max-w-[460px] -translate-x-1/2 border-t border-ink/10 bg-card px-1 pb-[env(safe-area-inset-bottom)]"
    >
      {TABS.map((t) => {
        const active = [t.href, ...(t.also ?? [])].some(at);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`flex h-[60px] flex-1 flex-col items-center justify-center gap-1 text-[12px] whitespace-nowrap transition active:opacity-60 ${
              active ? "font-extrabold text-brand-dark" : "font-semibold text-ink/65"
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
