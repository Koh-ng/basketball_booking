import { PageHeader } from "@/components/PageHeader";

export const metadata = {
  title: "Luật — Bóng Rổ Chủ Nhật",
};

const RULES = [
  "Anh em vui vẻ lành mạnh, không hơn thua cạnh tranh",
  "Khi chơi không bạo lực, xô xát, cố ý đẩy hay chơi lỗi, nếu xảy ra cãi nhau sẽ bị cấm chơi",
  "Nếu dẫn người quen thì hãy chủ động rủ những người match vibe anh em trong hội",
  "Hãy cố gắng đảm bảo người bạn dẫn đi cùng sẽ đi, tránh trường hợp không đủ người chơi",
  "Đi lâu dài thì add Facebook, add group trên Messenger",
  "Báo trước nếu không đi thường xuyên hoặc nghỉ hẳn",
  "Voting sẽ khoá vào 12h trưa thứ 5 trước buổi chơi; nếu vote đi mà không đi thì vẫn sẽ tính và đóng tiền. Nếu có thể tham gia được hoặc đổi ý sau đó, vui lòng nhắn lên group",
  "Nếu kẹt không đi thường xuyên được (vắng liên tục từ 4 buổi trở lên), tụi mình xin phép remove khỏi group trước — khi nào đi đều lại được thì add lại ngay, để nhóm luôn active và duy trì sân chơi kỷ luật cho anh em mỗi tuần",
];

export default function RulesPage() {
  return (
    <div>
      <PageHeader title="Luật của hội" text="Chơi đẹp, vui là chính." />
      <ol>
        {RULES.map((rule, i) => (
          <li key={i} className="flex gap-3.5 border-b border-ink/10 py-3.5 last:border-b-0">
            <span className="w-5 shrink-0 text-[15px] leading-relaxed font-extrabold text-brand-dark tabular-nums">
              {i + 1}
            </span>
            <span className="text-[15px] leading-relaxed font-medium text-ink">{rule}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
