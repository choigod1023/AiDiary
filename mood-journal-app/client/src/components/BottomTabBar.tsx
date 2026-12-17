import { IS_TOSS } from "../config/target";
import { NavLink, useMatch } from "react-router-dom";

const tabs = [
  { to: "/", label: "홈", path: "M3 10 12 3l9 7v10H15v-7H9v7H3Z" },
  { to: "/write", label: "쓰기", path: "m4 16 13-13 4 4-13 13-5 1Z M14 6l4 4" },
  { to: "/list", label: "목록", path: "M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11" },
  { to: "/stats", label: "통계", path: "M5 20v-7m7 7V4m7 16V9" },
];

export default function BottomTabBar() {
  const isDetail = useMatch("/detail/:id");

  return (
    <nav
      aria-label="주요 메뉴"
      className={`animate-in fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-30 mx-auto grid max-w-md grid-cols-4 rounded-card border border-line bg-surface p-1 shadow-soft ${IS_TOSS ? "" : "md:hidden"}`}
    >
      {tabs.map(({ to, label, path }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `pressable flex h-14 flex-col items-center justify-center gap-1 rounded-[20px] text-xs ${
              isActive || (isDetail && to === "/list")
                ? "bg-mood-calm font-semibold text-primary"
                : "font-medium text-sub hover:text-ink"
            }`
          }
        >
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={path} />
          </svg>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
