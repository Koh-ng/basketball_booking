"use client";

import { useActionState, useRef } from "react";
import { btnPrimary, field } from "@/components/ui";
import { adminAddParticipantAction } from "./actions";

export function AddParticipantForm({
  eventId,
  candidates,
}: {
  eventId: number;
  candidates: { id: number; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(
    adminAddParticipantAction,
    null,
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = `attendance-candidates-${eventId}`;

  return (
    <form
      action={(formData) => {
        formAction(formData);
        if (inputRef.current) inputRef.current.value = "";
      }}
      className="flex flex-col gap-1.5"
    >
      <input type="hidden" name="eventId" value={eventId} />
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          list={listId}
          name="memberName"
          placeholder="Tìm tên để thêm"
          aria-label="Tên người muốn thêm vào buổi"
          autoComplete="off"
          className={field}
        />
        <datalist id={listId}>
          {candidates.map((m) => (
            <option key={m.id} value={m.name} />
          ))}
        </datalist>
        <button
          type="submit"
          disabled={pending}
          className={`shrink-0 ${btnPrimary}`}
        >
          {pending ? "Đang thêm..." : "Thêm"}
        </button>
      </div>
      {state?.error && (
        <p className="text-[14px] font-bold text-danger">
          {state.error}
        </p>
      )}
    </form>
  );
}
