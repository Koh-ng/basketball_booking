import { CollapsibleSection } from "@/components/CollapsibleSection";
import { ConfirmButton } from "@/components/ConfirmButton";
import { CopyButton } from "@/components/CopyButton";
import { PageHeader } from "@/components/PageHeader";
import { btnPlain, field, hint, label } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { sepayWebhookKey } from "@/lib/bankTransactions";
import { listHostProfiles, MAX_HOST_PROFILES } from "@/lib/hostProfiles";
import { getSettings } from "@/lib/settings";
import { APP_URL } from "@/lib/venue";
import { deleteHostProfileAction, setDefaultHostAction } from "../actions";
import { HostProfileForm } from "./HostProfileForm";

export default async function HostProfilesPage() {
  await requireAdmin();
  const [hosts, settings] = await Promise.all([
    listHostProfiles(),
    getSettings(),
  ]);

  const webhookKey = sepayWebhookKey();

  return (
    <div>
      <PageHeader title="Người thu tiền" back={{ href: "/admin", label: "Quản lý" }}
        text={`Mã QR của mỗi buổi dùng tài khoản của người thu tiền buổi đó. Tối đa ${MAX_HOST_PROFILES} người.`} />
      {hosts.length > 0 && (
        <form action={setDefaultHostAction} className="mb-5">
          <label htmlFor="default-host" className={label}>
            Người thu mặc định
          </label>
          <div className="flex gap-2">
            <select
              id="default-host"
              name="defaultHostId"
              defaultValue={settings.defaultHostId}
              className={field}
            >
              <option value="">Không có</option>
              {hosts.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
            <button className={`shrink-0 ${btnPlain}`}>Lưu</button>
          </div>
          <p className={`mt-1.5 ${hint}`}>Dùng cho buổi chưa chọn người thu riêng.</p>
        </form>
      )}

      <div className="border-t border-ink/10">
        {hosts.map((h) => (
          <CollapsibleSection
            key={h.id}
            label={h.name}
            text={[h.bankCode, h.bankAccountNo].filter(Boolean).join(" ")}
          >
            <HostProfileForm initial={h} />
            <form action={deleteHostProfileAction} className="mt-2.5">
              <input type="hidden" name="hostId" value={h.id} />
              <ConfirmButton label={`Xoá ${h.name}`} question={`Xoá ${h.name} và tài khoản nhận tiền?`} />
            </form>
          </CollapsibleSection>
        ))}
        {hosts.length < MAX_HOST_PROFILES && (
          <CollapsibleSection label="Thêm người thu tiền">
            <HostProfileForm initial={null} />
          </CollapsibleSection>
        )}
        {webhookKey && (
          <CollapsibleSection label="Tự xác nhận tiền vào qua SePay">
            <div className="space-y-2 text-[14px] leading-relaxed font-medium text-ink/75">
              <p>
                Ai quét QR và giữ nguyên nội dung chuyển khoản sẽ được tự đánh dấu &quot;Đã
                nhận&quot;. Khoản nào không rõ của ai sẽ hiện ở trang buổi đó để bạn gán.
              </p>
              <p>
                Vào my.sepay.vn, mục Webhooks, thêm webhook: sự kiện{" "}
                <b className="text-ink">Có tiền vào</b>, chọn đúng tài khoản ngân hàng, không
                lọc theo mã thanh toán, xác thực <b className="text-ink">API Key</b>, rồi dán 2
                thông tin dưới.
              </p>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <CopyButton label="Copy URL" text={`${APP_URL}/api/sepay`} />
              <CopyButton label="Copy API Key" text={webhookKey} />
            </div>
          </CollapsibleSection>
        )}
      </div>
    </div>
  );
}
