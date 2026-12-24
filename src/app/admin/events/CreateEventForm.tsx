"use client";

import { useActionState } from "react";
import { btnPrimary, field, label } from "@/components/ui";
import type { HostProfile } from "@/lib/hostProfiles";
import { createEventAction } from "../actions";

export function CreateEventForm({
  hosts,
  defaultHostId,
}: {
  hosts: HostProfile[];
  defaultHostId: string;
}) {
  const [state, formAction, pending] = useActionState(
    createEventAction,
    null,
  );
  const defaultHost = hosts.find((h) => h.id === Number(defaultHostId));
  // Người đã là mặc định thì bỏ khỏi danh sách chọn riêng — chọn "Mặc định" là đủ.
  const selectableHosts = hosts.filter((h) => h.id !== defaultHost?.id);

  return (
    <form action={formAction} className="flex flex-col gap-3.5">
      <div>
        <label htmlFor="new-date" className={label}>
          Ngày
        </label>
        <input id="new-date" type="date" name="eventDate" required className={field} />
      </div>
      <div>
        <span className={label}>Giờ chơi</span>
        <div className="flex gap-2">
          <input
            type="time"
            name="startTime"
            aria-label="Giờ bắt đầu"
            defaultValue="11:00"
            className={field}
          />
          <input
            type="time"
            name="endTime"
            aria-label="Giờ kết thúc"
            defaultValue="13:00"
            className={field}
          />
        </div>
      </div>
      {hosts.length > 0 && (
        <div>
          <label htmlFor="new-host" className={label}>
            Người thu tiền
          </label>
          <select id="new-host" name="hostId" defaultValue="" className={field}>
            <option value="">Mặc định{defaultHost ? ` (${defaultHost.name})` : ""}</option>
            {selectableHosts.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>
      )}
      {state?.error && (
        <p role="alert" className="text-[14px] font-bold text-danger">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={btnPrimary}>
        {pending ? "Đang tạo..." : "Tạo buổi"}
      </button>
    </form>
  );
}
