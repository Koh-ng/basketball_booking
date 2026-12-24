/** `icon` là tên icon trong components/Icon hoặc con số ngắn. */
export type Rule = { icon: string; name: string; text: string; example: string };
export type Term = {
  name: string;
  text: string;
  /** Sơ đồ minh hoạ và bước thể hiện rõ từ này nhất. */
  play?: { slug: string; step: number };
  icon?: string;
};

/** Các mốc thời gian và số lỗi theo luật FIBA 2026 (điều 24-30, 41, 42). */
export const RULE_GROUPS: { icon: string; title: string; note: string; rules: Rule[] }[] = [
  {
    icon: "ruler",
    title: "Luật hay gặp nhất",
    note: "Chơi phong trào cũng bắt những lỗi này.",
    rules: [
      {
        icon: "footprints",
        name: "Chạy bước",
        text: "Bắt bóng khi đang chạy, hoặc vừa dừng dẫn bóng, bạn chỉ được đi thêm tối đa hai bước rồi phải chuyền hoặc ném.",
        example: "Bạn ôm bóng bằng hai tay, bước ba bước rồi mới lên rổ.",
      },
      {
        icon: "repeat",
        name: "Dẫn bóng hai lần",
        text: "Đã cầm bóng dừng lại thì không được dẫn tiếp. Chỉ còn chuyền hoặc ném.",
        example: "Bạn dừng dẫn, bị kèm chặt, rồi đập bóng xuống chạy tiếp.",
      },
      {
        icon: "construction",
        name: "Bóng ra biên",
        text: "Ai chạm bóng cuối cùng trước khi ra ngoài thì đội kia được phát bóng. Đạp lên vạch cũng tính là ra ngoài.",
        example: "Bạn nhận bóng ở góc sân nhưng gót chân đang đè lên vạch.",
      },
      {
        icon: "hand",
        name: "Lỗi cá nhân",
        text: "Không được đẩy, kéo, giữ, hoặc đánh vào tay đối thủ. Khi thủ, hãy giơ tay thẳng lên và chặn bằng cách đứng trước.",
        example: "Bạn với tay cướp bóng và đánh trúng cẳng tay người dẫn.",
      },
      {
        icon: "3s",
        name: "3 giây trong khu vực hình thang",
        text: "Khi đội bạn đang tấn công, bạn không được đứng trong khung dưới rổ của đối thủ quá 3 giây liên tục.",
        example: "Bạn đứng chờ bóng ngay dưới rổ trong khi đồng đội chuyền qua lại ở ngoài.",
      },
    ],
  },
  {
    icon: "timer",
    title: "Khi thi đấu có trọng tài",
    note: "Theo luật FIBA. Chơi phong trào thường không bắt.",
    rules: [
      {
        icon: "5s",
        name: "5 giây",
        text: "Đang cầm bóng và bị kèm sát, bạn có 5 giây để chuyền, ném hoặc dẫn. Phát bóng từ biên cũng có 5 giây.",
        example: "Bạn ôm bóng xoay qua xoay lại mà không tìm được người chuyền.",
      },
      {
        icon: "8s",
        name: "8 giây",
        text: "Có bóng ở sân nhà thì đội phải đưa bóng qua vạch giữa sân trong 8 giây.",
        example: "Đội bị ép toàn sân và chuyền mãi ở phần sân mình.",
      },
      {
        icon: "24s",
        name: "24 giây",
        text: "Mỗi lượt tấn công có 24 giây. Bóng phải rời tay trước khi hết giờ, rồi chạm vành hoặc vào rổ.",
        example: "Hết 24 giây mà bóng vẫn còn trên tay.",
      },
      {
        icon: "↩️",
        name: "Đưa bóng về sân nhà",
        text: "Bóng đã qua nửa sân đối thủ thì đội đang giữ bóng không được đưa trở lại.",
        example: "Bạn vừa qua vạch giữa, bị ép nên chuyền ngược cho đồng đội phía sau vạch.",
      },
      {
        icon: "octagon-alert",
        name: "Giới hạn số lỗi",
        text: "Một người phạm 5 lỗi thì phải rời sân. Đội đã có 4 lỗi trong một hiệp thì từ lỗi tiếp theo, đối thủ thường được ném phạt 2 quả.",
        example: "Trung phong có 4 lỗi nên phải thủ nhẹ tay hơn.",
      },
    ],
  },
];

export const TERM_GROUPS: { icon: string; title: string; terms: Term[] }[] = [
  {
    icon: "swords",
    title: "Khi tấn công",
    terms: [
      {
        name: "Screen",
        text: "Đứng yên làm bức tường để chặn người đang kèm đồng đội. Còn gọi là pick.",
        play: { slug: "pick-and-roll", step: 1 },
      },
      {
        name: "Roll",
        text: "Đặt screen xong thì xoay người chạy vào rổ để nhận bóng.",
        play: { slug: "pick-and-roll", step: 3 },
      },
      { name: "Cut", text: "Chạy nhanh vào chỗ trống, thường là về phía rổ.", play: { slug: "give-and-go", step: 2 } },
      {
        name: "Spacing",
        text: "Đứng cách xa nhau để một người thủ không kèm được hai người.",
        play: { slug: "pass-cut-fill", step: 0 },
      },
      { name: "Drive", text: "Dẫn bóng tấn công thẳng vào rổ.", play: { slug: "drive-and-kick", step: 1 } },
      {
        name: "Kick-out",
        text: "Đang đột phá thì chuyền ra ngoài cho người đang trống.",
        play: { slug: "drive-kick-corner", step: 3 },
      },
      {
        name: "Fast break",
        icon: "zap",
        text: "Phản công nhanh, chạy lên trước khi đội kia kịp về thủ.",
      },
    ],
  },
  {
    icon: "shield",
    title: "Khi phòng thủ",
    terms: [
      {
        name: "Box out",
        icon: "brick-wall",
        text: "Khi có người ném, đứng chắn giữa đối thủ và rổ để giành bóng bật bảng.",
      },
      {
        name: "Help",
        text: "Bỏ người của mình một chút để chặn người vừa vượt qua đồng đội.",
        play: { slug: "help-and-recover", step: 1 },
      },
      {
        name: "Switch",
        text: "Hai người thủ đổi người kèm cho nhau, thường là khi gặp screen.",
        play: { slug: "switch-screen", step: 2 },
      },
      {
        name: "Closeout",
        text: "Chạy ra áp sát người sắp ném, chậm lại ở hai bước cuối và giơ tay.",
        play: { slug: "help-and-recover", step: 3 },
      },
      { name: "Kèm người", text: "Mỗi người lo một đối thủ, họ đi đâu mình theo đó.", play: { slug: "shell-defense", step: 0 } },
      { name: "Thủ khu vực", text: "Mỗi người lo một vùng sân thay vì một người. Còn gọi là zone.", play: { slug: "zone-2-2", step: 0 } },
    ],
  },
];
