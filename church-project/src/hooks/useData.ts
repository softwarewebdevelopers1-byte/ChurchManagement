import { useContext } from "react";
import { DataContext } from "../contexts/dataContextValue";

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within DataProvider");
  }
  return context;
};
