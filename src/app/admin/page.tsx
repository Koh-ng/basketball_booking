import { AdminMenu } from "@/components/AdminMenu";
import { CollapsibleSection } from "@/components/CollapsibleSection";
import { shortDate } from "@/components/EventHero";
import { PageHeader } from "@/components/PageHeader";
import { Segmented } from "@/components/Segmented";
import { btnPlain, row } from "@/components/ui";
import type { Event } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { listEventTransactions } from "@/lib/bankTransactions";
import { formatDateShort } from "@/lib/dates";
import {
  getEventVotes,
  getLatestPastEvent,
  getOutstandingDebts,
  getUpcomingEvent,
} from "@/lib/events";
import { listHostProfiles } from "@/lib/hostProfiles";
import { formatVND } from "@/lib/money";
import { getSettings } from "@/lib/settings";
import { EventAdminPanel } from "./EventAdminPanel";
import { logoutAction } from "./actions";

export default async function AdminPage() {
  await requireAdmin();

  const withVotes = async (event: Event | null) => {
    if (!event) return null;
    const [data, transactions] = await Promise.all([
      getEventVotes(event),
      listEventTransactions(event.id),
    ]);
    return { data, transactions };
  };
  const [upcoming, past, settings, hosts, debts] = await Promise.all([
    getUpcomingEvent().then(withVotes),
    getLatestPastEvent().then(withVotes),
    getSettings(),
    listHostProfiles(),
    getOutstandingDebts(),
  ]);

  const tabs = [
    { id: "sap-toi", found: upcoming, reminders: true },
    { id: "vua-roi", found: past, reminders: false },
  ].flatMap(({ id, found, reminders }) =>
    found
      ? [
          {
            id,
            label: `Buổi ${formatDateShort(found.data.event.eventDate)}`,
            content: (
              <EventAdminPanel
                {...found}
                defaultHostId={settings.defaultHostId}
                hosts={hosts}
                showVoteReminders={reminders}
              />
            ),
          },
        ]
      : [],
  );
  // Buổi vừa rồi còn việc (chưa chốt hoặc đang thu tiền) thì mở nó trước.
  const pastStatus = past?.data.event.status;
  const pastNeedsWork = pastStatus === "open" || pastStatus === "settled";

  return (
    <div>
      <PageHeader title="Quản lý" />
      <Segmented
        param="buoi"
        label="Chọn buổi"
        initial={pastNeedsWork || !upcoming ? "vua-roi" : "sap-toi"}
        tabs={tabs}
      />

      <section className="mt-8">
        <h2 className="mb-1 text-[16px] font-extrabold text-ink">Mục khác</h2>
        {debts.length > 0 && (
          <CollapsibleSection
            label="Công nợ"
            text={`${debts.length} người, ${formatVND(debts.reduce((s, d) => s + d.total, 0))} từ mọi buổi đã chốt`}
          >
            {debts.map((d) => (
              <div key={d.member.id} className={row}>
                <span className="min-w-0 flex-1 text-[15px] font-semibold text-ink">
                  {d.member.name}
                  <span className="block text-[13px] font-medium text-ink/65">
                    {d.items
                      .map((it) => `${shortDate(it.eventDate)}: ${formatVND(it.amount)}`)
                      .join(", ")}
                  </span>
                </span>
                <span className="text-[15px] font-extrabold text-danger tabular-nums">
                  {formatVND(d.total)}
                </span>
              </div>
            ))}
          </CollapsibleSection>
        )}
        <div className={debts.length > 0 ? "border-t border-ink/10" : ""}>
          <AdminMenu />
        </div>
      </section>

      <form action={logoutAction} className="mt-5">
        <button className={`w-full ${btnPlain}`}>Đăng xuất quản lý</button>
      </form>
    </div>
  );
}
