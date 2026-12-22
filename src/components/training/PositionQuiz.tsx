"use client";

import { useEffect, useRef, useState } from "react";
import { CardLink } from "@/components/training/CardLink";
import { QUESTIONS, rankPositions } from "@/content/training/positions";

/** Quiz 6 câu gợi ý vị trí. Kết quả chỉ nằm trên máy, không lưu lại. */
export function PositionQuiz() {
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
      <section className={box}>
        <h2 className={title}>Bạn hợp với vị trí nào?</h2>
        <p className="mt-1 text-[13.5px] font-semibold text-ink/65">
          Trả lời {QUESTIONS.length} câu, mất khoảng một phút.
        </p>
        <button
          type="button"
          onClick={() => setAnswers([])}
          className="mt-3 h-11 w-full rounded-xl bg-brand-dark text-[14px] font-extrabold text-white transition hover:bg-brand active:scale-[0.98]"
        >
          Bắt đầu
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
        <p className="mt-1 mb-3 text-[13.5px] leading-relaxed font-semibold text-ink/65">
          Câu trả lời của bạn hợp với việc của {first.short}: {first.summary.toLowerCase()}.
          Bạn cũng nên thử {second.short}.
        </p>
        <div className="flex flex-col gap-2">
          <CardLink
            href={`/training/positions/${first.id}`}
            title={`Xem cách chơi ${first.short}`}
            text={first.summary}
          />
          <CardLink
            href={`/training/positions/${second.id}`}
            title={`Thử thêm ${second.short}`}
            text={second.summary}
          />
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
