import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { btnPlain, btnPrimary } from "@/components/ui";
import { getCachedMembers, getViewer } from "@/lib/cached";
import { memberLogoutAction } from "../memberActions";
import { LoginForm } from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const nextPath = next && next.startsWith("/") ? next : "/";
  const [me, allMembers] = await Promise.all([getViewer(), getCachedMembers()]);
  // Chỉ gửi id + tên xuống trình duyệt.
  const activeMembers = allMembers
    .filter((m) => m.active)
    .map(({ id, name }) => ({ id, name }));

  return (
    <div>
      <PageHeader
        title="Đăng nhập"
        text={me ? `Máy này đang đăng nhập với tên ${me.name}.` : undefined}
      />

      {me ? (
        <div className="flex flex-col gap-2.5">
          <Link href={nextPath} className={btnPrimary}>
            Tiếp tục với {me.name}
          </Link>
          <form action={memberLogoutAction}>
            <input type="hidden" name="next" value="/login" />
            <button className={`w-full ${btnPlain}`}>Đổi người khác</button>
          </form>
        </div>
      ) : (
        <LoginForm members={activeMembers} next={nextPath} />
      )}
    </div>
  );
}
