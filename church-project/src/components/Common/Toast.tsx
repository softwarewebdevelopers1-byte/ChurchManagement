import React from "react";
import { useToast } from "../../hooks/useToast";
import styles from "./Toast.module.css";

export const Toast: React.FC = () => {
  const { toast } = useToast();

  if (!toast.visible) return null;

  return (
    <div className={`${styles.toast} ${styles[toast.type]}`}>
      <i className={`ti ti-${toast.type === "success" ? "check" : "x"}`}></i>
      <span>{toast.message}</span>
    </div>
  );
};
