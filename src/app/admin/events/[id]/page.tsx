import { notFound } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { requireAdmin } from "@/lib/auth";
import { listEventTransactions } from "@/lib/bankTransactions";
import { formatDateVN } from "@/lib/dates";
import { getEventById, getEventVotes, isEventFinished } from "@/lib/events";
import { listHostProfiles } from "@/lib/hostProfiles";
import { getSettings } from "@/lib/settings";
import { EventAdminPanel } from "../../EventAdminPanel";

export default async function AdminEventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const event = await getEventById(Number(id));
  if (!event) notFound();

  const [data, transactions, settings, hosts] = await Promise.all([
    getEventVotes(event),
    listEventTransactions(event.id),
    getSettings(),
    listHostProfiles(),
  ]);

  return (
    <div>
      <PageHeader
        title={formatDateVN(event.eventDate)}
        back={{ href: "/admin/events", label: "Tất cả buổi" }}
      />
      <EventAdminPanel
        data={data}
        transactions={transactions}
        defaultHostId={settings.defaultHostId}
        hosts={hosts}
        showVoteReminders={!isEventFinished(event)}
      />
    </div>
  );
}
