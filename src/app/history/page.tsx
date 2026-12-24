import Link from "next/link";
import { connection } from "next/server";
import { shortDate } from "@/components/EventHero";
import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { Segmented } from "@/components/Segmented";
import { hint } from "@/components/ui";
import type { Event } from "@/db/schema";
import { getHistoryData } from "@/lib/cached";
import { formatMonthVN } from "@/lib/dates";
import { isEventFinished } from "@/lib/events";
import { formatVND } from "@/lib/money";
import { STATUS_LABEL } from "@/lib/status";

type HistoryRow = {
  event: Event;
  goingCount: number;
  guestCount: number;
  paidCount: number;
};

function status({ event, goingCount, paidCount }: HistoryRow, upcoming: boolean) {
  if (event.status === "cancelled") return { text: "Đã hủy", className: "text-ink/65" };
  if (upcoming)
    return event.status === "open"
      ? { text: "Đang mở", className: "text-brand-dark" }
      : { text: STATUS_LABEL[event.status], className: "text-ink/65" };
  if (event.status === "open") return { text: "Chờ chốt tiền", className: "text-amber" };
  if (event.totalCost == null) return { text: "Hoàn thành", className: "text-success" };
  return paidCount >= goingCount
    ? { text: "Thu đủ", className: "text-success", done: true }
    : { text: `Đã thu ${paidCount}/${goingCount}`, className: "text-amber" };
}

function EventRow({ row, upcoming }: { row: HistoryRow; upcoming: boolean }) {
  const { event, goingCount, guestCount } = row;
  const s = status(row, upcoming);
  return (
    <Link
      href={`/events/${event.id}`}
      className="flex min-h-[60px] items-center gap-2.5 border-b border-ink/10 py-2 transition active:opacity-60"
    >
      <span className="min-w-0 flex-1 text-[15px] font-bold text-ink">
        {shortDate(event.eventDate)}
        <span className="block text-[13px] font-medium text-ink/65">
          {goingCount + guestCount} người đi
          {event.totalCost ? `, ${formatVND(event.totalCost)}` : ""}
        </span>
      </span>
      <span
        className={`flex items-center gap-1 text-[13px] font-bold whitespace-nowrap ${s.className}`}
      >
        {s.done && <Icon name="check" size={16} />}
        {s.text}
      </span>
      <Icon name="chevron-right" size={18} className="text-ink/65" />
    </Link>
  );
}

function MonthGroups({ rows, upcoming }: { rows: HistoryRow[]; upcoming: boolean }) {
  const months = Map.groupBy(rows, (r) => r.event.eventDate.slice(0, 7));
  if (rows.length === 0) return <p className={hint}>Chưa có buổi nào.</p>;
  return [...months.values()].map((group) => (
    <section key={group[0].event.id} className="mb-5">
      <h2 className="text-[13px] font-bold text-ink/65">
        {formatMonthVN(group[0].event.eventDate)}
      </h2>
      {group.map((row) => (
        <EventRow key={row.event.id} row={row} upcoming={upcoming} />
      ))}
    </section>
  ));
}

export default async function HistoryPage() {
  await connection();
  const rows = await getHistoryData();

  // Tính theo giờ thực tế VN: buổi hôm nay đã quá giờ kết thúc là "đã qua"
  // Buổi sắp tới: gần nhất trên đầu, các Chủ nhật sau xếp dần xuống dưới
  const upcoming = rows
    .filter((r) => !isEventFinished(r.event))
    .sort((a, b) => a.event.eventDate.localeCompare(b.event.eventDate));
  // Buổi đã qua: giữ nguyên dữ liệu, mới nhất trước, nhóm theo tháng
  const past = rows.filter((r) => isEventFinished(r.event));

  return (
    <div>
      <PageHeader title="Lịch sử" />
      <Segmented
        param="xem"
        label="Chọn buổi"
        initial={past.length > 0 ? "da-qua" : "sap-toi"}
        tabs={[
          {
            id: "sap-toi",
            label: "Sắp tới",
            content: <MonthGroups rows={upcoming} upcoming />,
          },
          {
            id: "da-qua",
            label: "Đã qua",
            content: <MonthGroups rows={past} upcoming={false} />,
          },
        ]}
      />
    </div>
  );
}
