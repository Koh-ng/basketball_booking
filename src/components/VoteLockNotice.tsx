import { Icon } from "./Icon";

/**
 * Thông báo cho cả nhóm khi vote đã khoá theo lịch (12h trưa thứ 5).
 * Hiện cho mọi người xem trang, kể cả người chưa đăng nhập — vì lúc này
 * việc cần làm không còn nằm trong app nữa mà là nhắn lên group.
 */
export function VoteLockNotice({ deadlineLabel }: { deadlineLabel: string }) {
  return (
    <div className="mt-3.5 flex gap-3 rounded-2xl bg-amber-bg p-4">
      <Icon name="lock" className="mt-0.5 text-amber" />
      <div>
        <p className="text-[15px] font-extrabold text-ink">Vote đã khoá</p>
        <p className="mt-0.5 text-[13px] leading-relaxed font-medium text-ink/75">
          Khoá từ {deadlineLabel}. Đi được thêm hoặc đổi ý thì nhắn lên group nhé. Đã
          vote đi mà không đi vẫn tính tiền.
        </p>
      </div>
    </div>
  );
}
