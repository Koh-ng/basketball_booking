import Link from "next/link";
import { btnPrimary, card, hint } from "./ui";

/** Nhắc đăng nhập trước khi vote/xem QR cá nhân — chặn vote nhầm người khác. */
export function LoginPrompt({ next, goal = "vote" }: { next: string; goal?: string }) {
  return (
    <div className={card}>
      <p className="text-[15px] font-extrabold text-ink">Đăng nhập để {goal}</p>
      <p className={`mt-0.5 ${hint}`}>
        Chọn tên của bạn và nhập mã PIN (mặc định 123456).
      </p>
      <Link href={`/login?next=${encodeURIComponent(next)}`} className={`mt-3 w-full ${btnPrimary}`}>
        Đăng nhập
      </Link>
    </div>
  );
}
