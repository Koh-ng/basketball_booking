import { Icon } from "./Icon";

/** Trạng thái chuyển tiền của một người, dùng chung mọi danh sách. */
export function PaidStatus({ paid, transferred }: { paid: boolean; transferred: boolean }) {
  const base = "flex shrink-0 items-center gap-1 text-[13px] font-bold whitespace-nowrap";
  if (paid)
    return (
      <span className={`${base} text-success`}>
        <Icon name="check" size={16} />
        Đã nhận
      </span>
    );
  if (transferred)
    return (
      <span className={`${base} text-ink/65`}>
        <Icon name="clock" size={15} />
        Chờ xác nhận
      </span>
    );
  return <span className={`${base} text-amber`}>Chưa chuyển</span>;
}

/** Tên người đi, kèm khách nếu có. */
export function guestLabel(r: { guests: number; guestNames: string | null }): string {
  return r.guests > 0 ? `+${r.guests}${r.guestNames ? ` ${r.guestNames}` : " khách"}` : "";
}
