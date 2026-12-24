"use client";

import { useState } from "react";
import { btnDanger, btnPlain } from "./ui";

/** Nút gửi form cần hỏi lại một lần trước khi làm. */
export function ConfirmButton({ label, question }: { label: string; question: string }) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} className={`w-full ${btnDanger}`}>
        {label}
      </button>
    );
  }
  return (
    <div role="group" aria-label={question} className="rounded-xl bg-danger-bg p-3">
      <p className="mb-2.5 text-[14px] font-bold text-ink">{question}</p>
      <div className="grid grid-cols-2 gap-2">
        {/* Focus vào "Không" để lỡ bấm Enter thì không sao. */}
        <button type="button" autoFocus onClick={() => setAsking(false)} className={btnPlain}>
          Không
        </button>
        <button className={btnDanger}>{label}</button>
      </div>
    </div>
  );
}
