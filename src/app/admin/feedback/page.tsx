import { PageHeader } from "@/components/PageHeader";
import { btnSmall } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { formatDateTimeVN } from "@/lib/dates";
import {
  FEEDBACK_CATEGORY_LABEL,
  FEEDBACK_STATUS_BADGE,
  FEEDBACK_STATUS_LABEL,
  listFeedback,
} from "@/lib/feedback";
import { toggleFeedbackStatusAction } from "../actions";

export default async function AdminFeedbackPage() {
  await requireAdmin();
  const rows = await listFeedback();

  return (
    <div>
      <PageHeader title="Góp ý đã nhận" back={{ href: "/admin", label: "Quản lý" }} />

      {rows.length === 0 && (
        <p className="text-[13px] font-semibold text-ink/65">
          Chưa có góp ý nào.
        </p>
      )}

      <div className="flex flex-col gap-2.5">
        {rows.map(({ feedback: f, member }) => (
          <div
            key={f.id}
            className="rounded-2xl border border-ink/10 bg-white p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-bold text-ink/65">
                {FEEDBACK_CATEGORY_LABEL[f.category]}
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-[12px] font-bold ${FEEDBACK_STATUS_BADGE[f.status]}`}
              >
                {FEEDBACK_STATUS_LABEL[f.status]}
              </span>
            </div>
            <p className="mt-2 text-[15px] leading-relaxed whitespace-pre-wrap text-ink">
              {f.message}
            </p>
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <p className="text-[12px] font-semibold text-ink/65">
                {member ? member.name : "Ẩn danh"} ·{" "}
                {formatDateTimeVN(f.createdAt)}
              </p>
              <form action={toggleFeedbackStatusAction}>
                <input type="hidden" name="feedbackId" value={f.id} />
                <input
                  type="hidden"
                  name="status"
                  value={f.status === "new" ? "reviewed" : "new"}
                />
                <button className={btnSmall}>
                  {f.status === "new" ? "Đã ghi nhận" : "Đánh dấu mới"}
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
