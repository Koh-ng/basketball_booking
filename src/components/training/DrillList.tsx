"use client";

import { useState } from "react";
import { Choice } from "@/components/training/Choice";
import { DrillCard } from "@/components/training/DrillCard";
import { DRILLS, type Drill } from "@/content/training/drills";
import { POSITIONS, type PositionId } from "@/content/training/positions";

const PLACES: { id: Drill["place"] | "all"; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "home", label: "🏠 Ở nhà" },
  { id: "hoop", label: "🏀 Cần rổ" },
];

const LEVELS: { id: Drill["level"]; label: string }[] = [
  { id: "basic", label: "Cơ bản" },
  { id: "advanced", label: "Nâng cao" },
];

export function DrillList() {
  const [level, setLevel] = useState<Drill["level"]>("basic");
  const [position, setPosition] = useState<PositionId | "all">("all");
  const [place, setPlace] = useState<Drill["place"] | "all">("all");
  const shown = DRILLS.filter(
    (d) =>
      d.level === level &&
      (position === "all" || d.positions.includes(position)) &&
      (place === "all" || d.place === place),
  );

  return (
    <div>
      <div role="group" aria-label="Mức độ" className="mb-2 flex gap-2">
        {LEVELS.map((l) => (
          <Choice key={l.id} active={level === l.id} onClick={() => setLevel(l.id)}>
            {l.label}
          </Choice>
        ))}
      </div>
      <div role="group" aria-label="Vị trí" className="flex gap-1.5">
        <Choice active={position === "all"} onClick={() => setPosition("all")}>
          Cả 5
        </Choice>
        {POSITIONS.map((p) => (
          <Choice key={p.id} active={position === p.id} onClick={() => setPosition(p.id)}>
            {p.short}
          </Choice>
        ))}
      </div>
      <div role="group" aria-label="Chỗ tập" className="mt-2 flex gap-2">
        {PLACES.map((p) => (
          <Choice key={p.id} active={place === p.id} onClick={() => setPlace(p.id)}>
            {p.label}
          </Choice>
        ))}
      </div>
      <p className="mt-4 mb-2 text-[13px] font-bold text-ink/55" aria-live="polite">
        {shown.length > 0
          ? `${shown.length} bài tập, bấm vào bài để xem động tác 3D`
          : "Chưa có bài nào khớp, bạn thử bỏ bớt một lựa chọn."}
      </p>
      <ul className="flex flex-col gap-2.5">
        {shown.map((d) => (
          <li key={d.id}>
            <DrillCard drill={d} />
          </li>
        ))}
      </ul>
    </div>
  );
}
