import { CollapsibleSection } from "@/components/CollapsibleSection";
import { PageHeader } from "@/components/PageHeader";
import { RowLink } from "@/components/RowLink";

export const metadata = {
  title: "Hướng dẫn — Bóng Rổ Chủ Nhật",
};

function Step({
  n,
  title,
  children,
  img,
}: {
  n: number;
  title: string;
  children: React.ReactNode;
  img?: string;
}) {
  return (
    <div className="flex gap-3 border-b border-ink/6 py-3.5 first:pt-1 last:border-b-0 last:pb-1">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[12px] font-extrabold text-brand-dark">
        {n}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-extrabold text-ink">{title}</p>
        <p className="mt-1 text-[14px] leading-relaxed font-medium text-ink/75">
          {children}
        </p>
        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img}
            alt={title}
            className="mt-2.5 w-full max-w-[280px] rounded-xl border border-ink/8"
          />
        )}
      </div>
    </div>
  );
}

export default function GuidePage() {
  return (
    <div>
      <PageHeader title="Hướng dẫn" text="Bấm vào câu hỏi để xem cách làm." />

      <CollapsibleSection label="Vote đi/không đi buổi chơi thế nào?">
        <div>
          <Step n={1} title="Đăng nhập bằng tên của bạn" img="/guide/01-login.png">
            Bấm <b className="text-ink">Đăng nhập</b> ở góc trên, chọn tên
            mình trong danh sách và nhập mã PIN (mặc định là{" "}
            <b className="text-ink">123456</b> nếu chưa từng đổi). Việc này
            chỉ cần làm 1 lần, app sẽ nhớ cho lần sau.
          </Step>
          <Step n={2} title="Vote Đi / Không đi cho buổi sắp tới" img="/guide/02-vote.png">
            Vào trang chủ, thấy buổi sắp tới hiện ngay trên cùng. Bấm{" "}
            <b className="text-success">Đi</b> nếu tham gia, hoặc{" "}
            <b className="text-ink/65">Không đi</b> nếu không. Có thể đổi
            vote thoải mái cho tới khi khoá vote lúc{" "}
            <b className="text-ink">12h trưa thứ 5</b> trước buổi chơi — sau
            mốc đó vote đi mà không đi thì vẫn tính tiền, còn nếu bạn đi được
            hoặc đổi ý thì nhắn lên group nhé.
          </Step>
          <Step n={3} title="Theo dõi danh sách đi/không đi">
            Ngay dưới phần vote là danh sách ai đã{" "}
            <b className="text-success">Đi</b>, ai{" "}
            <b className="text-ink/65">Không đi</b> và ai{" "}
            <b className="text-amber">Chưa vote</b>, cập nhật realtime cho
            mọi người xem chung.
          </Step>
        </div>
      </CollapsibleSection>

      <CollapsibleSection label="Dẫn thêm bạn bè / khách vãng lai đi cùng thế nào?">
        <div>
          <Step n={1} title="Chọn dẫn thêm người ngay khi vote Đi" img="/guide/03-vote-guest.png">
            Sau khi bấm Đi, dòng{" "}
            <b className="text-ink">Dẫn thêm khách</b> hiện ra. Bấm dấu cộng
            để chọn số người, rồi ghi tên nếu muốn (không bắt buộc). Áp dụng cho cả bạn bè trong nhóm lẫn
            khách vãng lai ngoài nhóm.
          </Step>
          <Step n={2} title="Khách vãng lai (không có trong nhóm) có cần tự vote không?">
            Không cần — khách vãng lai không tự vote hay tự chuyển khoản
            trong app.{" "}
            <b className="text-ink">Người rủ khách đi cùng sẽ vote hộ</b>{" "}
            luôn bằng cách dẫn thêm người ở bước 1.
          </Step>
          <Step n={3} title="Ai chuyển tiền cho khách vãng lai?">
            Người rủ sẽ chuyển tiền gộp luôn phần của khách. Ví dụ: Nam rủ
            bạn Tuấn (không có trong nhóm) đi chơi cùng — Nam vote Đi, dẫn
            thêm 1 khách, ghi tên Tuấn. Khi chốt tiền, Nam sẽ thấy số tiền
            hiển thị đã gồm cả phần của mình lẫn phần của Tuấn (VD:{" "}
            <i>&quot;gồm bạn và 1 khách&quot;</i>) và chỉ cần
            chuyển 1 lần duy nhất — Tuấn không cần cài app hay tự thanh toán.
          </Step>
        </div>
      </CollapsibleSection>

      <CollapsibleSection label="Chuyển tiền sân sau buổi chơi thế nào?">
        <div>
          <Step n={1} title="Admin chốt tổng chi phí">
            Sau khi chơi xong, admin nhập tổng tiền sân/nước vào hệ thống.
            App tự động chia đều cho tất cả người tham gia (tính cả khách
            vãng lai là 1 suất).
          </Step>
          <Step n={2} title="Xem số tiền cần chuyển" img="/guide/04-payment.png">
            Quay lại trang chủ hoặc trang buổi đó, phần{" "}
            <b className="text-ink">Tiền sân</b> sẽ hiện rõ số tiền bạn
            cần chuyển, kèm mã QR VietQR đã điền sẵn số tiền + nội dung
            chuyển khoản.
          </Step>
          <Step n={3} title="Chuyển khoản: quét QR hoặc bấm mở app ngân hàng">
            Có 2 cách: (1) dùng app ngân hàng bất kỳ quét mã QR hiển thị,
            hoặc (2) bấm <b className="text-ink">Mở app bank</b> rồi chọn ngân hàng bạn dùng (MB Bank,
            Vietcombank, Techcombank, ACB, VIB, VPBank, TPBank...) để mở app
            đó ngay — lưu ý vẫn cần tự kiểm tra lại số tiền/nội dung trước
            khi xác nhận chuyển.
          </Step>
          <Step n={4} title="Xác nhận chuyển khoản">
            Chuyển xong, bạn bấm <b>Đã chuyển</b>; admin kiểm tra và chuyển
            trạng thái thành
            <b className="text-success"> Đã nhận</b> trong danh sách — vậy
            là xong, không cần báo lại. Nếu bạn quên bấm <b>Đã chuyển</b>,
            admin vẫn xác nhận <b className="text-success">Đã nhận</b> được
            khi thấy tiền về.
          </Step>
        </div>
      </CollapsibleSection>

      <CollapsibleSection label="Muốn tham gia thường xuyên (vào nhóm) thì làm sao?">
        <div>
          <p className="text-[13px] leading-relaxed font-semibold text-ink/70">
            App này chỉ dành cho member trong danh sách cố định của nhóm.
            Nếu bạn muốn trở thành member thường xuyên,{" "}
            <b className="text-ink">
              nhắn tin trực tiếp cho admin trong group chat
            </b>{" "}
            để được thêm tên vào hệ thống — sau đó có thể đăng nhập và vote
            như hướng dẫn ở trên.
          </p>
        </div>
      </CollapsibleSection>

      <RowLink href="/rules" icon="scroll-text" label="Luật của hội" />

      <p className="mt-3.5 text-center text-[13px] font-semibold text-ink/65">
        Có thắc mắc gì cứ hỏi trong group nhé.
      </p>
    </div>
  );
}
