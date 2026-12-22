import type { Point } from "./plays";

export type PositionId = "pg" | "sg" | "sf" | "pf" | "c";

export type Position = {
  id: PositionId;
  short: string;
  icon: string;
  name: string;
  summary: string;
  spot: Point;
  spotText: string;
  offense: string;
  defense: string;
  dos: string[];
  mistakes: string[];
  plays: string[];
};

export const POSITIONS: Position[] = [
  {
    id: "pg",
    short: "PG",
    icon: "🧭",
    name: "Người dẫn bóng",
    summary: "Đưa bóng lên và chuyền cho người trống",
    spot: [50, 63],
    spotText: "Ở đỉnh, đối diện rổ, để nhìn được cả sân.",
    offense: "Đưa bóng qua nửa sân, gọi đồng đội vào chỗ và chuyền cho người đang trống.",
    defense: "Ép người cầm bóng của đối thủ và chặn đường vào giữa.",
    dos: [
      "Ngẩng đầu khi dẫn để thấy ai đang trống.",
      "Chuyền sớm, trước khi bị hai người vây.",
      "Đội mất bóng thì chạy về trước tiên.",
    ],
    mistakes: [
      "Cúi nhìn bóng khi dẫn.",
      "Dẫn quá lâu trong khi bốn người khác đứng chờ.",
      "Dừng dẫn khi chưa biết sẽ chuyền cho ai.",
    ],
    plays: ["pick-and-roll", "give-and-go", "drive-and-kick"],
  },
  {
    id: "sg",
    short: "SG",
    icon: "🎯",
    name: "Người ném ngoài",
    summary: "Tìm chỗ trống và sẵn sàng ném",
    spot: [83, 42],
    spotText: "Ở cánh, quanh vạch 3 điểm.",
    offense: "Chạy tìm chỗ trống, bắt bóng là ném được ngay. Bị áp sát thì đột phá.",
    defense: "Bám người ném tốt và giơ tay mỗi khi họ chuẩn bị ném.",
    dos: [
      "Chùng gối, đưa tay sẵn trước khi bóng tới.",
      "Đổi chỗ sau mỗi đường chuyền để người kèm mất dấu.",
      "Chọn cú ném trống, không trống thì chuyền tiếp.",
    ],
    mistakes: [
      "Đứng yên chờ bóng.",
      "Ném khi có người đứng ngay trước mặt.",
      "Ném xong đứng nhìn, không chạy về thủ.",
    ],
    plays: ["screen-away", "drive-kick-corner", "extra-pass"],
  },
  {
    id: "sf",
    short: "SF",
    icon: "🏃",
    name: "Người chạy cánh",
    summary: "Cắt vào rổ, chạy phản công, làm mỗi thứ một ít",
    spot: [17, 42],
    spotText: "Ở cánh còn lại, sẵn sàng cắt vào rổ.",
    offense: "Cắt vào rổ khi người kèm lơ là và chạy nhanh lên khi đội phản công.",
    defense: "Kèm người ở cánh và lùi về giúp khi đồng đội bị vượt qua.",
    dos: [
      "Cắt vào rổ khi người kèm quay đầu nhìn bóng.",
      "Đội vừa giành được bóng thì chạy sát biên lên ngay.",
      "Vào tranh bóng bật bảng từ phía xa.",
    ],
    mistakes: [
      "Chạy vào chỗ người cầm bóng đang muốn đi.",
      "Cắt vào rồi đứng lại dưới rổ.",
      "Quên người của mình khi mải nhìn bóng.",
    ],
    plays: ["pass-cut-fill", "four-out-cut", "help-and-recover"],
  },
  {
    id: "pf",
    short: "PF",
    icon: "💪",
    name: "Người chơi trong và ngoài",
    summary: "Đặt screen, ném tầm trung, tranh bóng",
    spot: [67, 36],
    spotText: "Quanh góc trên của khu vực hình thang.",
    offense: "Đặt screen cho đồng đội, rồi lăn vào rổ hoặc bước ra ném tầm trung.",
    defense: "Box out và bước vào giúp khi đối thủ đột phá.",
    dos: [
      "Đứng thật vững khi đặt screen, hai chân rộng hơn vai.",
      "Đặt screen xong phải di chuyển tiếp.",
      "Mỗi lần có người ném là tìm người để box out.",
    ],
    mistakes: [
      "Còn di chuyển khi đang đặt screen, dễ bị thổi lỗi.",
      "Đứng chung một chỗ với C làm chật dưới rổ.",
      "Chỉ nhìn bóng bay mà không chắn người.",
    ],
    plays: ["pick-and-roll", "switch-screen", "shell-defense"],
  },
  {
    id: "c",
    short: "C",
    icon: "🏰",
    name: "Người chơi dưới rổ",
    summary: "Ghi điểm gần rổ và bảo vệ rổ",
    spot: [36, 20],
    spotText: "Sát rổ, ngay bên cạnh khu vực hình thang.",
    offense: "Nhận bóng gần rổ để kết thúc, hoặc lên đặt screen rồi roll.",
    defense: "Bảo vệ rổ, bắt bóng bật bảng và nhắc đồng đội vì bạn thấy cả sân.",
    dos: [
      "Giơ tay cao để đồng đội có chỗ chuyền.",
      "Giữ bóng ngang ngực trở lên sau khi bắt được.",
      "Giơ tay thẳng khi cản ném, đừng đánh xuống.",
    ],
    mistakes: [
      "Hạ bóng xuống thấp nên bị người nhỏ hơn cướp.",
      "Đứng quá 3 giây trong khu vực hình thang.",
      "Nhảy theo mọi động tác giả.",
    ],
    plays: ["pick-and-roll", "switch-screen", "zone-2-2"],
  },
];

