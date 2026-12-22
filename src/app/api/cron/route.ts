import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { PUBLIC_DATA_TAG } from "@/lib/cached";
import { vnWeekday } from "@/lib/dates";
import { sendAdminEmail, type SendEmailResult } from "@/lib/email";
import {
  autoCancelEvent,
  deleteOldCancelledEvents,
  ensureMonthEvents,
  getEventVotes,
  getLatestPastEvent,
  getUpcomingEvent,
  isEventFinished,
  MIN_PLAYERS,
} from "@/lib/events";
import { getEffectiveHost } from "@/lib/hostProfiles";
import {
  courtBookingMessage,
  gameDayMessage,
  participationSummaryMessage,
  paymentReminderMessage,
  paymentStatusMessage,
  voteReminderMessage,
} from "@/lib/messages";
import { getSettings } from "@/lib/settings";
import { APP_URL } from "@/lib/venue";

function emailStatus(result: SendEmailResult): string {
  return result.ok ? "sent" : `skipped (${result.error})`;
}

/**
 * Cron chạy MỖI NGÀY lúc 01:00 UTC = 8:00 sáng VN (vercel.json).
 * Tự quyết định việc theo thứ trong tuần (giờ VN):
 *  - Hàng ngày: tạo sẵn các buổi Chủ nhật còn lại trong tháng
 *  - Hàng ngày: xoá vĩnh viễn các buổi đã hủy quá 30 ngày
 *  - Thứ 5: email nhắc admin biết giữ sân hay hủy sân nếu chưa đủ người
 *  - Thứ 6: email nhắc admin đăng tin vote + book sân
 *  - Chủ nhật: email nhắc giờ chơi (8h sáng, chơi lúc 11h)
 *  - Thứ 2: email nhắc ai chưa chuyển tiền buổi vừa rồi + nhắc vote buổi sắp tới
 *  - Thứ 3: email nhắc thu tiền nếu còn người chưa chuyển khoản
 */
