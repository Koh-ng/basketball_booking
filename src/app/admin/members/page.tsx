import { PageHeader } from "@/components/PageHeader";
import { btnPrimary, field, hint } from "@/components/ui";
import { db } from "@/db";
import { members } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { addMemberAction } from "../actions";
import { MemberRow } from "./MemberRow";

export default async function MembersPage() {
  await requireAdmin();
  const allMembers = await db.select().from(members).orderBy(members.name);

  return (
    <div>
      <PageHeader title="Thành viên" back={{ href: "/admin", label: "Quản lý" }}
        text="Người bị ẩn không còn trong danh sách vote của buổi mới, lịch sử cũ vẫn giữ nguyên." />

      <form action={addMemberAction} className="mb-3 flex gap-2">
        <input
          type="text"
          name="name"
          placeholder="Tên thành viên mới"
          aria-label="Tên thành viên mới"
          required
          className={field}
        />
        <button className={`shrink-0 ${btnPrimary}`}>Thêm</button>
      </form>

      {allMembers.map((m) => (
        <MemberRow key={m.id} member={m} />
      ))}
      {allMembers.length === 0 && <p className={hint}>Chưa có thành viên nào.</p>}
    </div>
  );
}
