import { createContext } from "react";
import type {
  AgentDailyCount,
  AgentLink,
  CelcomMessage,
  Expense,
  Member,
  Tithe,
} from "../types";

export interface DataContextType {
  tithes: Tithe[];
  expenses: Expense[];
  members: Member[];
  agentLinks: AgentLink[];
  celcomMessages: CelcomMessage[];
  addTithe: (tithe: Omit<Tithe, "id">) => Promise<void>;
  addExpense: (expense: Omit<Expense, "id">) => Promise<void>;
  addMember: (member: Omit<Member, "id">) => Promise<void>;
  bulkRegisterMembers: (
    token: string,
    members: Omit<Member, "id" | "status" | "joinDate">[],
  ) => Promise<AgentDailyCount>;
  createAgentLink: (agentName: string, expiresAt: string) => Promise<AgentLink>;
  sendCelcomMessage: (
    message: Omit<CelcomMessage, "id" | "status" | "recipientCount" | "createdAt">,
  ) => Promise<void>;
  getAgentLinkByToken: (token: string) => AgentLink | undefined;
  deleteTithe: (id: number) => Promise<void>;
  deleteExpense: (id: number) => Promise<void>;
  toggleMemberStatus: (id: number) => void;
  updateMember: (id: number, member: Partial<Member>) => Promise<void>;
}

export const DataContext = createContext<DataContextType | undefined>(
  undefined,
);
