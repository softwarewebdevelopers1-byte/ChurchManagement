export const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(amount);

export const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const palette = ["#C9A84C", "#4CAF50", "#4A90D9", "#E05C5C", "#8B6F2E"];

export const getColorByIndex = (index: number) => palette[index % palette.length];
