import type { Event } from "@/db/schema";
import { googleCalendarUrl } from "@/lib/calendar";
import { formatDateShort, formatDateVN } from "@/lib/dates";
import { VENUE } from "@/lib/venue";
import { Icon } from "./Icon";

const link =
  "flex min-h-9 items-center gap-2 underline decoration-white/50 underline-offset-4";

/** "2026-12-27" -> "Chủ nhật 27/12" */
export function shortDate(isoDate: string): string {
  const full = formatDateVN(isoDate);
  return `${full.slice(0, full.lastIndexOf(" "))} ${formatDateShort(isoDate)}`;
}

/** Khối cam đầu trang: ngày, giờ, sân của buổi sắp chơi. */
export function EventHero({ event }: { event: Event }) {
  const cancelled = event.status === "cancelled";
  return (
    <div className="rounded-[20px] bg-brand p-5 pb-4 text-white">
      <h1 className="text-[25px] leading-tight font-extrabold tracking-tight">
        {shortDate(event.eventDate)}
      </h1>
      <div className="mt-2 text-[14px] font-semibold">
        <p className="flex min-h-8 items-center gap-2">
          <Icon name="clock" size={18} />
          {event.startTime} – {event.endTime}
        </p>
        <a href={VENUE.mapsUrl} target="_blank" rel="noopener noreferrer" className={link}>
          <Icon name="map-pin" size={18} />
          {VENUE.name}
        </a>
        {!cancelled && (
          <a
            href={googleCalendarUrl(event)}
            target="_blank"
            rel="noopener noreferrer"
            className={link}
          >
            <Icon name="calendar-plus" size={18} />
            Thêm vào Google Calendar
          </a>
        )}
      </div>
      {event.note && (
        <p className="mt-2 border-t border-white/25 pt-2.5 text-[14px] font-semibold">
          {event.note}
        </p>
      )}
      {cancelled && (
        <p className="mt-3 flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-[15px] font-extrabold text-danger">
          <Icon name="triangle-alert" />
          Buổi này đã hủy
        </p>
      )}
    </div>
  );
}
