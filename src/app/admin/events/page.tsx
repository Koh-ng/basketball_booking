import Link from "next/link";
import { CollapsibleSection } from "@/components/CollapsibleSection";
import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { hint } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { formatDateVN } from "@/lib/dates";
import { listEventsSummary } from "@/lib/events";
import { listHostProfiles } from "@/lib/hostProfiles";
import { formatVND } from "@/lib/money";
import { getSettings } from "@/lib/settings";
import { STATUS_BADGE, STATUS_LABEL } from "@/lib/status";
import { CreateEventForm } from "./CreateEventForm";

export default async function AdminEventsPage() {
  await requireAdmin();
  const [rows, hosts, settings] = await Promise.all([
    listEventsSummary(),
    listHostProfiles(),
    getSettings(),
  ]);

  return (
    <div>
      <PageHeader title="Tất cả buổi" back={{ href: "/admin", label: "Quản lý" }} />

      <div className="mb-2 border-y border-ink/10">
        <CollapsibleSection label="Tạo buổi mới">
          <CreateEventForm hosts={hosts} defaultHostId={settings.defaultHostId} />
        </CollapsibleSection>
      </div>

      {rows.length === 0 && <p className={hint}>Chưa có buổi nào.</p>}
      {rows.map(({ event, goingCount, guestCount, paidCount }) => (
        <Link
          key={event.id}
          href={`/admin/events/${event.id}`}
          className="flex min-h-[60px] items-center gap-2.5 border-b border-ink/10 py-2 transition last:border-b-0 active:opacity-60"
        >
          <span className="min-w-0 flex-1 text-[15px] font-bold text-ink">
            {formatDateVN(event.eventDate)}
            <span className="block text-[13px] font-medium text-ink/65">
              {goingCount + guestCount} người đi
              {event.totalCost
                ? `, ${formatVND(event.totalCost)}, đã thu ${paidCount}/${goingCount}`
                : ""}
            </span>
          </span>
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-bold ${STATUS_BADGE[event.status]}`}
          >
            {STATUS_LABEL[event.status]}
          </span>
          <Icon name="chevron-right" size={18} className="text-ink/65" />
        </Link>
      ))}
    </div>
  );
}
