import { countNewFeedback } from "@/lib/feedback";
import { RowLink } from "./RowLink";

/** Các trang con của phần Quản lý. Chỉ hiện khi đã đăng nhập quản lý. */
export async function AdminMenu() {
  const newFeedback = await countNewFeedback();
  return (
    <>
      <RowLink href="/admin/events" icon="calendar-days" label="Tất cả buổi" />
      <RowLink href="/admin/members" icon="users" label="Thành viên" />
      <RowLink href="/admin/hosts" icon="landmark" label="Người thu tiền" />
      <RowLink
        href="/admin/feedback"
        icon="inbox"
        label="Góp ý đã nhận"
        badge={newFeedback > 0 ? `${newFeedback} mới` : undefined}
      />
      <RowLink href="/admin/settings" icon="settings" label="Cài đặt" />
    </>
  );
}
