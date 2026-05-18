import React from "react";
import { useTheme } from "../../hooks/useTheme";
import styles from "./ThemeToggle.module.css";

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button className={styles.themeToggle} onClick={toggleTheme}>
      <i className={`ti ti-${theme === "dark" ? "sun" : "moon"}`}></i>
    </button>
  );
};
