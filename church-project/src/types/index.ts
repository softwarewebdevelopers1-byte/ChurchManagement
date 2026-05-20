export interface Tithe {
  id: number;
  name: string;
  type: string;
  amount: number;
  date: string;
  method: string;
  service: string;
  notes: string;
}

export interface Expense {
  id: number;
  description: string;
  category: string;
  amount: number;
  date: string;
  approver: string;
  safaricomNumber?: string;
  receipt: string;
  notes: string;
}

export interface Member {
  id: number;
  name: string;
  church: ChurchName;
  phone: string;
  email: string;
  joinDate: string;
  status: "Active" | "Inactive";
  role: string;
  registeredBy?: string;
  registeredAt?: string;
}

export type ChurchName =
  | "Gatei Church"
  | "Ituru church"
  | "Wamwangi church"
  | "Mbichi church";

export interface AgentLink {
  id: number;
  token: string;
  agentName: string;
  expiresAt: string;
  createdAt: string;
  isExpired: boolean;
  url: string;
}

export interface AgentDailyCount {
  agentName: string;
  date: string;
  count: number;
}

export interface CelcomMessage {
  id: number;
  issue: string;
  body: string;
  church: "All churches" | ChurchName;
  status: "Queued" | "Sent" | "Failed";
  recipientCount: number;
  createdAt: string;
}

export interface ToastMessage {
  message: string;
  type: "success" | "error";
}
