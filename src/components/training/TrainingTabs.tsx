"use client";

import { useSearchParams } from "next/navigation";
import { BasicsTab } from "@/components/training/BasicsTab";
import { DrillList } from "@/components/training/DrillList";
import { PlaysTab } from "@/components/training/PlaysTab";
import { PositionsTab } from "@/components/training/PositionsTab";
import { TabIcon, type TabId } from "@/components/training/TabIcon";
import { getPlay, PLAYS } from "@/content/training/plays";
import { getPosition, POSITIONS } from "@/content/training/positions";

const TABS = [
  { id: "basics", label: "Nhập môn" },
  { id: "positions", label: "Vị trí" },
  { id: "drills", label: "Bài tập" },
  { id: "plays", label: "Tình huống" },
] as const;

/**
 * Đổi nội dung ngay trên trang và ghi vào URL để gửi link được.
 * Đổi tab hay lựa chọn thì thay URL, nên bấm Back một lần là ra khỏi Training.
 * Nhảy từ mục này sang mục khác (`jump`) thì Back quay lại chỗ đang đọc.
 */
function show(query: string, jump = false) {
  const url = `/training?${query}`;
  if (jump) window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
}

const openPlay = (slug: string) => {
  show(`tab=plays&play=${slug}`, true);
  window.scrollTo(0, 0);
};

export function TrainingFromUrl() {
  const params = useSearchParams();
  return (
    <TrainingTabs
      tab={params.get("tab")}
      position={params.get("position")}
      play={params.get("play")}
    />
  );
}

export function TrainingTabs({
  tab,
  position,
  play,
}: {
  tab?: string | null;
  position?: string | null;
  play?: string | null;
}) {
  const active: TabId = TABS.find((t) => t.id === tab)?.id ?? "basics";

  return (
    <>
      <nav
        aria-label="Các mục Training"
        className="sticky top-[62px] z-[5] -mx-[18px] mb-4 flex border-b border-ink/10 bg-card px-[18px] pt-1"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-current={t.id === active ? "true" : undefined}
            onClick={() => {
              show(`tab=${t.id}`);
              window.scrollTo(0, 0);
            }}
            className={`flex h-[60px] flex-1 flex-col items-center justify-center gap-0.5 whitespace-nowrap border-b-[3px] text-[12.5px] font-extrabold transition ${
              t.id === active
                ? "border-brand-dark text-brand-dark"
                : "border-transparent text-ink/60 hover:text-ink"
            }`}
          >
            <TabIcon id={t.id} />
            {t.label}
          </button>
        ))}
      </nav>

      {active === "basics" && <BasicsTab onOpenPlay={openPlay} />}
      {active === "positions" && (
        <PositionsTab
          position={getPosition(position ?? "") ?? POSITIONS[0]}
          onPick={(id) => show(`tab=positions&position=${id}`)}
          onOpenPlay={openPlay}
        />
      )}
      {active === "drills" && <DrillList />}
      {active === "plays" && (
        <PlaysTab
          play={getPlay(play ?? "") ?? PLAYS[0]}
          onPick={(slug) => show(`tab=plays&play=${slug}`)}
        />
      )}
    </>
  );
}
