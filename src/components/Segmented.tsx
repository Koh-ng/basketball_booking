"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

/**
 * Chọn một trong vài phần của trang. Lựa chọn ghi vào URL nên bấm Back quay lại
 * vẫn đúng chỗ. Phần đang ẩn vẫn giữ nguyên, không mất chữ đang nhập dở.
 */
export function Segmented({
  param,
  label,
  initial,
  tabs,
}: {
  param: string;
  label: string;
  initial: string;
  tabs: { id: string; label: string; content: React.ReactNode }[];
}) {
  const params = useSearchParams();
  // Nhớ mục mở lúc đầu, để cập nhật dữ liệu không tự nhảy sang mục khác.
  const [first] = useState(initial);
  const wanted = params.get(param) ?? first;
  const active = tabs.some((t) => t.id === wanted) ? wanted : tabs[0]?.id;

  return (
    <>
      {tabs.length > 1 && (
        <div
          role="group"
          aria-label={label}
          className="mb-4 flex gap-1 rounded-xl bg-ink/6 p-1"
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={t.id === active}
              onClick={() => {
                const next = new URLSearchParams(params);
                next.set(param, t.id);
                window.history.replaceState(null, "", `?${next}`);
              }}
              className={`min-h-11 flex-1 cursor-pointer rounded-[9px] text-[14px] transition ${
                t.id === active
                  ? "bg-white font-extrabold text-ink shadow-sm"
                  : "font-bold text-ink/65"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}
      {tabs.map((t) => (
        <div key={t.id} hidden={t.id !== active}>
          {t.content}
        </div>
      ))}
    </>
  );
}
