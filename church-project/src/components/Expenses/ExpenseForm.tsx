import React, { useState } from "react";
import { useData } from "../../hooks/useData";
import type { Expense } from "../../types";
import styles from "./ExpensesManager.module.css";

const today = new Date().toISOString().slice(0, 10);

export const ExpenseForm: React.FC = () => {
  const { addExpense } = useData();
  const [expense, setExpense] = useState<Omit<Expense, "id">>({
    description: "",
    category: "Utilities",
    amount: 0,
    date: today,
    approver: "",
    safaricomNumber: "",
    receipt: "",
    notes: "",
  });

  const update = (field: keyof Omit<Expense, "id">, value: string | number) => {
    setExpense((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!expense.description.trim() || expense.amount <= 0) return;
    await addExpense(expense);
    setExpense({
      description: "",
      category: "Utilities",
      amount: 0,
      date: today,
      approver: "",
      safaricomNumber: "",
      receipt: "",
      notes: "",
    });
  };

  return (
    <form className={styles.formGrid} onSubmit={handleSubmit}>
      <label>
        Description
        <input
          required
          value={expense.description}
          onChange={(event) => update("description", event.target.value)}
          placeholder="Expense record"
        />
      </label>
      <label>
        Category
        <select
          value={expense.category}
          onChange={(event) => update("category", event.target.value)}
        >
          <option>Utilities</option>
          <option>Events</option>
          <option>Salaries</option>
          <option>Maintenance</option>
          <option>Outreach</option>
        </select>
      </label>
      <label>
        Amount
        <input
          required
          min="1"
          type="number"
          value={expense.amount || ""}
          onChange={(event) => update("amount", Number(event.target.value))}
        />
      </label>
      <label>
        Safaricom number
        <input
          inputMode="tel"
          pattern="^(\\+254|0)?[17]\\d{8}$"
          value={expense.safaricomNumber}
          onChange={(event) => update("safaricomNumber", event.target.value)}
          placeholder="0712345678"
        />
      </label>
      <label>
        Date
        <input
          type="date"
          value={expense.date}
          onChange={(event) => update("date", event.target.value)}
        />
      </label>
      <label>
        Approver
        <input
          value={expense.approver}
          onChange={(event) => update("approver", event.target.value)}
          placeholder="Finance manager"
        />
      </label>
      <label>
        Receipt
        <input
          value={expense.receipt}
          onChange={(event) => update("receipt", event.target.value)}
          placeholder="Optional"
        />
      </label>
      <label>
        Notes
        <input
          value={expense.notes}
          onChange={(event) => update("notes", event.target.value)}
          placeholder="Optional"
        />
      </label>
      <button className="btn btn-gold" type="submit">
        <i className="ti ti-receipt"></i>
        Record expense
      </button>
    </form>
  );
};
