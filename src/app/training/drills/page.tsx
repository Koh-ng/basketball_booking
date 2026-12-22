import { DrillList } from "@/components/training/DrillList";
import { PageHeader } from "@/components/training/PageHeader";

export const metadata = {
  title: "Bài tập — Bóng Rổ Chủ Nhật",
};

export default function DrillsPage() {
  return (
    <div>
      <PageHeader
        back={{ href: "/training", label: "Training" }}
        title="Bài tập"
        text="Chọn vị trí và chỗ tập, rồi bấm vào từng bài để xem cách làm."
      />
      <DrillList />
    </div>
  );
}
