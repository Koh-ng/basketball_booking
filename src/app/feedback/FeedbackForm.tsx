"use client";

import { useActionState, useEffect, useRef } from "react";
import { btnPrimary, field, hint, label } from "@/components/ui";
import { submitFeedbackAction } from "./actions";

const CATEGORIES: { value: string; label: string }[] = [
  { value: "bug", label: "Báo lỗi" },
  { value: "feature", label: "Đề xuất tính năng" },
  { value: "other", label: "Góp ý khác" },
];

export function FeedbackForm({ authorName }: { authorName: string | null }) {
  const [state, formAction, pending] = useActionState(
    submitFeedbackAction,
    null,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="flex flex-col gap-4"
    >
      <div>
        <label htmlFor="category" className={label}>
          Loại góp ý
        </label>
        <select
          id="category"
          name="category"
          defaultValue="bug"
          className={field}
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="message" className={label}>
          Nội dung
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          placeholder="Mô tả lỗi bạn gặp, hoặc tính năng bạn muốn có..."
          className={`${field} block py-3`}
        />
      </div>

      <p className={hint}>
        {authorName
          ? `Gửi với tên: ${authorName}`
          : "Bạn chưa đăng nhập nên góp ý sẽ gửi ẩn danh."}
      </p>

      {state?.error && (
        <p role="alert" className="text-[14px] font-bold text-danger">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className={`w-full ${btnPrimary}`}
      >
        {pending ? "Đang gửi..." : "Gửi góp ý"}
      </button>
      {state?.ok && (
        <p className="text-center text-[14px] font-bold text-success">
          Đã nhận, cảm ơn bạn!
        </p>
      )}
    </form>
  );
}
