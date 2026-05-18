import React from "react";
import type { Tithe } from "../../types";
import {
  formatCurrency,
  getColorByIndex,
  getInitials,
} from "../../utils/formatters";
import styles from "./RecentTransactions.module.css";

interface RecentTransactionsProps {
  tithes: Tithe[];
}

export const RecentTransactions: React.FC<RecentTransactionsProps> = ({
  tithes,
}) => {
  if (!tithes.length) {
    return (
      <div className="card">
        <div className="card-header">
          <span className="card-title">Recent Transactions</span>
          <span className="badge badge-green">Live</span>
        </div>
        <div className={styles.emptyState}>No transactions found</div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">Recent Transactions</span>
        <span className="badge badge-green">Live</span>
      </div>
      <div id="recent-list">
        {tithes.map((tithe, index) => (
          <div key={tithe.id} className={styles.recordRow}>
            <div className={styles.recordInfo}>
              <div
                className={styles.initials}
                style={{
                  background: `${getColorByIndex(index)}22`,
                  color: getColorByIndex(index),
                }}
              >
                {getInitials(tithe.name)}
              </div>
              <div>
                <div className={styles.recordName}>{tithe.name}</div>
                <div className={styles.recordSub}>
                  {tithe.type} - {tithe.method} - {tithe.date}
                </div>
              </div>
            </div>
            <div className={`${styles.recordAmount} ${styles.amountPos}`}>
              +{formatCurrency(tithe.amount)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
