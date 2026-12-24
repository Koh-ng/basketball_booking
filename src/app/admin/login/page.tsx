"use client";

import { useActionState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { btnPrimary, field, label } from "@/components/ui";
import { loginAction } from "../actions";

export default function AdminLoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, null);

  return (
    <form action={formAction}>
      <PageHeader title="Đăng nhập quản lý" text="Chỉ dành cho admin của nhóm." />
      <label htmlFor="pin" className={label}>
        Mã PIN quản lý
      </label>
      <input
        id="pin"
        type="password"
        name="pin"
        inputMode="numeric"
        autoFocus
        className={`${field} tracking-widest`}
      />
      {state?.error && (
        <p role="alert" className="mt-2 text-[14px] font-bold text-danger">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={`mt-4 w-full ${btnPrimary}`}>
        {pending ? "Đang kiểm tra..." : "Đăng nhập"}
      </button>
    </form>
  );
}
