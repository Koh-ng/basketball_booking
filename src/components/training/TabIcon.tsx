const PATHS = {
  // Quyển sách mở
  basics: (
    <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13" />
  ),
  // Áo thi đấu
  positions: (
    <path d="M8 3.5v3.5c0 2-1.5 3-3 3v10.5h14V10c-1.5 0-3-1-3-3V3.5M8 3.5c0 5 8 5 8 0M10.5 13.5l1.5-1v5" />
  ),
  // Tạ
  drills: <path d="M8 12h8M5.5 7v10M8 5.5v13M16 5.5v13M18.5 7v10M3 10.5v3M21 10.5v3" />,
  // Bảng chiến thuật
  plays: (
    <path d="M3.5 4.5h17v15h-17zM7 8l3 3M10 8l-3 3M8.5 16c5 0 3-6 8.5-6M14.8 8l2.4 2-2 2.3" />
  ),
};

export type TabId = keyof typeof PATHS;

export function TabIcon({ id }: { id: TabId }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[id]}
    </svg>
  );
}
