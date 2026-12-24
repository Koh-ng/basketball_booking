const TZ = "Asia/Ho_Chi_Minh";

/** Date -> "YYYY-MM-DD" theo giờ VN. */
export function toVnDateString(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(date);
}

/** Trả về ngày hiện tại theo giờ VN dạng YYYY-MM-DD */
export function vnToday(): string {
  return toVnDateString(new Date());
}

/** Giờ hiện tại theo giờ VN dạng "HH:mm" (24h), so sánh được với start/end time. */
export function vnTimeHM(): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
}

/** Thứ trong tuần theo giờ VN: 0 = Chủ nhật ... 6 = Thứ bảy */
export function vnWeekday(): number {
  const name = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    weekday: "short",
  }).format(new Date());
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(name);
}

/**
 * Ngày Chủ nhật sắp tới (YYYY-MM-DD) theo giờ VN.
 * Nếu hôm nay là Chủ nhật thì trả về chính hôm nay
 * (buổi hôm nay vẫn là buổi "sắp tới" cho tới hết ngày).
 */
export function upcomingSunday(): string {
  const today = vnToday();
  const wd = vnWeekday();
  const daysUntil = (7 - wd) % 7;
  return addDays(today, daysUntil);
}

/**
 * Các ngày Chủ nhật còn lại trong tháng, tính từ Chủ nhật sắp tới.
 * (Nếu Chủ nhật sắp tới rơi sang tháng mới thì trả về các Chủ nhật
 * của tháng mới đó.)
 */
export function remainingSundaysOfMonth(): string[] {
  const first = upcomingSunday();
  const month = first.slice(0, 7); // YYYY-MM
  const sundays: string[] = [];
  for (let d = first; d.slice(0, 7) === month; d = addDays(d, 7)) {
    sundays.push(d);
  }
  return sundays;
}

/** Thứ khoá vote: 4 = thứ 5 (0 = Chủ nhật), tức thứ 5 trước buổi chơi. */
export const VOTE_LOCK_WEEKDAY = 4;

/** Giờ khoá vote: 12h trưa thứ 5 trước buổi chơi. */
export const VOTE_LOCK_TIME = "12:00";

/** Ngày khoá vote của một buổi (YYYY-MM-DD): thứ 5 gần nhất trước buổi chơi. */
export function voteLockDate(eventDate: string): string {
  const weekday = new Date(`${eventDate}T00:00:00Z`).getUTCDay();
  // Buổi rơi đúng thứ 5 thì lùi về thứ 5 tuần trước, không khoá ngay hôm đó.
  const daysBack = (weekday - VOTE_LOCK_WEEKDAY + 7) % 7 || 7;
  return addDays(eventDate, -daysBack);
}

/**
 * Đã quá hạn vote chưa, theo giờ VN: từ 12h trưa thứ 5 trước buổi chơi trở đi.
 */
export function isPastVoteDeadline(eventDate: string): boolean {
  const lockDate = voteLockDate(eventDate);
  const today = vnToday();
  if (today > lockDate) return true;
  return today === lockDate && vnTimeHM() >= VOTE_LOCK_TIME;
}

export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const WEEKDAY_VN = [
  "Chủ nhật",
  "Thứ hai",
  "Thứ ba",
  "Thứ tư",
  "Thứ năm",
  "Thứ sáu",
  "Thứ bảy",
];

/** "2026-07-19" -> "Chủ nhật 19/07/2026" */
export function formatDateVN(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  const wd = WEEKDAY_VN[d.getUTCDay()];
  const [y, m, day] = isoDate.split("-");
  return `${wd} ${day}/${m}/${y}`;
}

/** "2026-07-19" -> "Tháng 7/2026" */
export function formatMonthVN(isoDate: string): string {
  const [y, m] = isoDate.split("-");
  return `Tháng ${Number(m)}/${y}`;
}

/** "2026-07-19" -> "19/07" */
export function formatDateShort(isoDate: string): string {
  const [, m, day] = isoDate.split("-");
  return `${day}/${m}`;
}

/** Date -> "19/07/2026 14:35" theo giờ VN */
export function formatDateTimeVN(date: Date): string {
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: TZ,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

/** "12h trưa Thứ năm 16/07/2026" — hạn chốt vote hiển thị cho thành viên. */
export function voteDeadlineLabel(eventDate: string): string {
  const hour = VOTE_LOCK_TIME.replace(":00", "h");
  return `${hour} trưa ${formatDateVN(voteLockDate(eventDate))}`;
}

/** Như trên nhưng bỏ năm, dùng trên giao diện cho gọn. */
export function voteDeadlineShort(eventDate: string): string {
  return voteDeadlineLabel(eventDate).replace(/\/\d{4}$/, "");
}
