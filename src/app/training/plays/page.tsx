import Link from "next/link";
import { PlayList } from "@/components/training/PlayList";
import { PLAYS } from "@/content/training/plays";

export const metadata = {
  title: "Tình huống 2vs2, 3vs3, 4vs4 — Bóng Rổ Chủ Nhật",
};

export default function PlaysPage() {
  return (
    <div>
      <Link href="/training" className="text-[13px] font-bold text-brand-dark">
        ‹ Training
      </Link>
      <h1 className="mt-2 mb-1 text-[20px] font-extrabold text-ink">Tình huống</h1>
      <p className="mb-4 text-[13.5px] font-semibold text-ink/60">
        Chọn số người và chọn công hay thủ.
      </p>
      <PlayList
        plays={PLAYS.map(({ slug, size, kind, title, lesson }) => ({
          slug,
          size,
          kind,
          title,
          lesson,
        }))}
      />
    </div>
  );
}
