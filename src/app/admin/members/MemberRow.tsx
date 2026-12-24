"use client";

import { useActionState } from "react";
import { CollapsibleSection } from "@/components/CollapsibleSection";
import { btnPlain, field, label } from "@/components/ui";
import type { Member } from "@/db/schema";
import { renameMemberAction, resetMemberPinAction, toggleMemberAction } from "../actions";

export function MemberRow({ member }: { member: Member }) {
  const [state, formAction, pending] = useActionState(renameMemberAction, null);
  const notes = [
    !member.active && "Đang ẩn",
    member.pinHash === null && "PIN mặc định",
  ].filter(Boolean);

  return (
    <CollapsibleSection
      label={<span className={member.active ? "" : "text-ink/65"}>{member.name}</span>}
      text={notes.join(", ")}
    >
      <form action={formAction}>
        <input type="hidden" name="memberId" value={member.id} />
        <label htmlFor={`name-${member.id}`} className={label}>
          Đổi tên
        </label>
        <div className="flex gap-2">
          <input
            id={`name-${member.id}`}
            type="text"
            name="name"
            key={member.name}
            defaultValue={member.name}
            className={field}
          />
          <button disabled={pending} className={`shrink-0 ${btnPlain}`}>
            Lưu
          </button>
        </div>
        {state && (
          <p
            role="status"
            className={`mt-1.5 text-[14px] font-bold ${state.ok ? "text-success" : "text-danger"}`}
          >
            {state.ok ? "Đã lưu" : state.error}
          </p>
        )}
      </form>
      <div className="mt-2.5 flex flex-col gap-2.5">
        <form action={toggleMemberAction}>
          <input type="hidden" name="memberId" value={member.id} />
          <input type="hidden" name="active" value={member.active ? "false" : "true"} />
          <button className={`w-full ${btnPlain}`}>
            {member.active ? "Ẩn khỏi danh sách" : "Kích hoạt lại"}
          </button>
        </form>
        {member.pinHash !== null && (
          <form action={resetMemberPinAction}>
            <input type="hidden" name="memberId" value={member.id} />
            <button className={`w-full ${btnPlain}`}>Đặt lại PIN về 123456</button>
          </form>
        )}
      </div>
    </CollapsibleSection>
  );
}
