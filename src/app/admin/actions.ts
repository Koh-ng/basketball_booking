"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { events, feedback, hostProfiles, members, votes } from "@/db/schema";
import { and, eq, ne } from "drizzle-orm";
import {
  clearAdminCookie,
  requireAdmin,
  setAdminCookie,
  verifyPin,
} from "@/lib/auth";
import { assignTransaction, dismissTransaction } from "@/lib/bankTransactions";
import { expirePublicData } from "@/lib/cached";
import { castVote, setPaid } from "@/lib/events";
import type { FeedbackStatus } from "@/lib/feedback";
import { MAX_HOST_PROFILES } from "@/lib/hostProfiles";
import { resetMemberPin } from "@/lib/memberAuth";
import { saveSettings } from "@/lib/settings";
import type { EventStatus } from "@/lib/status";

const EVENT_STATUSES: readonly EventStatus[] = [
  "open",
  "settled",
  "completed",
  "cancelled",
];

function revalidateAll(eventId?: number) {
  expirePublicData();
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/history");
  revalidatePath("/admin/events");
  if (eventId) {
    revalidatePath(`/admin/events/${eventId}`);
    revalidatePath(`/events/${eventId}`);
  }
}

/** Admin chọn ai host buổi này -> QR chuyển khoản dùng tài khoản của người đó. */
export async function setEventHostAction(formData: FormData) {
  await requireAdmin();
  const eventId = Number(formData.get("eventId"));
  const hostIdRaw = String(formData.get("hostId") ?? "");
  if (!eventId) return;
  const hostId = hostIdRaw ? Number(hostIdRaw) : null;
  await db.update(events).set({ hostId }).where(eq(events.id, eventId));
  revalidateAll(eventId);
}

export async function loginAction(
  _prev: { error: string } | null,
  formData: FormData,
) {
  const pin = String(formData.get("pin") ?? "");
  if (!verifyPin(pin)) {
    return { error: "Sai mã PIN" };
  }
  await setAdminCookie();
  redirect("/admin");
}

export async function logoutAction() {
  await clearAdminCookie();
  redirect("/");
}

export async function settleEventAction(formData: FormData) {
  await requireAdmin();
  const eventId = Number(formData.get("eventId"));
  const totalCost = Number(
    String(formData.get("totalCost") ?? "").replace(/[^\d]/g, ""),
  );
  if (!eventId || !totalCost || totalCost <= 0) return;
  await db
    .update(events)
    .set({ totalCost, status: "settled" })
    .where(eq(events.id, eventId));
  revalidateAll(eventId);
}

export async function unsettleEventAction(formData: FormData) {
  await requireAdmin();
  const eventId = Number(formData.get("eventId"));
  if (!eventId) return;
  await db
    .update(events)
    .set({ totalCost: null, status: "open" })
    .where(eq(events.id, eventId));
  revalidateAll(eventId);
}

export async function togglePaidAction(formData: FormData) {
  await requireAdmin();
  const eventId = Number(formData.get("eventId"));
  const memberId = Number(formData.get("memberId"));
  const paid = formData.get("paid") === "true";
  if (!eventId || !memberId) return;
  await setPaid(eventId, memberId, paid);
  revalidateAll(eventId);
}

/** Gán khoản tiền SePay báo về nhưng chưa rõ của ai cho 1 thành viên. */
export async function assignTransactionAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("transactionId"));
  const memberId = Number(formData.get("memberId"));
  if (!id || !memberId) return;
  await assignTransaction(id, memberId);
  revalidateAll(Number(formData.get("eventId")));
}

export async function dismissTransactionAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("transactionId"));
  if (!id) return;
  await dismissTransaction(id);
  revalidateAll(Number(formData.get("eventId")));
}

/**
 * Admin tự chỉnh người tham gia của 1 buổi (kể cả sau khi đã chốt/kết thúc)
 * — dùng khi có người đi thực tế nhưng chưa vote, để tính lại đúng số người.
 */
export async function adminSetVoteAction(formData: FormData) {
  await requireAdmin();
  const eventId = Number(formData.get("eventId"));
  const memberId = Number(formData.get("memberId"));
  if (!eventId || !memberId) return;
  const going = formData.get("going") === "true";
  const guests = going
    ? Math.min(5, Math.max(0, Math.floor(Number(formData.get("guests"))) || 0))
    : 0;
  const guestNamesRaw = String(formData.get("guestNames") ?? "").trim();
  const guestNames =
    guests > 0 && guestNamesRaw ? guestNamesRaw.slice(0, 200) : null;
  await castVote(eventId, memberId, going, guests, guestNames);
  revalidateAll(eventId);
}