export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Cho phép giả lập thứ trong tuần khi test ở môi trường dev
  const simulate = req.nextUrl.searchParams.get("simulate");
  const weekday =
    simulate !== null && process.env.NODE_ENV !== "production"
      ? Number(simulate)
      : vnWeekday();

  await ensureMonthEvents();
  const deletedCount = await deleteOldCancelledEvents();

  const settings = await getSettings();
  const adminEmail = settings.adminEmail || process.env.ADMIN_EMAIL || "";
  const actions: string[] = [
    "ensured month events",
    `deleted ${deletedCount} old cancelled event(s)`,
  ];

  if (weekday === 4) {
    // Thứ 5: nhắc admin biết giữ sân hay hủy sân cho buổi Chủ nhật tuần này
    const event = await getUpcomingEvent();
    if (event && event.status === "open") {
      const data = await getEventVotes(event);
      const enough = data.headCount >= MIN_PLAYERS;
      const result = await sendAdminEmail(
        adminEmail,
        enough
          ? `🏀 Đủ người, giữ sân Chủ nhật ${event.eventDate} (${data.headCount} người)`
          : `⚠️ Chưa đủ người — cân nhắc hủy sân Chủ nhật ${event.eventDate} (${data.headCount}/${MIN_PLAYERS})`,
        [
          `Sắp tới buổi Chủ nhật ${event.eventDate}. Hiện có ${data.headCount} người chốt đi` +
            (data.guestCount > 0 ? ` (gồm ${data.guestCount} khách)` : "") +
            ".",
          enough
            ? `✅ Đủ tối thiểu ${MIN_PLAYERS} người — giữ sân, nhớ đặt/xác nhận sân nhé!`
            : `⚠️ Chưa đủ ${MIN_PLAYERS} người — cân nhắc hủy sân. Vote khoá trưa nay (12h trưa thứ 5), sau đó sĩ số không đổi nữa; nếu vẫn thiếu thì sáng thứ 7 app tự động hủy buổi.`,
          ...(enough
            ? [
                ``,
                `Tin nhắn đặt sân (dán cho admin sân):`,
                `----------`,
                courtBookingMessage(event),
              ]
            : []),
          ``,
          `Chi tiết người tham gia:`,
          `----------`,
          participationSummaryMessage(data),
        ].join("\n"),
      );
      actions.push(`keep-or-cancel reminder email: ${emailStatus(result)}`);
    }
  }

  if (weekday === 5) {
    // Thứ 6: nhắc vote + book sân
    const event = await getUpcomingEvent();
    if (event && event.status === "open") {
      const data = await getEventVotes(event);
      const result = await sendAdminEmail(
        adminEmail,
        `🏀 Nhắc vote buổi bóng rổ Chủ nhật (đã có ${data.headCount} người)`,
        [
          `Hiện có ${data.headCount} người chốt đi. Nhớ book sân và trả tiền trước nhé!`,
          ``,
          `Tin nhắn soạn sẵn để dán vào group Messenger:`,
          `----------`,
          voteReminderMessage(data),
        ].join("\n"),
      );
      actions.push(`vote reminder email: ${emailStatus(result)}`);
    }
  }

  if (weekday === 6) {
    // Thứ 7: không đủ người thì tự hủy buổi Chủ nhật
    const event = await getUpcomingEvent();
    if (event && event.status === "open") {
      const data = await getEventVotes(event);
      if (data.headCount < MIN_PLAYERS) {
        await autoCancelEvent(event, data.headCount);
        const result = await sendAdminEmail(
          adminEmail,
          `⚠️ Buổi Chủ nhật đã tự hủy (chỉ có ${data.headCount}/${MIN_PLAYERS} người)`,
          [
            `Buổi ${event.eventDate} chỉ có ${data.headCount} người chốt đi (tối thiểu ${MIN_PLAYERS}) nên app đã tự hủy.`,
            ``,
            `Nếu vẫn muốn chơi, vào trang Quản lý bấm "Mở lại buổi" nhé: ${APP_URL}/admin`,
          ].join("\n"),
        );
        actions.push(
          `auto-cancelled (${data.headCount}/${MIN_PLAYERS}), email: ${emailStatus(result)}`,
        );
      } else {
        actions.push(`headcount ok (${data.headCount}/${MIN_PLAYERS})`);
      }
    }
  }

  if (weekday === 0) {
    // Chủ nhật: nhắc giờ chơi
    const event = await getUpcomingEvent();
    if (event && event.status === "open") {
      const data = await getEventVotes(event);
      const result = await sendAdminEmail(
        adminEmail,
        `🏀 Hôm nay chơi bóng ${event.startTime} (${data.headCount} người đi)`,
        [
          `Sáng nay chơi bóng lúc ${event.startTime}–${event.endTime}.`,
          ``,
          `Tin nhắn soạn sẵn để dán vào group Messenger:`,
          `----------`,
          gameDayMessage(data),
        ].join("\n"),
      );
      actions.push(`game day email: ${emailStatus(result)}`);
    }
  }

  if (weekday === 1) {
    // Thứ 2: nhắc ai chưa chuyển tiền buổi vừa rồi + nhắc vote buổi sắp tới
    const sections: string[] = [];

    const pastEvent = await getLatestPastEvent();
    if (
      pastEvent &&
      isEventFinished(pastEvent) &&
      pastEvent.status !== "cancelled"
    ) {
      if (
        (pastEvent.status === "settled" || pastEvent.status === "completed") &&
        pastEvent.totalCost != null
      ) {
        const data = await getEventVotes(pastEvent);
        const paidCount = data.rows.filter(
          (r) => r.going === true && r.paid,
        ).length;
        const host = await getEffectiveHost(
          pastEvent.hostId,
          settings.defaultHostId,
        );
        sections.push(
          [
            `💸 TIỀN SÂN ${pastEvent.eventDate}: đã thu ${paidCount}/${data.goingCount} người`,
            ``,
            paymentStatusMessage(data),
            ``,
            `Tin nhắn nhắc chuyển khoản (dán vào group Messenger nếu cần):`,
            `----------`,
            paymentReminderMessage(data, host),
          ].join("\n"),
        );
      } else {
        // Buổi đã đá xong nhưng chưa nhập tổng chi -> nhắc admin chốt tiền
        sections.push(
          [
            `⏳ Buổi ${pastEvent.eventDate} đã đá xong nhưng chưa nhập tổng chi phí để chia tiền.`,
            `Vào trang Quản lý nhập tổng chi để bắt đầu thu tiền nhé: ${APP_URL}/admin`,
          ].join("\n"),
        );
      }
    }

    const upcoming = await getUpcomingEvent();
    if (upcoming && upcoming.status === "open") {
      const data = await getEventVotes(upcoming);
      sections.push(
        [
          `🗳️ NHẮC VOTE — buổi Chủ nhật ${upcoming.eventDate} (hiện có ${data.headCount} người chốt đi)`,
          ``,
          `Tin nhắn nhắc vote (dán vào group Messenger nếu cần):`,
          `----------`,
          voteReminderMessage(data),
        ].join("\n"),
      );
    }

    if (sections.length > 0) {
      const result = await sendAdminEmail(
        adminEmail,
        `🏀 Đầu tuần: tiền sân + nhắc vote`,
        sections.join("\n\n==========\n\n"),
      );
      actions.push(`monday summary email: ${emailStatus(result)}`);
    }
  }

  if (weekday === 2) {
    // Thứ 3: nhắc thu tiền
    const event = await getLatestPastEvent();
    if (event && event.status === "settled") {
      const data = await getEventVotes(event);
      const unpaid = data.rows.filter(
        (r) => r.going === true && !r.transferred && !r.paid,
      );
      if (unpaid.length > 0) {
        const host = await getEffectiveHost(
          event.hostId,
          settings.defaultHostId,
        );
        const result = await sendAdminEmail(
          adminEmail,
          `💸 Còn ${unpaid.length} người chưa chuyển tiền sân`,
          [
            `Chưa chuyển: ${unpaid.map((r) => r.member.name).join(", ")}`,
            ``,
            `Tin nhắn soạn sẵn để dán vào group Messenger:`,
            `----------`,
            paymentReminderMessage(data, host),
          ].join("\n"),
        );
        actions.push(`payment reminder email: ${emailStatus(result)}`);
      }
    }
  }

  revalidateTag(PUBLIC_DATA_TAG, { expire: 0 });
  return NextResponse.json({ ok: true, weekday, actions });
}
