import React from "react";
import { ThemeToggle } from "../Theme/ThemeToggle";
import styles from "./Topbar.module.css";

interface TopbarProps {
  currentView: string;
  onMenuClick: () => void;
  onNavigate: (view: string) => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  currentView,
  onMenuClick,
  onNavigate,
}) => {
  const pageTitles: Record<string, string> = {
    dashboard: "Dashboard",
    tithes: "Tithes & Offerings",
    expenses: "Expenses",
    reports: "Reports",
    members: "Members",
    agents: "Agent Links",
  };

  const primaryActions: Record<string, () => void> = {
    tithes: () => onNavigate("tithes"),
    expenses: () => onNavigate("expenses"),
    members: () => onNavigate("members"),
    agents: () => onNavigate("agents"),
    reports: () => window.print(),
  };

  const handlePrimaryAction = () => {
    if (currentView === "dashboard") {
      onNavigate("tithes");
    } else if (primaryActions[currentView]) {
      primaryActions[currentView]();
    }
  };

  return (
    <div className={styles.topbar}>
      <div className={styles.topbarLeft}>
        <button className={styles.menuBtn} onClick={onMenuClick}>
          <i className="ti ti-menu-2"></i>
        </button>
        <div className={styles.pageTitle}>
          {pageTitles[currentView] || "Dashboard"}
        </div>
      </div>
      <div className={styles.topbarActions}>
        <ThemeToggle />
        <button className="btn btn-gold" onClick={handlePrimaryAction}>
          <i className="ti ti-plus"></i>
          <span>
            Add{" "}
            {currentView === "dashboard"
              ? "Record"
              : pageTitles[currentView]?.slice(0, -1) || "Record"}
          </span>
        </button>
      </div>
    </div>
  );
};
