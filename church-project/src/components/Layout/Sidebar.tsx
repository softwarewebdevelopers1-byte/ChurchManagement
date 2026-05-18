import React from "react";
import styles from "./Sidebar.module.css";

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  isOpen,
  onClose,
}) => {
  const navItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: "ti-layout-dashboard",
      section: "Overview",
    },
    {
      id: "tithes",
      label: "Tithes & Offerings",
      icon: "ti-coin",
      section: "Finance",
    },
    {
      id: "expenses",
      label: "Expenses",
      icon: "ti-receipt",
      section: "Finance",
    },
    {
      id: "reports",
      label: "Reports",
      icon: "ti-chart-bar",
      section: "Analysis",
    },
    { id: "members", label: "Members", icon: "ti-users", section: "People" },
    { id: "agents", label: "Agent Links", icon: "ti-link", section: "People" },
  ];

  return (
    <div className={`${styles.sidebar} ${isOpen ? styles.open : ""}`}>
      <div className={styles.logo}>
        <div className={styles.logoIcon}>
          <i className="ti ti-building-church"></i>
        </div>
        <div className={styles.logoTitle}>ChurchVault</div>
        <div className={styles.logoSub}>Finance Manager</div>
      </div>
      <nav className={styles.nav}>
        {["Overview", "Finance", "Analysis", "People"].map((section) => (
          <React.Fragment key={section}>
            <div className={styles.navSection}>{section}</div>
            {navItems
              .filter((item) => item.section === section)
              .map((item) => (
                <div
                  key={item.id}
                  className={`${styles.navItem} ${
                    currentView === item.id ? styles.active : ""
                  }`}
                  onClick={() => {
                    onNavigate(item.id);
                    onClose();
                  }}
                >
                  <i className={`ti ${item.icon}`}></i> {item.label}
                </div>
              ))}
          </React.Fragment>
        ))}
      </nav>
      <div className={styles.sidebarFooter}>
        <div className={styles.churchBadge}>
          <div className={styles.churchAvatar}>GC</div>
          <div>
            <div className={styles.churchName}>Grace Chapel</div>
            <div className={styles.churchRole}>Administrator</div>
          </div>
        </div>
      </div>
    </div>
  );
};
