import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { hint } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { SettingsForm } from "./SettingsForm";

export default async function SettingsPage() {
  await requireAdmin();
  const s = await getSettings();

  return (
    <div>
      <PageHeader title="Cài đặt" back={{ href: "/admin", label: "Quản lý" }} />

      <SettingsForm initial={s} />

      <p className={`mt-4 ${hint}`}>
        App gửi email nhắc bạn vào thứ 6 (vote, đặt sân), sáng Chủ nhật (giờ chơi) và thứ 3
        (thu tiền), kèm tin nhắn soạn sẵn. Thông tin ngân hàng nằm ở mục{" "}
        <Link
          href="/admin/hosts"
          className="font-bold text-ink underline decoration-ink/30 underline-offset-2"
        >
          Người thu tiền
        </Link>
        .
      </p>
    </div>
  );
}
