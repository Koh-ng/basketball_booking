import type { EventWithVotes } from "@/lib/events";
import { CollapsibleSection } from "./CollapsibleSection";
import { guestLabel } from "./StatusText";

/** Ai đi, ai không: người đi luôn hiện, phần còn lại đóng sẵn. */
export function AttendanceList({
  data,
  showOthers,
}: {
  data: EventWithVotes;
  /** Hiện cả người chưa vote và không đi, dùng cho buổi chưa diễn ra. */
  showOthers: boolean;
}) {
  const names = (going: boolean | null) =>
    data.rows.filter((r) => r.going === going).map((r) => r.member.name);
  const notGoing = names(false);
  const notVoted = names(null);
  const going = data.rows
    .filter((r) => r.going)
    .map((r) => r.member.name + (r.guests > 0 ? ` (${guestLabel(r)})` : ""));
  const others = [
    notVoted.length > 0 && `${notVoted.length} chưa vote`,
    notGoing.length > 0 && `${notGoing.length} không đi`,
  ].filter(Boolean);

  return (
    <section className="mt-4 border-t border-ink/10">
      <div className="border-b border-ink/10 py-3">
        <h2 className="text-[15px] font-extrabold text-ink">{data.headCount} người đi</h2>
        <p className="mt-0.5 text-[14px] leading-relaxed font-medium text-ink/75">
          {going.join(", ") || "Chưa có ai"}
        </p>
      </div>
      {showOthers && others.length > 0 && (
        <CollapsibleSection label={others.join(", ")}>
          <div className="space-y-2 text-[14px] leading-relaxed font-medium text-ink/75">
            {notVoted.length > 0 && (
              <p>
                <b className="font-extrabold text-ink">Chưa vote:</b> {notVoted.join(", ")}
              </p>
            )}
            {notGoing.length > 0 && (
              <p>
                <b className="font-extrabold text-ink">Không đi:</b> {notGoing.join(", ")}
              </p>
            )}
          </div>
        </CollapsibleSection>
      )}
    </section>
  );
}
