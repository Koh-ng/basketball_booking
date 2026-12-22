import Link from "next/link";
import { PlayDiagram } from "@/components/training/PlayDiagram";
import { PLAYS } from "@/content/training/plays";

export const metadata = {
  title: "Training — Bóng Rổ Chủ Nhật",
  description: "Học cách di chuyển khi chơi 2vs2, 3vs3 và 4vs4 qua sơ đồ động",
};

export default function TrainingPage() {
  const sample = PLAYS[0];
  return (
    <div>
      <h1 className="mb-1 text-[20px] font-extrabold text-ink">🎯 Training</h1>
      <p className="mb-4 text-[13.5px] leading-relaxed font-semibold text-ink/60">
        Dành cho người mới chơi: biết đứng ở đâu, chạy lúc nào và chuyền cho ai.
      </p>

      <Link
        href="/training/plays"
        className="flex items-center justify-between gap-3 rounded-2xl border border-ink/8 bg-white p-4 transition hover:border-brand/40 active:scale-[0.99]"
      >
        <span>
          <span className="block text-[15px] font-extrabold text-ink">
            Tình huống 2vs2, 3vs3, 4vs4
          </span>
          <span className="mt-0.5 block text-[13px] font-semibold text-ink/60">
            {PLAYS.length} sơ đồ động, có cả công và thủ
          </span>
        </span>
        <span aria-hidden="true" className="text-[18px] font-bold text-ink/35">
          ›
        </span>
      </Link>

      <h2 className="mt-6 mb-2 text-[15px] font-extrabold text-ink">
        Xem thử: {sample.title}
      </h2>
      <PlayDiagram play={sample} />
    </div>
  );
}
