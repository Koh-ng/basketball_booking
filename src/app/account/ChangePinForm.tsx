"use client";

import { useActionState, useEffect, useState } from "react";
import { btnPrimary, field, label } from "@/components/ui";
import { changeMemberPinAction } from "../memberActions";

export function ChangePinForm() {
  const [state, formAction, pending] = useActionState(
    changeMemberPinAction,
    null,
  );
  const [showFlash, setShowFlash] = useState(false);

  useEffect(() => {
    if (!state?.ok) return;
    setShowFlash(true);
    const t = setTimeout(() => setShowFlash(false), 2500);
    return () => clearTimeout(t);
  }, [state]);

  return (
    <form
      action={formAction}
      className="flex flex-col gap-4"
    >
      <div>
        <label htmlFor="newPin" className={label}>
          Mã PIN mới (4-6 chữ số)
        </label>
        <input
          type="password"
          id="newPin"
          name="newPin"
          inputMode="numeric"
          autoComplete="off"
          className={`${field} tracking-widest`}
        />
      </div>
      <div>
        <label htmlFor="confirmPin" className={label}>
          Nhập lại mã PIN mới
        </label>
        <input
          type="password"
          id="confirmPin"
          name="confirmPin"
          inputMode="numeric"
          autoComplete="off"
          className={`${field} tracking-widest`}
        />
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
        {pending ? "Đang lưu..." : "Đổi mã PIN"}
      </button>
      {showFlash && (
        <p className="text-center text-[14px] font-bold text-success">
          Đã đổi mã PIN
        </p>
      )}
    </form>
  );
}