/** Admin thêm 1 thành viên vào danh sách "Đi" của buổi qua ô tìm kiếm tên. */
export async function adminAddParticipantAction(
  _prev: { ok: boolean; error?: string } | null,
  formData: FormData,
) {
  await requireAdmin();
  const eventId = Number(formData.get("eventId"));
  const memberName = String(formData.get("memberName") ?? "").trim();
  if (!eventId) return { ok: false, error: "Thiếu buổi" };
  if (!memberName) return { ok: false, error: "Chọn 1 người để thêm" };

  const [member] = await db
    .select()
    .from(members)
    .where(eq(members.name, memberName))
    .limit(1);
  if (!member) {
    return { ok: false, error: "Không tìm thấy thành viên này" };
  }

  const [existing] = await db
    .select({ going: votes.going })
    .from(votes)
    .where(and(eq(votes.eventId, eventId), eq(votes.memberId, member.id)))
    .limit(1);
  if (existing?.going) {
    return { ok: false, error: `${member.name} đã có trong buổi rồi` };
  }

  await castVote(eventId, member.id, true, 0, null);
  revalidateAll(eventId);
  return { ok: true };
}

/** Chuyển trạng thái buổi: mở lại (open), kết thúc (completed), hoặc hủy (cancelled). */
export async function setEventStatusAction(formData: FormData) {
  await requireAdmin();
  const eventId = Number(formData.get("eventId"));
  const status = String(formData.get("status") ?? "") as EventStatus;
  if (!eventId || !EVENT_STATUSES.includes(status)) return;
  await db.update(events).set({ status }).where(eq(events.id, eventId));
  revalidateAll(eventId);
}

