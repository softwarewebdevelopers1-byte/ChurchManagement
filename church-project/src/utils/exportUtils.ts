import { getTodayDate } from "./formatters";

export const exportToCSV = <T>(
  data: T[],
  fields: (keyof T)[],
  filename: string,
) => {
  const header = fields.join(",");
  const rows = data.map((row) =>
    fields.map((field) => `"${row[field] || ""}"`).join(","),
  );
  const csv = [header, ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}_${getTodayDate()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};
