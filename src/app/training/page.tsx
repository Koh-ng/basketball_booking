import { Suspense } from "react";
import { TrainingFromUrl, TrainingTabs } from "@/components/training/TrainingTabs";

export const metadata = {
  title: "Training — Bóng Rổ Chủ Nhật",
  description: "Luật cơ bản, cách chơi từng vị trí, bài tập và sơ đồ 2vs2, 3vs3, 4vs4, 5vs5",
};

export default function TrainingPage() {
  return (
    <div>
      <h1 className="text-[24px] leading-tight font-extrabold tracking-tight text-ink">Training</h1>
      <Suspense fallback={<TrainingTabs />}>
        <TrainingFromUrl />
      </Suspense>
    </div>
  );
}
