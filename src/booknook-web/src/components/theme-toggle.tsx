"use client";

import { Flex } from "@chakra-ui/react";
import { usePreferences, type AppTheme } from "@/components/preferences-context";

function SunIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.7" />
      <path d="M12 2V5M12 19V22M2 12H5M19 12H22M4.93 4.93L7.05 7.05M16.95 16.95L19.07 19.07M19.07 4.93L16.95 7.05M7.05 16.95L4.93 19.07" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 15.2A8.5 8.5 0 018.8 4 8.5 8.5 0 1020 15.2Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

export function ThemeToggle() {
  const { theme, setTheme } = usePreferences();

  return (
    <Flex h="36px" p="3px" border="1px solid var(--line)" borderRadius="999px" bg="var(--panel-raised)" align="center" aria-label="Theme">
      {(["light", "dark"] as AppTheme[]).map((option) => (
        <button
          key={option}
          type="button"
          aria-label={`${option} theme`}
          aria-pressed={theme === option}
          onClick={() => setTheme(option)}
          style={{
            width: "30px",
            height: "30px",
            border: 0,
            borderRadius: "999px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: theme === option ? "var(--foreground)" : "transparent",
            color: theme === option ? "var(--background)" : "var(--muted)",
            cursor: "pointer",
          }}
        >
          {option === "light" ? <SunIcon /> : <MoonIcon />}
        </button>
      ))}
    </Flex>
  );
}
