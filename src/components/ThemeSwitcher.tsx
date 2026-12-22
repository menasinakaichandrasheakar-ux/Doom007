import React from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme, ThemeMode } from "../context/ThemeContext";

const THEME_OPTIONS: { value: ThemeMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="radiogroup"
      aria-label="Theme selection"
      className="inline-flex items-center border-[1.5px] border-[#1a1a1a] dark:border-[#34343f] bg-white dark:bg-[#18181d] p-0.5 shrink-0"
    >
      {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
        const isActive = theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={`${label} theme`}
            title={`Switch to ${label} theme`}
            onClick={() => setTheme(value)}
            className={`inline-flex items-center gap-1 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5e17eb] dark:focus-visible:ring-[#a78bfa] ${
              isActive
                ? "bg-[#1a1a1a] text-white dark:bg-[#f3f2ee] dark:text-[#0f0f12]"
                : "text-[#1a1a1a]/70 hover:text-[#1a1a1a] hover:bg-[#f8f7f4] dark:text-[#f3f2ee]/70 dark:hover:text-[#f3f2ee] dark:hover:bg-[#24242c]"
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden lg:inline">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
