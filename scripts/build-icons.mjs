// Tạo src/components/Icon.tsx từ bộ icon Lucide (giấy phép ISC).
// Thêm icon: thêm tên vào NAMES rồi chạy
//   npm i --no-save lucide-static && node scripts/build-icons.mjs
import { readFileSync, writeFileSync } from "node:fs";

const dir = process.argv[2] ?? "node_modules/lucide-static/icons";
const NAMES = `shield-user calendar-check history trophy dumbbell menu chevron-left chevron-right
chevron-down clock map-pin calendar-plus wallet check minus plus landmark copy user-round
circle-question-mark scroll-text message-circle calendar-days users inbox settings lock x house ruler
footprints repeat hand construction timer swords shield zap brick-wall compass target
trending-up biceps-flexed castle triangle-alert octagon-alert log-out sliders-horizontal`.split(/\s+/);

const body = (n) =>
  readFileSync(`${dir}/${n}.svg`, "utf8")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^[\s\S]*?<svg[\s\S]*?>|<\/svg>/g, "")
    .replace(/\s*\n\s*/g, "")
    .trim();
const paths = {
  basketball:
    '<circle cx="12" cy="12" r="10" /><path d="M12 2v20M2 12h20M5 5c4 4 4 10 0 14M19 5c-4 4-4 10 0 14" />',
};
for (const n of NAMES) paths[n] = body(n);

writeFileSync(
  "src/components/Icon.tsx",
  `// File này do scripts/build-icons.mjs tạo ra, đừng sửa tay.
// Icon: Lucide (https://lucide.dev), giấy phép ISC. "basketball" tự vẽ.
const PATHS = {
${Object.entries(paths)
  .map(([n, p]) => `  ${JSON.stringify(n)}: (\n    <>${p}</>\n  ),`)
  .join("\n")}
};

export type IconName = keyof typeof PATHS;

export const isIconName = (name: string): name is IconName => name in PATHS;

/** Icon nét mảnh, luôn đi kèm chữ hoặc aria-label ở nút chứa nó. */
export function Icon({
  name,
  size = 20,
  className = "",
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={\`shrink-0 \${className}\`}
    >
      {PATHS[name]}
    </svg>
  );
}
`,
);
