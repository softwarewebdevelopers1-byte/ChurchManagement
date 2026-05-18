import React from "react";
import { formatCurrency } from "../../utils/formatters";
import styles from "./StatsGrid.module.css";

interface StatsGridProps {
  totalTithes: number;
  totalOfferings: number;
  totalExpenses: number;
  netBalance: number;
}

export const StatsGrid: React.FC<StatsGridProps> = ({
  totalTithes,
  totalOfferings,
  totalExpenses,
  netBalance,
}) => {
  const stats = [
    {
      label: "Total Tithes (May)",
      value: totalTithes,
      change: "Up 12% vs last month",
      type: "gold",
    },
    {
      label: "Offerings",
      value: totalOfferings,
      change: "Up 5% vs last month",
      type: "green",
    },
    {
      label: "Total Expenses",
      value: totalExpenses,
      change: "Up 8% vs last month",
      type: "red",
    },
    {
      label: "Net Balance",
      value: netBalance,
      change: "Healthy surplus",
      type: "blue",
    },
  ];

  return (
    <div className={styles.statsGrid}>
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`${styles.statCard} ${
            styles[
              `stat${stat.type.charAt(0).toUpperCase()}${stat.type.slice(1)}`
            ]
          }`}
        >
          <div className={styles.statLabel}>{stat.label}</div>
          <div className={styles.statValue}>{formatCurrency(stat.value)}</div>
          <div
            className={`${styles.statChange} ${
              stat.change.startsWith("Up")
                ? styles.up
                : stat.change.startsWith("Down")
                  ? styles.down
                  : styles.neutral
            }`}
          >
            {stat.change}
          </div>
        </div>
      ))}
    </div>
  );
};
