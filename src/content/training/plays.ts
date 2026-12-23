/**
 * Tình huống 2vs2 đến 5vs5 cho trang Training.
 *
 * Toạ độ tính theo nửa sân rộng 100, rổ ở phía trên tại (50, 10.5).
 * `o1`…`o5` là đội công, `x1`…`x5` là đội thủ. Mỗi bước chỉ ghi những gì thay
 * đổi so với bước trước; đường chạy, dẫn bóng và chuyền được vẽ tự động.
 */
export type Point = readonly [x: number, y: number];
export type PlayerId =
  | "o1"
  | "o2"
  | "o3"
  | "o4"
  | "o5"
  | "x1"
  | "x2"
  | "x3"
  | "x4"
  | "x5";

export type Move = {
  to: Point;
  /** Điểm kéo cong đường chạy. */
  via?: Point;
  /** Chạy tới để đứng chắn: cuối đường vẽ vạch ngang. */
  screen?: boolean;
};

export type Step = {
  text: string;
  moves?: Partial<Record<PlayerId, Move>>;
  /** Người giữ bóng cuối bước, hoặc "rim" khi ném. Bỏ trống là không đổi. */
  ball?: PlayerId | "rim";
};

export type Play = {
  slug: string;
  size: 2 | 3 | 4 | 5;
  kind: "attack" | "defense";
  title: string;
  lesson: string;
  /** Bước dùng làm hình thu nhỏ. */
  cover: number;
  start: {
    text: string;
    ball: PlayerId;
    positions: Partial<Record<PlayerId, Point>>;
  };
  steps: Step[];
  when: string;
  mistake: string;
};

