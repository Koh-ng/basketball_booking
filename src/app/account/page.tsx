import { redirect } from "next/navigation";
import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { btnPlain } from "@/components/ui";
import { getViewer } from "@/lib/cached";
import { memberLogoutAction } from "../memberActions";
import { ChangePinForm } from "./ChangePinForm";

export default async function AccountPage() {
  const me = await getViewer();
  if (!me) redirect("/login?next=/account");

  return (
    <div>
      <PageHeader
        title={me.name}
        text={
          me.usesDefaultPin
            ? "Bạn đang dùng mã PIN mặc định (123456). Đổi bên dưới nếu muốn chắc hơn."
            : "Đổi mã PIN hoặc đăng xuất khỏi máy này."
        }
      />

      <ChangePinForm />

      <form action={memberLogoutAction} className="mt-8 border-t border-ink/10 pt-5">
        <input type="hidden" name="next" value="/" />
        <button className={`w-full ${btnPlain}`}>
          <Icon name="log-out" size={18} />
          Đăng xuất
        </button>
      </form>
    </div>
  );
}
