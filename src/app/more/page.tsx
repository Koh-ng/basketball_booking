import { AdminMenu } from "@/components/AdminMenu";
import { PageHeader } from "@/components/PageHeader";
import { RowLink } from "@/components/RowLink";
import { isAdmin } from "@/lib/auth";
import { getViewer } from "@/lib/cached";
import { VENUE } from "@/lib/venue";

export const metadata = { title: "Thêm — Bóng Rổ Chủ Nhật" };

export default async function MorePage() {
  const [me, admin] = await Promise.all([getViewer(), isAdmin()]);
  return (
    <div>
      <PageHeader title="Thêm" />
      {me ? (
        <RowLink
          href="/account"
          icon="user-round"
          label="Tài khoản và mã PIN"
          text={me.usesDefaultPin ? `${me.name}, đang dùng PIN mặc định` : me.name}
        />
      ) : (
        <RowLink href="/login" icon="user-round" label="Đăng nhập" />
      )}
      <RowLink href="/guide" icon="circle-question-mark" label="Hướng dẫn" />
      <RowLink href="/rules" icon="scroll-text" label="Luật của hội" />
      <RowLink href="/feedback" icon="message-circle" label="Góp ý, báo lỗi" />
      <RowLink
        href={VENUE.mapsUrl}
        icon="map-pin"
        label={VENUE.name}
        text={VENUE.address}
      />
      {!admin && <RowLink href="/admin" icon="shield-user" label="Quản lý" />}

      {admin && (
        <section className="mt-6">
          <h2 className="mb-1 text-[16px] font-extrabold text-ink">Quản lý</h2>
          <RowLink href="/admin" icon="shield-user" label="Buổi tuần này và thu tiền" />
          <AdminMenu />
        </section>
      )}

      <p className="mt-8 text-center text-[12px] leading-relaxed font-medium text-ink/65">
        {VENUE.schedule}
        <span className="block">
          Built by @xuanbach02 &amp; @koh.nguyen for the boys. © Copyright reserved
        </span>
      </p>
    </div>
  );
}
