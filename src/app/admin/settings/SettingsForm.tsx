"use client";

import { useActionState, useEffect, useState } from "react";
import { btnPrimary, field, hint, label } from "@/components/ui";
import { saveSettingsAction } from "../actions";
import type { AppSettings } from "@/lib/settings";

export function SettingsForm({ initial }: { initial: AppSettings }) {
  const [state, formAction, pending] = useActionState(
    saveSettingsAction,
    null,
  );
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
      <div>
        <label htmlFor="adminEmail" className={label}>Email nhận nhắc nhở</label>
        <input
          type="email"
          id="adminEmail"
          name="adminEmail"
          multiple
          defaultValue={initial.adminEmail}
          placeholder="ban@email.com, ban2@email.com"
          className={field}
        />
        <p className={`mt-1.5 ${hint}`}>
          Nhận nhiều email thì cách nhau bằng dấu phẩy.
        </p>
      </div>

      <button
        type="submit"
        disabled={pending}
        className={`w-full ${btnPrimary}`}
      >
        {pending ? "Đang lưu..." : "Lưu cài đặt"}
      </button>
      {showFlash && (
        <p className="text-center text-[14px] font-bold text-success">
          Đã lưu
        </p>
      )}
    </form>
  );
}
