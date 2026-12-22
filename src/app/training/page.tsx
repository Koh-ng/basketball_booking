import { CardLink } from "@/components/training/CardLink";
import { PlayDiagram } from "@/components/training/PlayDiagram";
import { DRILLS } from "@/content/training/drills";
import { PLAYS } from "@/content/training/plays";

export const metadata = {
  title: "Training — Bóng Rổ Chủ Nhật",
  description: "Luật cơ bản, cách chơi từng vị trí, bài tập và sơ đồ 2vs2, 3vs3, 4vs4",
};

export default function TrainingPage() {
  const sample = PLAYS[0];
  return (
    <div>
      <h1 className="mb-1 text-[20px] font-extrabold text-ink">🎯 Training</h1>
      <p className="mb-4 text-[13.5px] leading-relaxed font-semibold text-ink/60">
        Dành cho người mới chơi: biết đứng ở đâu, chạy lúc nào và chuyền cho ai.
      </p>

      <div className="flex flex-col gap-2.5">
        <CardLink
          href="/training/basics"
          title="Nhập môn"
          text="Luật cơ bản và các từ hay nghe trên sân"
        />
        <CardLink
          href="/training/positions"
          title="5 vị trí"
          text="Việc của từng vị trí, kèm quiz tìm vị trí hợp với bạn"
        />
        <CardLink
          href="/training/drills"
          title="Bài tập"
          text={`${DRILLS.length} bài từ 5 đến 15 phút, có bài tập được ở nhà`}
        />
        <CardLink
          href="/training/plays"
          title="Tình huống 2vs2, 3vs3, 4vs4"
          text={`${PLAYS.length} sơ đồ động, có cả công và thủ`}
        />
      </div>

      <h2 className="mt-6 mb-2 text-[15px] font-extrabold text-ink">
        Xem thử: {sample.title}
      </h2>
      <PlayDiagram play={sample} />
    </div>
  );
}