export async function updateNoteAction(formData: FormData) {
  await requireAdmin();
  const eventId = Number(formData.get("eventId"));
  const note = String(formData.get("note") ?? "").trim();
  if (!eventId) return;
  await db
    .update(events)
    .set({ note: note || null })
    .where(eq(events.id, eventId));
  revalidateAll(eventId);
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Đổi giờ chơi (giờ bắt đầu/kết thúc) của 1 buổi — kể cả buổi Chủ nhật tự động. */
export async function updateEventTimeAction(formData: FormData) {
  await requireAdmin();
  const eventId = Number(formData.get("eventId"));
  const startTime = String(formData.get("startTime") ?? "").trim();
  const endTime = String(formData.get("endTime") ?? "").trim();
  if (!eventId) return;
  if (!TIME_RE.test(startTime) || !TIME_RE.test(endTime)) return;
  if (startTime >= endTime) return;
  await db
    .update(events)
    .set({ startTime, endTime })
    .where(eq(events.id, eventId));
  revalidateAll(eventId);
}

/** Admin tự tạo buổi mới cho một ngày bất kỳ (ngoài lịch Chủ nhật tự động). */
export async function createEventAction(
  _prev: { ok: boolean; error?: string } | null,
  formData: FormData,
) {
  await requireAdmin();
  const eventDate = String(formData.get("eventDate") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();
  const hostIdRaw = String(formData.get("hostId") ?? "");
  const startTime = String(formData.get("startTime") ?? "").trim() || "11:00";
  const endTime = String(formData.get("endTime") ?? "").trim() || "13:00";
  if (!eventDate) return { ok: false, error: "Chọn ngày cho buổi mới" };
  if (!TIME_RE.test(startTime) || !TIME_RE.test(endTime)) {
    return { ok: false, error: "Giờ không hợp lệ" };
  }
  if (startTime >= endTime) {
    return { ok: false, error: "Giờ bắt đầu phải trước giờ kết thúc" };
  }

  const existing = await db
    .select({ id: events.id })
    .from(events)
    .where(eq(events.eventDate, eventDate))
    .limit(1);
  if (existing[0]) {
    return { ok: false, error: "Đã có buổi vào ngày này rồi" };
  }

  const [created] = await db
    .insert(events)
    .values({
      eventDate,
      startTime,
      endTime,
      note: note || null,
      hostId: hostIdRaw ? Number(hostIdRaw) : null,
    })
    .returning({ id: events.id });
  revalidateAll(created.id);
  redirect(`/admin/events/${created.id}`);
}

export async function addMemberAction(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  await db.insert(members).values({ name }).onConflictDoNothing();
  revalidateAll();
  revalidatePath("/admin/members");
}

export async function renameMemberAction(
  _prev: { ok: boolean; error?: string } | null,
  formData: FormData,
) {
  await requireAdmin();
  const memberId = Number(formData.get("memberId"));
  const name = String(formData.get("name") ?? "").trim();
  if (!memberId) return { ok: false, error: "Thiếu thành viên" };
  if (!name) return { ok: false, error: "Tên không được để trống" };

  const existing = await db
    .select()
    .from(members)
    .where(eq(members.name, name))
    .limit(1);
  if (existing[0] && existing[0].id !== memberId) {
    return { ok: false, error: "Đã có thành viên tên này rồi" };
  }

  await db.update(members).set({ name }).where(eq(members.id, memberId));
  revalidateAll();
  revalidatePath("/admin/members");
  return { ok: true };
}

export async function toggleMemberAction(formData: FormData) {
  await requireAdmin();
  const memberId = Number(formData.get("memberId"));
  const active = formData.get("active") === "true";
  if (!memberId) return;
  await db.update(members).set({ active }).where(eq(members.id, memberId));
  revalidateAll();
  revalidatePath("/admin/members");
}

/** Admin đặt lại PIN của 1 thành viên về mặc định (123456) — khi họ quên PIN. */
export async function resetMemberPinAction(formData: FormData) {
  await requireAdmin();
  const memberId = Number(formData.get("memberId"));
  if (!memberId) return;
  await resetMemberPin(memberId);
  expirePublicData();
  revalidatePath("/admin/members");
}

export async function saveSettingsAction(
  _prev: { ok: boolean } | null,
  formData: FormData,
) {
  await requireAdmin();
  await saveSettings({
    adminEmail: String(formData.get("adminEmail") ?? "").trim(),
  });
  revalidateAll();
  revalidatePath("/admin/settings");
  return { ok: true };
}

/** Chọn người quản lý mặc định — áp dụng cho buổi chưa gán người thu tiền riêng. */
export async function setDefaultHostAction(formData: FormData) {
  await requireAdmin();
  const hostId = String(formData.get("defaultHostId") ?? "").trim();
  await saveSettings({ defaultHostId: hostId });
  revalidateAll();
  revalidatePath("/admin/hosts");
  revalidatePath("/admin/events");
}

/** Tạo mới (không có hostId) hoặc cập nhật (có hostId) 1 profile host. */
export async function saveHostProfileAction(
  _prev: { ok: boolean; error?: string } | null,
  formData: FormData,
) {
  await requireAdmin();
  const hostId = formData.get("hostId")
    ? Number(formData.get("hostId"))
    : null;
  const name = String(formData.get("name") ?? "").trim();
  const bankCode = String(formData.get("bankCode") ?? "").trim();
  const bankAccountNo = String(formData.get("bankAccountNo") ?? "").trim();
  const bankAccountName = String(formData.get("bankAccountName") ?? "").trim();
  if (!name) return { ok: false, error: "Tên không được để trống" };

  const dup = await db
    .select({ id: hostProfiles.id })
    .from(hostProfiles)
    .where(
      hostId
        ? and(eq(hostProfiles.name, name), ne(hostProfiles.id, hostId))
        : eq(hostProfiles.name, name),
    )
    .limit(1);
  if (dup[0]) return { ok: false, error: "Đã có người quản lý tên này rồi" };

  if (hostId) {
    await db
      .update(hostProfiles)
      .set({ name, bankCode, bankAccountNo, bankAccountName })
      .where(eq(hostProfiles.id, hostId));
  } else {
    const count = await db.$count(hostProfiles);
    if (count >= MAX_HOST_PROFILES) {
      return {
        ok: false,
        error: `Tối đa ${MAX_HOST_PROFILES} người quản lý`,
      };
    }
    await db
      .insert(hostProfiles)
      .values({ name, bankCode, bankAccountNo, bankAccountName });
  }
  revalidateAll();
  revalidatePath("/admin/hosts");
  return { ok: true };
}

export async function deleteHostProfileAction(formData: FormData) {
  await requireAdmin();
  const hostId = Number(formData.get("hostId"));
  if (!hostId) return;
  await db.delete(hostProfiles).where(eq(hostProfiles.id, hostId));
  revalidateAll();
  revalidatePath("/admin/hosts");
}

/** Đánh dấu 1 feedback là mới / đã ghi nhận. */
export async function toggleFeedbackStatusAction(formData: FormData) {
  await requireAdmin();
  const feedbackId = Number(formData.get("feedbackId"));
  const status = String(formData.get("status") ?? "") as FeedbackStatus;
  if (!feedbackId || (status !== "new" && status !== "reviewed")) return;
  await db.update(feedback).set({ status }).where(eq(feedback.id, feedbackId));
  revalidatePath("/admin/feedback");
}

