import { Glyph } from "@/components/training/Glyph";

/** Ô vuông nhỏ chứa icon hoặc con số, đặt trước tiêu đề. */
export function Badge({ icon }: { icon: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-[20px] leading-none font-extrabold text-brand-dark"
    >
      <Glyph icon={icon} />
    </span>
  );
}
