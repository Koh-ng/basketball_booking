import { Icon, isIconName } from "@/components/Icon";

/** Trường `icon` của nội dung Training: tên icon, hoặc con số thì in ra chữ. */
export function Glyph({ icon, size = 22 }: { icon: string; size?: number }) {
  return isIconName(icon) ? <Icon name={icon} size={size} /> : icon;
}
