import React from "react";
import type { Expense } from "../../types";
import { formatCurrency } from "../../utils/formatters";
import styles from "./ExpensesManager.module.css";

interface ExpenseListProps {
  expenses: Expense[];
  onDelete: (id: number) => void;
}

export const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, onDelete }) => {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Description</th>
            <th>Category</th>
            <th>Amount</th>
            <th>Safaricom</th>
            <th>Date</th>
            <th>Approver</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => (
            <tr key={expense.id}>
              <td>{expense.description}</td>
              <td>{expense.category}</td>
              <td>{formatCurrency(expense.amount)}</td>
              <td>{expense.safaricomNumber || "Not recorded"}</td>
              <td>{expense.date}</td>
              <td>{expense.approver || "Pending"}</td>
              <td>
                <button
                  className={styles.iconButton}
                  type="button"
                  title="Delete expense"
                  onClick={() => onDelete(expense.id)}
                >
                  <i className="ti ti-trash"></i>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
