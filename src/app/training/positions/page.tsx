import { CardLink } from "@/components/training/CardLink";
import { PageHeader } from "@/components/training/PageHeader";
import { PositionQuiz } from "@/components/training/PositionQuiz";
import { POSITIONS } from "@/content/training/positions";

export const metadata = {
  title: "5 vị trí — Bóng Rổ Chủ Nhật",
};

export default function PositionsPage() {
  return (
    <div>
      <PageHeader
        back={{ href: "/training", label: "Training" }}
        title="5 vị trí"
        text="Khi chơi 2vs2 tới 4vs4, vị trí chỉ là gợi ý. Ai cũng phải dẫn, chuyền và thủ."
      />
      <PositionQuiz />
      <ul className="mt-4 flex flex-col gap-2.5">
        {POSITIONS.map((p) => (
          <li key={p.id}>
            <CardLink
              href={`/training/positions/${p.id}`}
              title={`${p.short}: ${p.name}`}
              text={p.summary}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
