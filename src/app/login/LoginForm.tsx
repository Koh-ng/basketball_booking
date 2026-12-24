"use client";

import { useActionState } from "react";
import { btnPrimary, field, hint, label } from "@/components/ui";
import { memberLoginAction } from "../memberActions";

export function LoginForm({
  members,
  next,
}: {
  members: { id: number; name: string }[];
  next: string;
}) {
  const [state, formAction, pending] = useActionState(memberLoginAction, null);

  return (
    <form
      action={formAction}
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="memberId" className={label}>
          Bạn là ai?
        </label>
        <select
          id="memberId"
          name="memberId"
          defaultValue=""
          required
          className={field}
        >
          <option value="" disabled>
            Chọn tên của bạn
          </option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="pin" className={label}>
          Mã PIN
        </label>
        <input
          type="password"
          id="pin"
          name="pin"
          inputMode="numeric"
          autoComplete="off"
          placeholder="Mặc định 123456"
          className={`${field} tracking-widest`}
        />
        <p className={`mt-1.5 ${hint}`}>
          Chưa từng đổi PIN thì cứ nhập 123456.
        </p>
      </div>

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
        {pending ? "Đang đăng nhập..." : "Đăng nhập"}
      </button>
    </form>
  );
}
