"use client";

import { useActionState, useEffect, useState } from "react";
import { btnPrimary, field, label } from "@/components/ui";
import { saveHostProfileAction } from "../actions";
import type { HostProfile } from "@/lib/hostProfiles";

export function HostProfileForm({
  initial,
}: {
  initial: HostProfile | null;
}) {
  const [state, formAction, pending] = useActionState(
    saveHostProfileAction,
    null,
  );
  // Trang có nhiều form giống nhau, id phải khác nhau.
  const key = initial?.id ?? "new";
  const [showFlash, setShowFlash] = useState(false);

  useEffect(() => {
    if (!state?.ok) return;
    setShowFlash(true);
    const t = setTimeout(() => setShowFlash(false), 2000);
    return () => clearTimeout(t);
  }, [state]);

  return (
    <form
      action={formAction}
      className="flex flex-col gap-4"
    >
      {initial && <input type="hidden" name="hostId" value={initial.id} />}
      <div>
        <label htmlFor={`name-${key}`} className={label}>Tên người thu tiền</label>
        <input
          type="text"
          id={`name-${key}`}
          name="name"
          defaultValue={initial?.name ?? ""}
          placeholder="VD: Khôi"
          className={field}
        />
      </div>
      <div>
        <label htmlFor={`bankCode-${key}`} className={label}>Mã ngân hàng (VD: MB, VCB...)</label>
        <input
          type="text"
          id={`bankCode-${key}`}
          name="bankCode"
          defaultValue={initial?.bankCode ?? ""}
          placeholder="VCB"
          className={field}
        />
      </div>
      <div>
        <label htmlFor={`bankAccountNo-${key}`} className={label}>Số tài khoản</label>
        <input
          type="text"
          id={`bankAccountNo-${key}`}
          name="bankAccountNo"
          defaultValue={initial?.bankAccountNo ?? ""}
          placeholder="0123456789"
          className={field}
        />
      </div>
      <div>
        <label htmlFor={`bankAccountName-${key}`} className={label}>Tên chủ tài khoản</label>
        <input
          type="text"
          id={`bankAccountName-${key}`}
          name="bankAccountName"
          defaultValue={initial?.bankAccountName ?? ""}
          placeholder="NGUYEN VAN A"
          className={field}
        />
      </div>

      {state?.error && (
        <p role="alert" className="text-[14px] font-bold text-danger">
          {state.error}
        </p>
      )}

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={pending}
          className={`w-full ${btnPrimary}`}
        >
          {pending
            ? "Đang lưu..."
            : initial
              ? "Lưu thay đổi"
              : "Thêm người thu tiền"}
        </button>
      </div>
      {showFlash && (
        <p className="text-center text-[14px] font-bold text-success">
          Đã lưu
        </p>
      )}
    </form>
  );
}