export function getPosition(id: string) {
  return POSITIONS.find((p) => p.id === id);
}

export type Question = {
  text: string;
  options: { label: string; points: Partial<Record<PositionId, number>> }[];
};

export const QUESTIONS: Question[] = [
  {
    text: "So với nhóm, bạn cao cỡ nào?",
    options: [
      { label: "Thấp hơn", points: { pg: 3, sg: 1 } },
      { label: "Tầm trung", points: { sg: 1, sf: 2, pg: 1, pf: 2 } },
      { label: "Cao hơn", points: { c: 3, pf: 2, sf: 1 } },
    ],
  },
  {
    text: "Bạn mạnh nhất ở điểm nào?",
    options: [
      { label: "Nhanh nhẹn", points: { pg: 2, sg: 1, sf: 1 } },
      { label: "Bền sức, chạy nhiều", points: { sf: 3, sg: 1 } },
      { label: "Khoẻ khi va chạm", points: { c: 3, pf: 2 } },
    ],
  },
  {
    text: "Bạn dẫn bóng thế nào khi có người kèm?",
    options: [
      { label: "Tự tin", points: { pg: 3, sf: 1 } },
      { label: "Tạm được", points: { sg: 2, sf: 2 } },
      { label: "Hay mất bóng", points: { c: 2, pf: 2, sg: 1 } },
    ],
  },
  {
    text: "Bạn thích ghi điểm kiểu nào?",
    options: [
      { label: "Ném xa", points: { sg: 3, pf: 1 } },
      { label: "Đột phá vào rổ", points: { sf: 3, pg: 1 } },
      { label: "Ngay dưới rổ", points: { c: 3, pf: 2 } },
      { label: "Thích chuyền hơn", points: { pg: 3, pf: 1 } },
    ],
  },
  {
    text: "Khi đồng đội ném, bạn thường làm gì?",
    options: [
      { label: "Vào tranh bóng bật bảng", points: { pf: 3, c: 2, sf: 1 } },
      { label: "Chờ bóng ở ngoài", points: { sg: 3 } },
      { label: "Lùi về thủ", points: { pg: 1, sf: 1, sg: 1 } },
    ],
  },
  {
    text: "Khi thủ, bạn muốn kèm ai?",
    options: [
      { label: "Người dẫn bóng", points: { pg: 2, sg: 1 } },
      { label: "Người ném xa, chạy nhiều", points: { sg: 2, sf: 2 } },
      { label: "Người chơi dưới rổ", points: { c: 2, pf: 3 } },
    ],
  },
];

/** Hai vị trí cao điểm nhất, theo thứ tự. `answers[i]` là lựa chọn của câu i. */
export function rankPositions(answers: number[]): [Position, Position] {
  const score = (id: PositionId) =>
    answers.reduce((sum, a, i) => sum + (QUESTIONS[i].options[a].points[id] ?? 0), 0);
  const [first, second] = [...POSITIONS].sort((a, b) => score(b.id) - score(a.id));
  return [first, second];
}
