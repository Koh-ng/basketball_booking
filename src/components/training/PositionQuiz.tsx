"use client";

import { useEffect, useRef, useState } from "react";
import { Glyph } from "@/components/training/Glyph";
import { type PositionId, QUESTIONS, rankPositions } from "@/content/training/positions";

/** Quiz 6 câu gợi ý vị trí. Kết quả chỉ nằm trên máy, không lưu lại. */
export function PositionQuiz({ onPick }: { onPick: (id: PositionId) => void }) {
  const [answers, setAnswers] = useState<number[] | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const count = answers?.length ?? -1;

  // Sang câu mới thì đưa focus về tiêu đề để trình đọc màn hình đọc tiếp.
  useEffect(() => {
    if (count >= 0) heading.current?.focus();
  }, [count]);

  const box = "rounded-2xl border border-brand/25 bg-brand-soft p-4";
  const title = "text-[16px] leading-snug font-extrabold text-ink outline-none";

  if (!answers) {
    return (
      <section className={`${box} flex items-center justify-between gap-3`}>
        <div>
          <h2 className="text-[15px] font-extrabold text-ink">Bạn hợp với vị trí nào?</h2>
          <p className="mt-0.5 text-[13px] font-semibold text-ink/65">
            {QUESTIONS.length} câu, khoảng một phút
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAnswers([])}
          className="h-11 shrink-0 rounded-xl bg-brand px-4 text-[14px] font-extrabold text-white transition hover:brightness-95 active:scale-[0.98]"
        >
          Làm quiz
        </button>
      </section>
    );
  }

  if (answers.length === QUESTIONS.length) {
    const [first, second] = rankPositions(answers);
    return (
      <section className={box}>
        <h2 ref={heading} tabIndex={-1} className={title}>
          Bạn hợp nhất với {first.short}, {first.name.toLowerCase()}
        </h2>
        <p className="mt-1 mb-3 text-[14px] leading-relaxed font-semibold text-ink/65">
          Câu trả lời của bạn hợp với việc của {first.short}: {first.summary.toLowerCase()}.
          Bạn cũng nên thử {second.short}.
        </p>
        <div className="flex gap-2">
          {[first, second].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onPick(p.id)}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-ink/10 bg-white text-[14px] font-extrabold text-brand-dark transition hover:bg-ink/4"
            >
              <Glyph icon={p.icon} size={18} />
              Xem {p.short}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setAnswers([])}
          className="mt-2 h-11 w-full text-[13px] font-extrabold text-brand-dark"
        >
          Làm lại
        </button>
      </section>
    );
  }

  const question = QUESTIONS[answers.length];
  return (
    <section className={box}>
      <p className="text-[12px] font-extrabold text-brand-dark">
        Câu {answers.length + 1}/{QUESTIONS.length}
      </p>
      <h2 ref={heading} tabIndex={-1} className={`mt-0.5 ${title}`}>
        {question.text}
      </h2>
      <div className="mt-3 flex flex-col gap-2">
        {question.options.map((o, i) => (
          <button
            key={o.label}
            type="button"
            onClick={() => setAnswers([...answers, i])}
            className="min-h-11 rounded-xl border border-ink/10 bg-white px-3.5 py-2.5 text-left text-[14px] font-bold text-ink transition hover:border-brand/40 active:scale-[0.99]"
          >
            {o.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setAnswers(answers.length ? answers.slice(0, -1) : null)}
        className="mt-1 h-11 text-[13px] font-extrabold text-brand-dark"
      >
        ‹ Quay lại
      </button>
    </section>
  );
}