export const PLAYS: Play[] = [
  {
    slug: "give-and-go",
    size: 2,
    kind: "attack",
    title: "Give and go",
    lesson: "Chuyền xong phải chạy",
    cover: 2,
    start: {
      text: "Số 1 cầm bóng ở ngoài, số 2 đứng bên cánh.",
      ball: "o1",
      positions: { o1: [42, 64], o2: [80, 42], x1: [44, 54], x2: [76, 30] },
    },
    steps: [
      { text: "Số 1 chuyền cho số 2.", ball: "o2" },
      {
        text: "Vừa chuyền xong, số 1 chạy ngay vào rổ. X1 còn đang nhìn theo bóng nên bị bỏ lại.",
        moves: {
          o1: { to: [45, 20], via: [24, 42] },
          x1: { to: [43, 37] },
        },
      },
      { text: "Số 2 chuyền lại khi số 1 đã vượt qua X1.", ball: "o1" },
      { text: "Số 1 bắt bóng và lên rổ.", ball: "rim" },
    ],
    when: "Người kèm bạn lơ là hoặc quay đầu nhìn bóng ngay sau khi bạn chuyền.",
    mistake: "Chuyền xong đứng lại xem. Hãy bước bước đầu tiên ngay khi bóng rời tay.",
  },
  {
    slug: "pick-and-roll",
    size: 2,
    kind: "attack",
    title: "Pick and roll",
    lesson: "Đặt screen rồi lăn vào rổ",
    cover: 3,
    start: {
      text: "Số 1 cầm bóng, số 2 đứng gần đó và chuẩn bị lên giúp.",
      ball: "o1",
      positions: { o1: [50, 66], o2: [74, 44], x1: [50, 56], x2: [68, 36] },
    },
    steps: [
      {
        text: "Số 2 chạy lên đứng yên cạnh X1 để chắn đường. Đây gọi là screen.",
        moves: {
          o2: { to: [60, 54], screen: true },
          x2: { to: [65, 44] },
        },
      },
      {
        text: "Số 1 dẫn bóng sát vai số 2. X1 bị kẹt lại, X2 phải ra chặn số 1.",
        moves: {
          o1: { to: [72, 46], via: [70, 66] },
          x1: { to: [54, 63] },
          x2: { to: [74, 36] },
        },
      },
      {
        text: "Số 2 xoay người và lăn thẳng vào rổ, tay giơ sẵn để nhận bóng.",
        moves: {
          o2: { to: [52, 22], via: [50, 40] },
          x1: { to: [63, 53] },
        },
      },
      { text: "Hai người thủ đều ở phía số 1, nên số 1 chuyền cho số 2.", ball: "o2" },
      { text: "Số 2 kết thúc ngay dưới rổ.", ball: "rim" },
    ],
    when: "Người cầm bóng bị kèm chặt và không tự vượt qua được.",
    mistake: "Người đặt screen còn di chuyển khi va chạm. Phải đứng yên, nếu không là lỗi tấn công.",
  },
  {
    slug: "drive-and-kick",
    size: 2,
    kind: "attack",
    title: "Đột phá rồi chuyền ra",
    lesson: "Hút người kèm, trả bóng cho người trống",
    cover: 1,
    start: {
      text: "Số 1 cầm bóng, số 2 đứng xa ở cánh bên kia để sân được rộng.",
      ball: "o1",
      positions: { o1: [36, 62], o2: [84, 40], x1: [38, 52], x2: [75, 34] },
    },
    steps: [
      {
        text: "Số 1 đột phá vào giữa và vượt qua X1.",
        moves: {
          o1: { to: [54, 32], via: [54, 58] },
          x1: { to: [43, 37] },
        },
      },
      {
        text: "X2 bỏ số 2 để vào chặn. Số 2 di chuyển tới chỗ số 1 dễ nhìn thấy.",
        moves: { x2: { to: [60, 24] }, o2: { to: [86, 32] } },
      },
      { text: "Số 1 dừng lại và chuyền ra cho số 2 đang trống.", ball: "o2" },
      {
        text: "Số 2 ném trước khi X2 kịp chạy về.",
        ball: "rim",
        moves: { x2: { to: [73, 31] } },
      },
    ],
    when: "Bạn vượt được người kèm nhưng có người khác lao vào chặn dưới rổ.",
    mistake: "Cố ném qua hai người. Thấy người thứ hai tới là lúc đồng đội đang trống.",
  },
  {
    slug: "switch-screen",
    size: 2,
    kind: "defense",
    title: "Đổi người khi gặp screen",
    lesson: "Gọi “switch” sớm, không để ai trống",
    cover: 2,
    start: {
      text: "X1 kèm số 1 đang cầm bóng, X2 kèm số 2.",
      ball: "o1",
      positions: { o1: [50, 66], o2: [74, 44], x1: [50, 56], x2: [68, 36] },
    },
    steps: [
      {
        text: "Số 2 lên đặt screen. X2 đi theo và gọi to “switch” trước khi hai bên chạm nhau.",
        moves: {
          o2: { to: [60, 54], screen: true },
          x2: { to: [65, 44] },
        },
      },
      {
        text: "Số 1 dẫn qua screen. X2 bước ra chặn số 1, còn X1 ở lại nhận số 2.",
        moves: {
          o1: { to: [74, 48], via: [70, 66] },
          x2: { to: [70, 39] },
          x1: { to: [52, 47] },
        },
      },
      {
        text: "Số 2 lăn vào rổ. X1 chạy nhanh hơn để đứng giữa số 2 và rổ, nên không ai trống.",
        moves: {
          o2: { to: [56, 28], via: [62, 42] },
          x1: { to: [52, 19] },
        },
      },
    ],
    when: "Hai người thủ có chiều cao và tốc độ gần bằng nhau.",
    mistake: "Không ai nói gì, nên cả hai cùng đuổi theo bóng và người đặt screen trống dưới rổ.",
  },
  {
    slug: "pass-cut-fill",
    size: 3,
    kind: "attack",
    title: "Chuyền, cắt, lấp chỗ",
    lesson: "Giữ khoảng cách giữa ba người",
    cover: 3,
    start: {
      text: "Số 1 ở đỉnh, số 2 và số 3 ở hai cánh. Đứng đủ xa để một người thủ không kèm được hai người.",
      ball: "o1",
      positions: {
        o1: [50, 66],
        o2: [84, 42],
        o3: [16, 42],
        x1: [50, 56],
        x2: [75, 34],
        x3: [25, 34],
      },
    },
    steps: [
      { text: "Số 1 chuyền cho số 2.", ball: "o2" },
      {
        text: "Số 1 cắt vào rổ. Nếu trống thì số 2 chuyền ngay, giống give and go.",
        moves: {
          o1: { to: [46, 20], via: [34, 44] },
          x1: { to: [56, 27] },
        },
      },
      {
        text: "Không trống thì số 1 chạy tiếp ra góc. Số 3 chạy lên lấp chỗ ở đỉnh.",
        moves: {
          o1: { to: [9, 16] },
          x1: { to: [20, 16] },
          o3: { to: [50, 64], via: [24, 62] },
          x3: { to: [49, 54] },
        },
      },
      { text: "Số 2 chuyền cho số 3. Đội hình lại cân bằng và làm lại từ đầu.", ball: "o3" },
    ],
    when: "Cả đội đứng yên và không biết làm gì. Đây là cách di chuyển cơ bản nhất của 3vs3.",
    mistake: "Cắt xong đứng lại dưới rổ, làm chật đường của người khác.",
  },
  {
    slug: "screen-away",
    size: 3,
    kind: "attack",
    title: "Screen cho người không có bóng",
    lesson: "Tạo người trống ở phía xa bóng",
    cover: 3,
    start: {
      text: "Số 1 ở đỉnh cầm bóng, số 2 và số 3 ở hai cánh.",
      ball: "o1",
      positions: {
        o1: [50, 66],
        o2: [84, 42],
        o3: [16, 42],
        x1: [50, 56],
        x2: [75, 34],
        x3: [25, 35],
      },
    },
    steps: [
      { text: "Số 1 chuyền cho số 2.", ball: "o2" },
      {
        text: "Thay vì chạy theo bóng, số 1 sang phía ngược lại đặt screen lên X3.",
        moves: {
          o1: { to: [34, 41], screen: true },
          x1: { to: [39, 30] },
        },
      },
      {
        text: "Số 3 chạy sát vai số 1 để vào giữa. X3 bị kẹt sau screen.",
        moves: {
          o3: { to: [50, 45], via: [26, 60] },
          x3: { to: [27, 47] },
        },
      },
      { text: "Số 2 chuyền cho số 3 đang trống.", ball: "o3" },
      { text: "Số 3 ném, hoặc đột phá tiếp nếu có người lao ra.", ball: "rim" },
    ],
    when: "Đồng đội ném tốt nhưng bị kèm chặt nên không nhận được bóng.",
    mistake: "Người được screen chạy quá sớm hoặc chạy xa vai đồng đội, nên người kèm lách qua được.",
  },
  {
    slug: "drive-kick-corner",
    size: 3,
    kind: "attack",
    title: "Đột phá, chuyền ra góc",
    lesson: "Người ở góc đứng sẵn để ném",
    cover: 1,
    start: {
      text: "Số 1 ở đỉnh, số 2 đứng hẳn ở góc phải, số 3 ở cánh trái.",
      ball: "o1",
      positions: {
        o1: [50, 66],
        o2: [91, 15],
        o3: [16, 42],
        x1: [50, 56],
        x2: [80, 17],
        x3: [25, 35],
      },
    },
    steps: [
      {
        text: "Số 1 đột phá về phía số 2 và vượt qua X1.",
        moves: {
          o1: { to: [62, 33], via: [68, 58] },
          x1: { to: [51, 41] },
        },
      },
      {
        text: "X2 phải vào giúp. Số 2 ở yên trong góc, số 3 chạy lên để có thêm chỗ chuyền an toàn.",
        moves: {
          x2: { to: [65, 21] },
          o3: { to: [28, 60] },
          x3: { to: [33, 50] },
        },
      },
      { text: "Số 1 chuyền ra góc cho số 2.", ball: "o2" },
      {
        text: "Số 2 đã sẵn tư thế nên ném ngay.",
        ball: "rim",
        moves: { x2: { to: [79, 22] } },
      },
    ],
    when: "Đội có người ném được từ góc và đội thủ hay dồn vào giữa.",
    mistake: "Người ở góc chạy vào gần rổ, kéo theo người kèm và làm mất chỗ chuyền.",
  },
  {
    slug: "help-and-recover",
    size: 3,
    kind: "defense",
    title: "Giúp rồi về người của mình",
    lesson: "Chặn đột phá mà không bỏ người ném",
    cover: 1,
    start: {
      text: "X1 kèm bóng. X2 và X3 đứng lùi vào một chút để sẵn sàng giúp.",
      ball: "o1",
      positions: {
        o1: [50, 66],
        o2: [84, 42],
        o3: [16, 42],
        x1: [50, 56],
        x2: [73, 37],
        x3: [27, 37],
      },
    },
    steps: [
      {
        text: "Số 1 vượt qua X1. X2 bước vào chặn đường, buộc số 1 dừng lại.",
        moves: {
          o1: { to: [64, 45], via: [64, 60] },
          x1: { to: [53, 46] },
          x2: { to: [68, 35] },
          x3: { to: [38, 32] },
        },
      },
      {
        text: "Số 1 chuyền ra cho số 2. X1 lấy lại vị trí trước mặt số 1.",
        ball: "o2",
        moves: { x1: { to: [59, 37] } },
      },
      {
        text: "X2 chạy về số 2 ngay, hai bước cuối đi chậm và giơ tay để không bị vượt qua.",
        moves: { x2: { to: [76, 36] } },
      },
    ],
    when: "Đồng đội vừa bị vượt qua và bạn là người đứng gần nhất.",
    mistake: "Giúp xong đứng nhìn. Bóng vừa rời tay người đột phá là phải chạy về ngay.",
  },
  {
    slug: "four-out-cut",
    size: 4,
    kind: "attack",
    title: "Bốn người đứng ngoài, cắt và lấp",
    lesson: "Mở trống khu vực dưới rổ",
    cover: 3,
    start: {
      text: "Cả bốn người đứng ngoài vạch 3 điểm: hai người ở trên, hai người ở cánh. Dưới rổ để trống.",
      ball: "o2",
      positions: {
        o1: [36, 64],
        o2: [66, 64],
        o3: [91, 34],
        o4: [9, 34],
        x1: [38, 54],
        x2: [63, 54],
        x3: [81, 29],
        x4: [19, 29],
      },
    },
    steps: [
      { text: "Số 2 chuyền cho số 3 ở cánh.", ball: "o3" },
      {
        text: "Số 2 cắt vào rổ qua khoảng trống. Trống thì số 3 chuyền ngay.",
        moves: {
          o2: { to: [52, 21], via: [76, 42] },
          x2: { to: [55, 35] },
        },
      },
      {
        text: "Không có bóng, số 2 chạy sang cánh trái. Số 1 và số 4 mỗi người dời lên một chỗ.",
        moves: {
          o2: { to: [9, 34], via: [20, 8] },
          x2: { to: [19, 28] },
          o1: { to: [66, 64] },
          x1: { to: [63, 54] },
          o4: { to: [36, 64], via: [14, 58] },
          x4: { to: [38, 54] },
        },
      },
      { text: "Số 3 chuyền cho số 1. Bốn chỗ lại đủ người, làm lại từ đầu.", ball: "o1" },
    ],
    when: "Đội không có người cao, hoặc dưới rổ lúc nào cũng chật.",
    mistake: "Hai người chạy vào cùng một chỗ. Nhìn chỗ nào trống gần mình nhất thì lấp chỗ đó.",
  },
  {
    slug: "extra-pass",
    size: 4,
    kind: "attack",
    title: "Đột phá và chuyền thêm một lần",
    lesson: "Bỏ cú ném khá để lấy cú ném trống",
    cover: 5,
    start: {
      text: "Số 1 cầm bóng, số 2 ở trên, số 3 trong góc phải, số 4 ở cánh trái.",
      ball: "o1",
      positions: {
        o1: [36, 64],
        o2: [68, 62],
        o3: [91, 18],
        o4: [9, 34],
        x1: [38, 54],
        x2: [64, 52],
        x3: [80, 19],
        x4: [19, 30],
      },
    },
    steps: [
      {
        text: "Số 1 đột phá vào giữa.",
        moves: {
          o1: { to: [50, 36], via: [52, 58] },
          x1: { to: [39, 43] },
        },
      },
      {
        text: "X3 bỏ góc để vào chặn dưới rổ.",
        moves: { x3: { to: [55, 25] } },
      },
      { text: "Số 1 chuyền ra góc cho số 3.", ball: "o3" },
      {
        text: "X2 lao ra góc để cản cú ném, nên bỏ trống số 2.",
        moves: { x2: { to: [80, 21] } },
      },
      { text: "Số 3 không ném vội mà chuyền thêm một lần cho số 2.", ball: "o2" },
      {
        text: "X3 chạy ra không kịp, số 2 ném thoải mái.",
        ball: "rim",
        moves: { x3: { to: [69, 40] } },
      },
    ],
    when: "Bạn vừa nhận bóng và thấy một người thủ đang lao tới.",
    mistake: "Giữ bóng quá lâu. Người thủ chỉ chậm hơn một nhịp, nên phải chuyền ngay.",
  },
  {
    slug: "shell-defense",
    size: 4,
    kind: "defense",
    title: "Shell: xoay theo bóng",
    lesson: "Đứng đúng chỗ khi bóng ở phía xa",
    cover: 2,
    start: {
      text: "X1 ép người cầm bóng. Người ở càng xa bóng thì đứng càng lùi vào giữa.",
      ball: "o1",
      positions: {
        o1: [36, 64],
        o2: [66, 64],
        o3: [91, 34],
        o4: [9, 34],
        x1: [38, 54],
        x2: [59, 50],
        x3: [66, 28],
        x4: [21, 36],
      },
    },
    steps: [
      {
        text: "Bóng sang số 2, cả bốn người cùng dời. X2 ra ép bóng, X1 lùi vào, X4 về giữa.",
        ball: "o2",
        moves: {
          x1: { to: [44, 49] },
          x2: { to: [64, 54] },
          x3: { to: [79, 36] },
          x4: { to: [34, 28] },
        },
      },
      {
        text: "Bóng sang số 3. X3 ép bóng, X4 giờ xa bóng nhất nên đứng gần rổ.",
        ball: "o3",
        moves: {
          x1: { to: [50, 37] },
          x2: { to: [67, 47] },
          x3: { to: [81, 30] },
          x4: { to: [46, 21] },
        },
      },
      {
        text: "Số 3 vượt qua X3. Nhờ đứng đúng chỗ, X4 chỉ cần vài bước là chặn được. X1 lùi xuống che chỗ của X4.",
        moves: {
          o3: { to: [74, 20], via: [90, 18] },
          x3: { to: [82, 29] },
          x4: { to: [63, 17] },
          x1: { to: [47, 27] },
        },
      },
    ],
    when: "Thủ kèm người. Đây là bài tập quen thuộc để cả đội học cách giúp nhau.",
    mistake: "Bám sát người của mình dù bóng ở tận bên kia sân, nên không ai giúp được dưới rổ.",
  },
  {
    slug: "zone-2-2",
    size: 4,
    kind: "defense",
    title: "Thủ khu vực 2-2",
    lesson: "Giữ vùng thay vì chạy theo người",
    cover: 1,
    start: {
      text: "Hai người đứng trên, hai người đứng dưới. Mỗi người lo một góc của hình vuông.",
      ball: "o1",
      positions: {
        o1: [50, 66],
        o2: [89, 42],
        o3: [91, 13],
        o4: [11, 42],
        x1: [39, 50],
        x2: [61, 50],
        x3: [64, 24],
        x4: [36, 24],
      },
    },
    steps: [
      {
        text: "Bóng sang cánh phải. X2 ra chặn, ba người còn lại cùng trượt về phía bóng.",
        ball: "o2",
        moves: {
          x1: { to: [54, 45] },
          x2: { to: [78, 39] },
          x3: { to: [71, 22] },
          x4: { to: [48, 22] },
        },
      },
      {
        text: "Bóng xuống góc. X3 ra chặn, X4 trượt sang giữ dưới rổ, X2 lùi lại.",
        ball: "o3",
        moves: {
          x1: { to: [52, 36] },
          x2: { to: [74, 35] },
          x3: { to: [80, 16] },
          x4: { to: [58, 19] },
        },
      },
      {
        text: "Bóng trở lại cánh. X2 bước ra, mọi người trượt về chỗ vừa rồi.",
        ball: "o2",
        moves: {
          x1: { to: [54, 45] },
          x2: { to: [78, 39] },
          x3: { to: [71, 22] },
          x4: { to: [48, 22] },
        },
      },
      {
        text: "Bóng về đỉnh, cả đội trở lại hình vuông ban đầu.",
        ball: "o1",
        moves: {
          x1: { to: [39, 50] },
          x2: { to: [61, 50] },
          x3: { to: [64, 24] },
          x4: { to: [36, 24] },
        },
      },
    ],
    when: "Đối thủ nhanh hơn nhưng ném xa không tốt, hoặc đội bạn đang mệt.",
    mistake: "Chỉ người gần bóng di chuyển. Cả bốn người phải trượt cùng lúc với đường chuyền.",
  },
  {
    slug: "five-out-cut",
    size: 5,
    kind: "attack",
    title: "Năm người đứng ngoài, cắt và lấp",
    lesson: "Chuyền, cắt, người kế bên lấp chỗ",
    cover: 3,
    start: {
      text: "Cả năm người đứng ngoài vạch 3 điểm: một ở đỉnh, hai ở cánh, hai ở góc. Dưới rổ để trống.",
      ball: "o1",
      positions: {
        o1: [50, 66],
        o2: [86, 46],
        o3: [14, 46],
        o4: [92, 14],
        o5: [8, 14],
        x1: [50, 56],
        x2: [76, 38],
        x3: [24, 38],
        x4: [80, 16],
        x5: [20, 16],
      },
    },
    steps: [
      {
        text: "Số 1 chuyền cho số 2 ở cánh.",
        ball: "o2",
      },
      {
        text: "Số 1 cắt thẳng vào rổ. Trống thì số 2 chuyền ngay.",
        moves: {
          o1: { to: [52, 22], via: [38, 44] },
          x1: { to: [58, 31] },
        },
      },
      {
        text: "Không có bóng, số 1 chạy ra góc trái. Số 5 lên cánh, số 3 lên đỉnh để lấp chỗ.",
        moves: {
          o1: { to: [8, 14], via: [28, 12] },
          x1: { to: [20, 16] },
          o5: { to: [14, 46], via: [4, 32] },
          x5: { to: [24, 38] },
          o3: { to: [50, 66], via: [24, 64] },
          x3: { to: [50, 56] },
        },
      },
      {
        text: "Số 2 chuyền lên đỉnh cho số 3. Năm chỗ lại đủ người, làm lại từ đầu.",
        ball: "o3",
      },
    ],
    when: "Đội mới ghép, chưa có bài nào. Ai cũng chơi được vì chỉ cần nhớ: chuyền, cắt, lấp chỗ.",
    mistake: "Cắt xong đứng lại dưới rổ, hoặc không ai lên lấp nên đỉnh bị bỏ trống.",
  },
  {
    slug: "horns",
    size: 5,
    kind: "attack",
    title: "Horns: screen ở đỉnh",
    lesson: "Một người lăn vào rổ, một người ở lại ngoài",
    cover: 3,
    start: {
      text: "Số 4 và số 5 đứng hai góc trên của hình thang, số 2 và số 3 ở hai góc sân. Nhìn từ trên giống hai cái sừng.",
      ball: "o1",
      positions: {
        o1: [50, 66],
        o2: [92, 14],
        o3: [8, 14],
        o4: [37, 40],
        o5: [63, 40],
        x1: [50, 56],
        x2: [80, 17],
        x3: [20, 17],
        x4: [40, 30],
        x5: [60, 30],
      },
    },
    steps: [
      {
        text: "Số 5 lên đặt screen cho số 1.",
        moves: {
          o5: { to: [60, 54], via: [74, 50], screen: true },
          x5: { to: [66, 43] },
        },
      },
      {
        text: "Số 1 dẫn bóng sát vai số 5. X1 bị kẹt, X5 phải ra chặn.",
        moves: {
          o1: { to: [73, 46], via: [70, 66] },
          x1: { to: [56, 64] },
          x5: { to: [72, 35] },
        },
      },
      {
        text: "Số 5 lăn vào rổ, số 4 bước ra ngoài vạch 3 điểm. X4 chỉ chọn được một người, ở đây X4 lùi xuống chặn số 5.",
        moves: {
          o5: { to: [54, 22], via: [52, 40] },
          o4: { to: [34, 60] },
          x4: { to: [46, 29] },
          x1: { to: [66, 58] },
        },
      },
      {
        text: "Số 4 không còn ai kèm nên số 1 chuyền cho số 4.",
        ball: "o4",
      },
      {
        text: "Số 4 ném trước khi X4 kịp chạy ra. Nếu X4 đã theo số 4 từ đầu thì số 1 chuyền cho số 5.",
        ball: "rim",
        moves: {
          x4: { to: [50, 40] },
        },
      },
    ],
    when: "Đội có một người chạy vào rổ tốt và một người cao ném được từ ngoài.",
    mistake: "Số 4 và số 5 cùng lăn vào rổ, làm chật đường và không còn ai để chuyền ra.",
  },
  {
    slug: "stagger-screen",
    size: 5,
    kind: "attack",
    title: "Hai screen liên tiếp",
    lesson: "Giúp người ném giỏi thoát người kèm",
    cover: 2,
    start: {
      text: "Số 1 cầm bóng. Số 2 là người ném giỏi, đang bị kèm ở góc trái.",
      ball: "o1",
      positions: {
        o1: [64, 64],
        o2: [8, 18],
        o3: [92, 16],
        o4: [42, 36],
        o5: [58, 40],
        x1: [62, 54],
        x2: [19, 17],
        x3: [80, 18],
        x4: [44, 25],
        x5: [60, 29],
      },
    },
    steps: [
      {
        text: "Số 4 và số 5 sang trái, đặt hai screen cách nhau vài bước.",
        moves: {
          o4: { to: [24, 27], screen: true },
          o5: { to: [36, 43], screen: true },
          x4: { to: [35, 21] },
          x5: { to: [38, 32] },
        },
      },
      {
        text: "Số 2 chạy sát vai từng người để lên đỉnh. X2 vướng screen đầu, vừa thoát ra lại gặp screen thứ hai.",
        moves: {
          o2: { to: [42, 62], via: [20, 44] },
          x2: { to: [25, 38], via: [12, 32] },
        },
      },
      {
        text: "Số 1 chuyền ngay khi số 2 vừa chạy qua screen thứ hai.",
        ball: "o2",
      },
      {
        text: "Số 2 ném. Nếu X5 lao ra cản thì số 5 trống, chuyền cho số 5.",
        ball: "rim",
      },
    ],
    when: "Cần một cú ném 3 điểm cho người ném tốt nhất đội.",
    mistake: "Hai screen đứng sát nhau quá, người kèm chỉ cần vòng một lần là qua cả hai.",
  },
  {
    slug: "beat-zone",
    size: 5,
    kind: "attack",
    title: "Phá thủ khu vực 2-3",
    lesson: "Đưa bóng vào giữa vùng thủ",
    cover: 2,
    start: {
      text: "Đối thủ đứng 2-3: hai người trên, ba người dưới. Khoảng trống nằm ở giữa, quanh vạch ném phạt.",
      ball: "o1",
      positions: {
        o1: [50, 66],
        o2: [86, 46],
        o3: [14, 46],
        o4: [92, 14],
        o5: [34, 12],
        x1: [38, 49],
        x2: [62, 49],
        x3: [24, 26],
        x4: [76, 25],
        x5: [50, 23],
      },
    },
    steps: [
      {
        text: "Số 1 chuyền sang cánh, cả vùng thủ trượt theo bóng.",
        ball: "o2",
        moves: {
          x2: { to: [78, 36] },
          x1: { to: [57, 48] },
          x4: { to: [80, 21] },
          x5: { to: [62, 20] },
          x3: { to: [40, 24] },
        },
      },
      {
        text: "Số 5 chạy từ dưới rổ lên vạch ném phạt, đúng chỗ không ai giữ.",
        moves: {
          o5: { to: [52, 37], via: [52, 16] },
        },
      },
      {
        text: "Số 2 chuyền vào cho số 5. Số 5 bắt bóng rồi quay mặt về rổ.",
        ball: "o5",
      },
      {
        text: "X5 phải bước lên chặn, X3 lùi vào giữ rổ. Cả cánh trái chỉ còn số 3.",
        moves: {
          x5: { to: [56, 27] },
          x3: { to: [44, 18] },
          o3: { to: [12, 34] },
        },
      },
      {
        text: "Số 5 chuyền ra cho số 3 đang trống.",
        ball: "o3",
      },
      {
        text: "Số 3 ném trước khi X3 chạy ra tới nơi.",
        ball: "rim",
        moves: {
          x3: { to: [30, 30] },
        },
      },
    ],
    when: "Đối thủ đứng khu vực và đội bạn cứ chuyền vòng ngoài mà không vào được.",
    mistake: "Dẫn bóng vào giữa ba người thủ. Chuyền nhanh hơn dẫn, và vùng thủ sợ nhất đường chuyền vào giữa.",
  },
  {
    slug: "zone-2-3",
    size: 5,
    kind: "defense",
    title: "Thủ khu vực 2-3",
    lesson: "Hai người trên, ba người giữ gần rổ",
    cover: 1,
    start: {
      text: "X1 và X2 giữ phía trên, X3, X5, X4 giữ phía dưới. Mỗi người lo một vùng, không chạy theo người.",
      ball: "o1",
      positions: {
        o1: [50, 66],
        o2: [88, 44],
        o3: [12, 44],
        o4: [92, 13],
        o5: [50, 38],
        x1: [40, 51],
        x2: [60, 51],
        x3: [26, 26],
        x4: [74, 26],
        x5: [50, 24],
      },
    },
    steps: [
      {
        text: "Bóng sang cánh phải. X2 ra chặn, X1 lùi vào che số 5 ở giữa, hàng dưới trượt sang phải.",
        ball: "o2",
        moves: {
          x1: { to: [56, 49] },
          x2: { to: [78, 41] },
          x3: { to: [38, 24] },
          x4: { to: [80, 22] },
          x5: { to: [58, 21] },
        },
      },
      {
        text: "Bóng xuống góc. X4 ra chặn, X5 trượt sang che bên cạnh rổ, X3 vào giữ dưới rổ.",
        ball: "o4",
        moves: {
          x1: { to: [59, 44] },
          x2: { to: [77, 34] },
          x3: { to: [47, 20] },
          x4: { to: [81, 15] },
          x5: { to: [66, 18] },
        },
      },
      {
        text: "Bóng trở lại cánh. X2 bước ra, mọi người trượt về chỗ vừa rồi.",
        ball: "o2",
        moves: {
          x1: { to: [56, 49] },
          x2: { to: [78, 41] },
          x3: { to: [38, 24] },
          x4: { to: [80, 22] },
          x5: { to: [58, 21] },
        },
      },
      {
        text: "Bóng về đỉnh, cả đội trở lại hình 2-3 ban đầu.",
        ball: "o1",
        moves: {
          x1: { to: [40, 51] },
          x2: { to: [60, 51] },
          x3: { to: [26, 26] },
          x4: { to: [74, 26] },
          x5: { to: [50, 24] },
        },
      },
    ],
    when: "Đối thủ hay đột phá nhưng ném xa không tốt, hoặc đội bạn có người cao đứng dưới rổ.",
    mistake: "Bỏ trống khoảng giữa quanh vạch ném phạt. Bóng vào được đó là cả vùng thủ bị vỡ.",
  },
  {
    slug: "pick-and-roll-defense",
    size: 5,
    kind: "defense",
    title: "Thủ pick and roll cả đội",
    lesson: "Người ở xa bóng vào giúp rồi về",
    cover: 3,
    start: {
      text: "Số 1 cầm bóng, số 5 chuẩn bị lên đặt screen. Ba người còn lại đứng ngoài.",
      ball: "o1",
      positions: {
        o1: [50, 66],
        o2: [92, 14],
        o3: [8, 16],
        o4: [14, 46],
        o5: [72, 44],
        x1: [50, 56],
        x2: [80, 17],
        x3: [20, 20],
        x4: [25, 39],
        x5: [66, 35],
      },
    },
    steps: [
      {
        text: "Số 5 lên đặt screen. X5 gọi to “screen” và đứng lùi lại, không lên sát.",
        moves: {
          o5: { to: [60, 54], screen: true },
          x5: { to: [62, 39] },
        },
      },
      {
        text: "Số 1 dẫn qua screen. X1 chạy vòng đuổi theo, X5 lùi dần để chặn đường vào rổ.",
        moves: {
          o1: { to: [73, 48], via: [70, 66] },
          x1: { to: [63, 64], via: [52, 68] },
          x5: { to: [67, 34] },
        },
      },
      {
        text: "Số 5 lăn vào rổ. X4 ở xa bóng nên vào chặn số 5, X3 đứng giữa để trông cả số 3 và số 4.",
        moves: {
          o5: { to: [52, 24], via: [48, 42] },
          x4: { to: [42, 24] },
          x3: { to: [21, 32] },
          x1: { to: [68, 39], via: [58, 50] },
          x5: { to: [62, 27] },
        },
      },
      {
        text: "X1 đã về trước mặt số 1. X5 quay lại nhận số 5, X4 và X3 chạy về người của mình.",
        moves: {
          x5: { to: [57, 15] },
          x4: { to: [25, 40] },
          x3: { to: [19, 20] },
        },
      },
    ],
    when: "Đối thủ gọi pick and roll liên tục và có người lăn vào rổ tốt.",
    mistake: "Chỉ hai người gần bóng thủ, ba người còn lại đứng nhìn nên người lăn vào rổ luôn trống.",
  },
];

export const KIND_LABEL: Record<Play["kind"], string> = {
  attack: "Công",
  defense: "Thủ",
};

export function getPlay(slug: string) {
  return PLAYS.find((p) => p.slug === slug);
}
