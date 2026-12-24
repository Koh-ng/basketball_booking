import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { getViewer } from "@/lib/cached";
import { Icon } from "@/components/Icon";
import { TabBar, Tabs } from "@/components/TabBar";
import { isAdmin } from "@/lib/auth";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: "Bóng Rổ Chủ Nhật",
  description:
    "Vote buổi bóng rổ hàng tuần, chia tiền sân và tracking chuyển khoản",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Để thanh menu dưới tính được vùng vạch Home của iPhone.
  viewportFit: "cover",
  themeColor: "#faf9f6",
};

/** Tách riêng để phần khung hiện ngay, không chờ đọc cookie. */
async function HeaderAccount() {
  const [me, admin] = await Promise.all([getViewer(), isAdmin()]);
  return (
    <div className="flex items-center gap-1">
      {admin && (
        <Link
          href="/admin"
          aria-label="Quản lý"
          className="flex size-11 items-center justify-center rounded-full text-ink transition active:opacity-60"
        >
          <Icon name="shield-user" size={23} />
        </Link>
      )}
      {me ? (
        <Link
          href="/account"
          aria-label={`Tài khoản của ${me.name}`}
          className="-mr-1 flex size-11 items-center justify-center transition active:opacity-60"
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-brand-soft text-[14px] font-extrabold text-brand-dark uppercase">
            {me.name.trim().split(/\s+/).at(-1)?.[0]}
          </span>
        </Link>
      ) : (
        <Link
          href="/login"
          className="flex min-h-11 items-center px-1 text-[15px] font-extrabold text-brand-dark"
        >
          Đăng nhập
        </Link>
      )}
    </div>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full bg-page font-sans text-ink">
        <div className="mx-auto flex min-h-svh w-full max-w-[460px] flex-col bg-card shadow-[0_0_0_1px_rgba(28,25,23,0.06)]">
          <header className="sticky top-0 z-10 flex h-14 items-center justify-between bg-card px-5">
            <Link
              href="/"
              className="flex min-h-11 items-center gap-2 text-[16px] font-extrabold text-ink"
            >
              <Icon name="basketball" size={22} className="text-brand-dark" />
              Bóng Rổ Chủ Nhật
            </Link>
            <Suspense fallback={<div className="size-11" />}>
              <HeaderAccount />
            </Suspense>
          </header>
          <main className="flex-1 px-5 pt-2 pb-[calc(92px+env(safe-area-inset-bottom))]">
            {children}
          </main>
          <Suspense fallback={<Tabs />}>
            <TabBar />
          </Suspense>
        </div>
      </body>
    </html>
  );
}
