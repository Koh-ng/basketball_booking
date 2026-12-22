import type { PositionId } from "./positions";

export type Drill = {
  id: string;
  title: string;
  goal: string;
  place: "home" | "hoop";
  minutes: number;
  gear: string;
  steps: string[];
  reps: string;
  goodSign: string;
  positions: PositionId[];
  /** Video tiếng Anh trên YouTube, mở ở tab mới. */
  video: { id: string; channel: string };
};

const ALL: PositionId[] = ["pg", "sg", "sf", "pf", "c"];

export const DRILLS: Drill[] = [
  {
    id: "stationary-dribble",
    title: "Dẫn bóng tại chỗ hai tay",
    goal: "Quen bóng và dẫn được bằng cả hai tay",
    place: "home",
    minutes: 5,
    gear: "1 quả bóng, chỗ đứng khoảng 2 mét vuông",
    steps: [
      "Đứng rộng bằng vai, chùng gối, lưng thẳng.",
      "Đập bóng bằng đầu ngón tay, bóng nảy không quá thắt lưng.",
      "Dẫn tay phải, rồi đổi sang tay trái.",
      "Lặp lại nhưng đập thấp dưới đầu gối.",
    ],
    reps: "Mỗi tay 30 giây, 4 lượt. Nghỉ 15 giây giữa các lượt.",
    goodSign: "Bạn nhìn thẳng phía trước được mà bóng không chạy đi.",
    positions: ALL,
    video: { id: "CLoWxOvlHkk", channel: "ILoveBasketballTV" },
  },
  {
    id: "crossover",
    title: "Dẫn bóng đổi tay, mắt nhìn lên",
    goal: "Đổi hướng để vượt qua người kèm",
    place: "home",
    minutes: 10,
    gear: "1 quả bóng, 2 vật làm mốc như chai nước",
    steps: [
      "Đặt hai mốc cách nhau 3 mét.",
      "Dẫn chậm tới mốc, hạ người thấp xuống.",
      "Đẩy bóng thấp ngang trước mặt sang tay kia.",
      "Bước nhanh qua mốc và ngẩng đầu lên.",
    ],
    reps: "10 lần mỗi hướng, 3 lượt.",
    goodSign: "Bóng qua tay ở dưới đầu gối và bạn tăng tốc ngay sau đó.",
    positions: ["pg", "sg"],
    video: { id: "M3yD-gwjoRE", channel: "SIKANA English" },
  },
  {
    id: "defensive-slide",
    title: "Bước chân phòng thủ",
    goal: "Di chuyển ngang mà không bị vượt qua",
    place: "home",
    minutes: 5,
    gear: "Khoảng trống dài 3 đến 4 mét",
    steps: [
      "Đứng rộng hơn vai, hạ mông thấp, tay dang ra.",
      "Muốn sang phải thì đạp bằng chân trái, rồi kéo chân trái theo.",
      "Không để hai chân chạm hay bắt chéo nhau.",
      "Chạm mốc thì đổi hướng.",
    ],
    reps: "20 giây trượt, 20 giây nghỉ, 6 lượt.",
    goodSign: "Đầu bạn giữ nguyên độ cao, không nhấp nhô khi trượt.",
    positions: ALL,
    video: { id: "HHFzW6lhjmM", channel: "Beijing Falcons Basketball" },
  },
  {
    id: "pivot",
    title: "Pivot và che bóng",
    goal: "Xoay người giữ bóng mà không chạy bước",
    place: "home",
    minutes: 5,
    gear: "1 quả bóng",
    steps: [
      "Cầm bóng chắc hai tay ở ngang ngực, khuỷu tay mở ra.",
      "Chọn một chân làm trụ, chân này không rời chỗ.",
      "Bước chân kia ra trước để xoay, rồi xoay ra sau.",
      "Luôn đưa bóng về phía xa người kèm tưởng tượng.",
    ],
    reps: "10 lần xoay mỗi chân trụ, 3 lượt.",
    goodSign: "Mũi chân trụ chỉ xoay tại chỗ, không trượt đi.",
    positions: ["pf", "c"],
    video: { id: "3GPNfqIzs9Y", channel: "Jr. NBA Jr. WNBA" },
  },
  {
    id: "wall-pass",
    title: "Chuyền vào tường",
    goal: "Chuyền nhanh, thẳng và đúng tầm ngực",
    place: "home",
    minutes: 10,
    gear: "1 quả bóng, một bức tường chắc",
    steps: [
      "Đứng cách tường khoảng 3 mét, đánh dấu một điểm ngang ngực.",
      "Bước một chân lên và đẩy bóng bằng hai tay vào điểm đó.",
      "Bắt bóng bật ra rồi chuyền tiếp ngay.",
      "Đổi sang chuyền đập đất, bóng chạm sàn ở khoảng hai phần ba đường đi.",
    ],
    reps: "20 lần chuyền ngực, 20 lần chuyền đập đất, 3 lượt.",
    goodSign: "Hai ngón cái chỉ xuống đất sau khi bóng rời tay.",
    positions: ["pg", "sf"],
    video: { id: "W3xkjUKL7v4", channel: "Bartlett Basketball Academy" },
  },
  {
    id: "layup",
    title: "Lên rổ hai tay",
    goal: "Ghi điểm từ cả bên phải và bên trái",
    place: "hoop",
    minutes: 15,
    gear: "1 quả bóng, 1 rổ",
    steps: [
      "Bên phải: bước chân phải, bước chân trái, rồi bật lên bằng chân trái.",
      "Đưa bóng bằng tay phải vào góc trên của ô vuông trên bảng.",
      "Tập đi bộ trước, đúng nhịp rồi mới dẫn bóng chạy vào.",
      "Sang bên trái thì đổi ngược lại tất cả.",
    ],
    reps: "Vào 10 quả mỗi bên, 2 lượt.",
    goodSign: "Bạn bật bằng chân ở phía trong, gần rổ hơn, và không phải đếm bước nữa.",
    positions: ALL,
    video: { id: "q4IqeXob_qg", channel: "SIKANA English" },
  },
  {
    id: "form-shooting",
    title: "Ném gần rổ, sửa tư thế",
    goal: "Có một động tác ném đúng và giống nhau mỗi lần",
    place: "hoop",
    minutes: 10,
    gear: "1 quả bóng, 1 rổ",
    steps: [
      "Đứng cách rổ khoảng 1 mét, chùng gối.",
      "Đặt bóng trên tay ném, tay kia chỉ giữ nhẹ bên cạnh.",
      "Duỗi chân và tay cùng lúc, gập cổ tay khi thả bóng.",
      "Vào 5 quả thì lùi lại một bước.",
    ],
    reps: "Vào 5 quả ở mỗi khoảng cách, 4 khoảng cách.",
    goodSign: "Bóng xoáy ngược và rơi vào rổ mà ít chạm vành.",
    positions: ALL,
    video: { id: "J6_-SaW_GUE", channel: "SAVI Coaching" },
  },
  {
    id: "catch-and-shoot",
    title: "Bắt bóng rồi ném",
    goal: "Ném được ngay khi nhận bóng",
    place: "hoop",
    minutes: 15,
    gear: "1 quả bóng, 1 rổ, có người chuyền thì tốt hơn",
    steps: [
      "Chọn 3 chỗ: hai cánh và đỉnh, ở khoảng cách bạn ném tới.",
      "Chùng gối và đưa hai tay ra trước khi bóng tới.",
      "Bắt bóng, đặt chân hướng về rổ và ném liền.",
      "Tập một mình thì tự tung bóng xoáy ngược ra trước rồi bắt.",
    ],
    reps: "10 quả mỗi chỗ, 2 lượt.",
    goodSign: "Bạn không phải hạ bóng xuống trước khi ném.",
    positions: ["sg", "sf"],
    video: { id: "O5b5HaxCE3U", channel: "Jr. NBA Jr. WNBA" },
  },
  {
    id: "mikan",
    title: "Ném dưới rổ liên tục hai bên",
    goal: "Kết thúc gần rổ nhanh bằng cả hai tay",
    place: "hoop",
    minutes: 5,
    gear: "1 quả bóng, 1 rổ",
    steps: [
      "Đứng ngay dưới rổ, giữ bóng cao hơn cằm.",
      "Bước sang phải và ném bằng tay phải chạm bảng.",
      "Bắt bóng khi vừa qua rổ, không để rơi xuống đất.",
      "Bước sang trái và ném bằng tay trái. Làm liên tục.",
    ],
    reps: "30 giây liên tục, 4 lượt.",
    goodSign: "Bóng không lúc nào xuống dưới ngực.",
    positions: ["pf", "c"],
    video: { id: "Q1LiWKc8-Ls", channel: "TeamSnap" },
  },
  {
    id: "box-out",
    title: "Box out và bắt bóng bật bảng",
    goal: "Giành bóng nhờ vị trí, không cần cao hơn",
    place: "hoop",
    minutes: 10,
    gear: "1 quả bóng, 1 rổ, 2 người",
    steps: [
      "Một người đóng vai tấn công, người kia đứng kèm.",
      "Ném bóng lên bảng. Người thủ quay lưng lại và chạm hông vào người kia.",
      "Hạ thấp người, dang tay, giữ người kia ở sau lưng.",
      "Bật lên bắt bóng bằng hai tay rồi giữ ngang ngực.",
    ],
    reps: "8 lần rồi đổi vai, 2 lượt.",
    goodSign: "Bóng chạm đất trước mặt bạn mà người kia vẫn ở sau lưng.",
    positions: ["pf", "c"],
    video: { id: "NiwfyUgomJE", channel: "Coach Ashworth" },
  },
];
