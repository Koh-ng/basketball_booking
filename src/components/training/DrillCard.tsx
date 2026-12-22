"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Fold } from "@/components/training/Fold";
import type { Drill } from "@/content/training/drills";
import { POSITIONS } from "@/content/training/positions";

const PLACE = { home: "🏠 Ở nhà", hoop: "🏀 Cần rổ" } as const;

// Phần 3D chỉ tải khi mở bài đầu tiên, trang không nặng thêm lúc vào.
const MovePlayer = dynamic(() => import("@/components/training/MovePlayer"), {
  ssr: false,
  loading: () => <div className="-mx-4 -mt-3 h-[clamp(280px,54svh,420px)] bg-page" />,
});

export function DrillCard({ drill }: { drill: Drill }) {
  const [open, setOpen] = useState(false);
  const who =
    drill.positions.length === POSITIONS.length
      ? "Mọi vị trí"
      : POSITIONS.filter((p) => drill.positions.includes(p.id))
          .map((p) => p.short)
          .join(", ");
  return (
    <Fold
      title={drill.title}
      text={`${PLACE[drill.place]}, ${drill.minutes} phút. ${who}`}
      onToggle={setOpen}
      media={
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/training/3d/${drill.id}.webp`}
          alt=""
          width={192}
          height={192}
          loading="lazy"
          className="size-16 shrink-0 rounded-xl bg-page object-cover"
        />
      }
    >
      {open && <MovePlayer id={drill.id} steps={drill.steps} />}

      <div className="mt-4 border-t border-ink/8 pt-3">
        <p>Xem xong vẫn chưa rõ?</p>
        <a
          href={`https://www.youtube.com/watch?v=${drill.video.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 flex min-h-11 items-center justify-center gap-2 rounded-xl border border-ink/10 bg-white px-3 py-2 text-[13.5px] font-extrabold text-ink transition hover:bg-ink/4 active:scale-[0.98]"
        >
          <svg width="22" height="16" viewBox="0 0 22 16" aria-hidden="true" className="shrink-0">
            <rect width="22" height="16" rx="4" fill="#e02020" />
            <path d="M9 4.4v7.2L15 8z" fill="#fff" />
          </svg>
          Xem video tiếng Anh ({drill.video.channel})
        </a>
      </div>

      <div className="mt-4 space-y-1.5 border-t border-ink/8 pt-3">
        <p>
          <b className="font-extrabold text-ink">Mục tiêu:</b> {drill.goal}.
        </p>
        <p>
          <b className="font-extrabold text-ink">Cần có:</b> {drill.gear}.
        </p>
        <p>
          <b className="font-extrabold text-ink">Số lần:</b> {drill.reps}
        </p>
        <p>
          <b className="font-extrabold text-ink">Làm đúng khi:</b> {drill.goodSign}
        </p>
      </div>
    </Fold>
  );
}
