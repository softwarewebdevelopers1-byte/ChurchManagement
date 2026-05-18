import React from "react";
import { useData } from "../../hooks/useData";
import { ExpenseForm } from "./ExpenseForm";
import { ExpenseList } from "./ExpenseList";
import styles from "./ExpensesManager.module.css";

export const ExpensesManager: React.FC = () => {
  const { expenses, deleteExpense } = useData();

  return (
    <div className={styles.pageGrid}>
      <div className="card">
        <div className="card-header">
          <span className="card-title">Expense Record</span>
          <span className="badge badge-gold">Ready</span>
        </div>
        <ExpenseForm />
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Recorded Expenses</span>
          <span className="badge badge-blue">{expenses.length} records</span>
        </div>
        <ExpenseList expenses={expenses} onDelete={deleteExpense} />
      </div>
    </div>
  );
};
