import type { ChurchName } from "../types";

export const PARISH_CHURCHES: ChurchName[] = [
  "Gatei Church",
  "Ituru church",
  "Wamwangi church",
  "Mbichi church",
];

export const CHURCH_FILTERS = ["All churches", ...PARISH_CHURCHES] as const;
