import React from "react";
import { useData } from "../../hooks/useData";
import { StatsGrid } from "./StatsGrid";
import { RecentTransactions } from "./RecentTransactions";
import styles from "./Dashboard.module.css";

export const Dashboard: React.FC = () => {
  const { tithes, expenses } = useData();

  const totalTithes = tithes.reduce((sum, t) => sum + t.amount, 0);
  const totalOfferings = tithes
    .filter((t) => t.type === "Offering")
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netBalance = totalTithes + totalOfferings - totalExpenses;

  const trendValues = [142000, 158000, 167000, 171000, totalTithes + totalOfferings];
  const maxTrend = Math.max(...trendValues);
  const trendPoints = trendValues
    .map((value, index) => {
      const x = 20 + index * 65;
      const y = 145 - (value / maxTrend) * 105;
      return `${x},${y}`;
    })
    .join(" ");

  const titheTotal = tithes
    .filter((t) => t.type === "Tithe")
    .reduce((sum, t) => sum + t.amount, 0);
  const offeringTotal = tithes
    .filter((t) => t.type === "Offering")
    .reduce((sum, t) => sum + t.amount, 0);
  const donationTotal = tithes
    .filter((t) => t.type === "Donation")
    .reduce((sum, t) => sum + t.amount, 0);
  const incomeTotal = Math.max(titheTotal + offeringTotal + donationTotal, 1);

  return (
    <div>
      <StatsGrid
        totalTithes={totalTithes}
        totalOfferings={totalOfferings}
        totalExpenses={totalExpenses}
        netBalance={netBalance}
      />
      <div className={styles.grid2}>
        <div className="card">
          <div className="card-header">
            <span className="card-title">Monthly Collection Trend</span>
            <span className="badge badge-gold">2025</span>
          </div>
          <div className={styles.chartFrame}>
            <svg viewBox="0 0 300 160" className={styles.lineChart}>
              <polyline className={styles.chartGrid} points="20,40 280,40" />
              <polyline className={styles.chartGrid} points="20,90 280,90" />
              <polyline className={styles.chartGrid} points="20,140 280,140" />
              <polyline className={styles.trendFill} points={`20,145 ${trendPoints} 280,145`} />
              <polyline className={styles.trendLine} points={trendPoints} />
              {trendPoints.split(" ").map((point) => {
                const [cx, cy] = point.split(",");
                return <circle key={point} cx={cx} cy={cy} r="4" />;
              })}
            </svg>
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <span className="card-title">Income Breakdown</span>
            <span className="badge badge-blue">May 2025</span>
          </div>
          <div className={styles.breakdown}>
            <div
              className={styles.donut}
              style={{
                background: `conic-gradient(
                  var(--gold) 0 ${(titheTotal / incomeTotal) * 100}%,
                  var(--blue) ${(titheTotal / incomeTotal) * 100}% ${
                    ((titheTotal + offeringTotal) / incomeTotal) * 100
                  }%,
                  var(--green) ${
                    ((titheTotal + offeringTotal) / incomeTotal) * 100
                  }% 100%
                )`,
              }}
            >
              <div className={styles.donutHole}>KES</div>
            </div>
            <div className={styles.legend}>
              <span><i className={styles.goldDot}></i>Tithes</span>
              <span><i className={styles.blueDot}></i>Offerings</span>
              <span><i className={styles.greenDot}></i>Donations</span>
            </div>
          </div>
        </div>
      </div>
      <RecentTransactions tithes={tithes.slice(0, 6)} />
    </div>
  );
};
