import { btnPlain, field, hint } from "@/components/ui";
import type { VoteRow } from "@/lib/events";
import { AddParticipantForm } from "./AddParticipantForm";
import { adminSetVoteAction } from "./actions";

/**
 * Cho admin sửa danh sách người tham gia của 1 buổi — dùng khi có người
 * tham gia thực tế nhưng chưa vote (hoặc vote nhầm), để tính chia tiền
 * đúng số người thực đi. Chỉ hiện những người đang "Đi" (gọn), thêm người
 * mới qua ô tìm kiếm bên dưới.
 */
export function AttendanceEditor({
  eventId,
  rows,
}: {
  eventId: number;
  rows: VoteRow[];
}) {
  const goingRows = rows.filter((r) => r.going === true);
  const candidates = rows
    .filter((r) => r.going !== true)
    .map((r) => ({ id: r.member.id, name: r.member.name }));

  return (
    <div>
      {candidates.length > 0 && (
        <AddParticipantForm eventId={eventId} candidates={candidates} />
      )}

      {goingRows.length === 0 && <p className={`mt-2.5 ${hint}`}>Chưa có ai được thêm.</p>}
      {goingRows.map((r) => (
        <div key={r.member.id} className="border-b border-ink/10 py-3 last:border-b-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[15px] font-bold text-ink">{r.member.name}</span>
            <form action={adminSetVoteAction}>
              <input type="hidden" name="eventId" value={eventId} />
              <input type="hidden" name="memberId" value={r.member.id} />
              <input type="hidden" name="going" value="false" />
              <input type="hidden" name="guests" value="0" />
              <input type="hidden" name="guestNames" value="" />
              <button
                aria-label={`Bỏ ${r.member.name} khỏi buổi`}
                className="min-h-11 cursor-pointer text-[14px] font-bold text-danger"
              >
                Bỏ khỏi buổi
              </button>
            </form>
          </div>
          <form action={adminSetVoteAction} className="flex items-center gap-2">
            <input type="hidden" name="eventId" value={eventId} />
            <input type="hidden" name="memberId" value={r.member.id} />
            <input type="hidden" name="going" value="true" />
            <select
              name="guests"
              aria-label={`Số khách của ${r.member.name}`}
              defaultValue={r.guests}
              className={`${field} max-w-[108px] shrink-0`}
            >
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} khách
                </option>
              ))}
            </select>
            <input
              type="text"
              name="guestNames"
              aria-label={`Tên khách của ${r.member.name}`}
              defaultValue={r.guestNames ?? ""}
              placeholder="Tên khách"
              className={field}
            />
            <button className={`shrink-0 ${btnPlain}`}>Lưu</button>
          </form>
        </div>
      ))}
    </div>
  );
}
