import React, { useEffect, useState } from "react";
import type {
  AgentDailyCount,
  AgentLink,
  CelcomMessage,
  Expense,
  Member,
  Tithe,
} from "../types";
import { DataContext } from "./dataContextValue";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

const initialTithes: Tithe[] = [
  {
    id: 1,
    name: "James Mwangi",
    type: "Tithe",
    amount: 12000,
    date: "2025-05-14",
    method: "M-Pesa",
    service: "Sunday Main Service",
    notes: "",
  },
  {
    id: 2,
    name: "Sarah Achieng",
    type: "Offering",
    amount: 5000,
    date: "2025-05-14",
    method: "Cash",
    service: "Sunday Main Service",
    notes: "",
  },
  {
    id: 3,
    name: "Peter Kamau",
    type: "Tithe",
    amount: 8500,
    date: "2025-05-11",
    method: "M-Pesa",
    service: "Sunday Main Service",
    notes: "",
  },
  {
    id: 4,
    name: "Grace Wanjiku",
    type: "Special Offering",
    amount: 20000,
    date: "2025-05-11",
    method: "Bank Transfer",
    service: "Special Service",
    notes: "Anniversary offering",
  },
  {
    id: 5,
    name: "David Otieno",
    type: "Tithe",
    amount: 6000,
    date: "2025-05-07",
    method: "Cash",
    service: "Wednesday Midweek",
    notes: "",
  },
  {
    id: 6,
    name: "Ruth Njeri",
    type: "Tithe",
    amount: 9500,
    date: "2025-05-07",
    method: "M-Pesa",
    service: "Sunday Main Service",
    notes: "",
  },
  {
    id: 7,
    name: "Moses Kipchoge",
    type: "Donation",
    amount: 15000,
    date: "2025-05-04",
    method: "Bank Transfer",
    service: "Sunday Main Service",
    notes: "Building fund",
  },
];

const initialExpenses: Expense[] = [
  {
    id: 1,
    description: "Electricity Bill",
    category: "Utilities",
    amount: 15000,
    date: "2025-05-10",
    approver: "Pastor John",
    safaricomNumber: "0712345678",
    receipt: "RCP-045",
    notes: "",
  },
  {
    id: 2,
    description: "Choir Uniforms",
    category: "Events",
    amount: 32000,
    date: "2025-05-08",
    approver: "Pastor John",
    safaricomNumber: "0723456789",
    receipt: "RCP-044",
    notes: "20 sets",
  },
  {
    id: 3,
    description: "Groundskeeper Salary",
    category: "Salaries",
    amount: 8000,
    date: "2025-05-01",
    approver: "Elder Paul",
    safaricomNumber: "0734567890",
    receipt: "",
    notes: "May salary",
  },
  {
    id: 4,
    description: "Generator Fuel",
    category: "Maintenance",
    amount: 5000,
    date: "2025-04-28",
    approver: "Deacon Moses",
    safaricomNumber: "0745678901",
    receipt: "RCP-040",
    notes: "",
  },
  {
    id: 5,
    description: "PA System Repair",
    category: "Maintenance",
    amount: 2800,
    date: "2025-04-25",
    approver: "Elder Paul",
    safaricomNumber: "0756789012",
    receipt: "RCP-039",
    notes: "Replaced amplifier",
  },
];

const initialMembers: Member[] = [
  {
    id: 1,
    name: "James Mwangi",
    church: "Gatei Church",
    phone: "+254 712 345 678",
    email: "j.mwangi@gmail.com",
    joinDate: "2019-03-15",
    status: "Active",
    role: "Elder",
  },
  {
    id: 2,
    name: "Sarah Achieng",
    church: "Ituru church",
    phone: "+254 723 456 789",
    email: "s.achieng@gmail.com",
    joinDate: "2020-01-10",
    status: "Active",
    role: "Member",
  },
  {
    id: 3,
    name: "Grace Wanjiku",
    church: "Wamwangi church",
    phone: "+254 734 567 890",
    email: "g.wanjiku@gmail.com",
    joinDate: "2018-07-22",
    status: "Active",
    role: "Deacon",
  },
  {
    id: 4,
    name: "Peter Kamau",
    church: "Mbichi church",
    phone: "+254 745 678 901",
    email: "p.kamau@gmail.com",
    joinDate: "2021-05-03",
    status: "Active",
    role: "Member",
  },
  {
    id: 5,
    name: "David Otieno",
    church: "Gatei Church",
    phone: "+254 756 789 012",
    email: "d.otieno@gmail.com",
    joinDate: "2022-08-19",
    status: "Active",
    role: "Youth",
  },
  {
    id: 6,
    name: "Ruth Njeri",
    church: "Ituru church",
    phone: "+254 767 890 123",
    email: "r.njeri@gmail.com",
    joinDate: "2020-11-08",
    status: "Active",
    role: "Member",
  },
  {
    id: 7,
    name: "Moses Kipchoge",
    church: "Wamwangi church",
    phone: "+254 778 901 234",
    email: "m.kipchoge@gmail.com",
    joinDate: "2017-02-14",
    status: "Inactive",
    role: "Elder",
  },
];

let nextId = 10;

const createId = () => nextId++;

const readStored = <T,>(key: string, fallback: T): T => {
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : fallback;
};

const request = async <T,>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });

  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response.json();
};

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [tithes, setTithes] = useState<Tithe[]>(() => {
    return readStored("tithes", initialTithes);
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    return readStored("expenses", initialExpenses);
  });

  const [members, setMembers] = useState<Member[]>(() => {
    return readStored("members", initialMembers);
  });

  const [agentLinks, setAgentLinks] = useState<AgentLink[]>(() => {
    return readStored("agentLinks", []);
  });

  const [celcomMessages, setCelcomMessages] = useState<CelcomMessage[]>(() => {
    return readStored("celcomMessages", []);
  });

  useEffect(() => {
    const loadServerData = async () => {
      try {
        const data = await request<{
          tithes: Tithe[];
          expenses: Expense[];
          members: Member[];
          agentLinks: AgentLink[];
          celcomMessages: CelcomMessage[];
        }>("/snapshot");

        setTithes(data.tithes);
        setExpenses(data.expenses);
        setMembers(data.members);
        setAgentLinks(data.agentLinks);
        setCelcomMessages(data.celcomMessages);
      } catch {
        // Local fallback keeps the app usable when the local Mongo API is offline.
      }
    };

    loadServerData();
  }, []);

  useEffect(() => {
    localStorage.setItem("tithes", JSON.stringify(tithes));
  }, [tithes]);

  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem("members", JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem("agentLinks", JSON.stringify(agentLinks));
  }, [agentLinks]);

  useEffect(() => {
    localStorage.setItem("celcomMessages", JSON.stringify(celcomMessages));
  }, [celcomMessages]);

  const addTithe = async (tithe: Omit<Tithe, "id">) => {
    try {
      const saved = await request<Tithe>("/tithes", {
        method: "POST",
        body: JSON.stringify(tithe),
      });
      setTithes((prev) => [saved, ...prev]);
    } catch {
      setTithes((prev) => [{ id: createId(), ...tithe }, ...prev]);
    }
  };

  const addExpense = async (expense: Omit<Expense, "id">) => {
    try {
      const saved = await request<Expense>("/expenses", {
        method: "POST",
        body: JSON.stringify(expense),
      });
      setExpenses((prev) => [saved, ...prev]);
    } catch {
      setExpenses((prev) => [{ id: createId(), ...expense }, ...prev]);
    }
  };

  const addMember = async (member: Omit<Member, "id">) => {
    try {
      const saved = await request<Member>("/members", {
        method: "POST",
        body: JSON.stringify(member),
      });
      setMembers((prev) => [saved, ...prev]);
    } catch {
      setMembers((prev) => [{ id: createId(), ...member }, ...prev]);
    }
  };

  const bulkRegisterMembers = async (
    token: string,
    records: Omit<Member, "id" | "status" | "joinDate">[],
  ): Promise<AgentDailyCount> => {
    try {
      const saved = await request<{ members: Member[]; dailyCount: AgentDailyCount }>(
        `/agent-links/${token}/members`,
        {
          method: "POST",
          body: JSON.stringify({ members: records }),
        },
      );
      setMembers((prev) => [...saved.members, ...prev]);
      return saved.dailyCount;
    } catch {
      const link = getAgentLinkByToken(token);
      if (!link || new Date(link.expiresAt).getTime() < Date.now()) {
        throw new Error("This agent registration link has expired.");
      }
      const today = new Date().toISOString().slice(0, 10);
      const newMembers = records.map((member) => ({
        id: createId(),
        ...member,
        status: "Active" as const,
        joinDate: today,
        registeredBy: link.agentName,
        registeredAt: new Date().toISOString(),
      }));
      setMembers((prev) => [...newMembers, ...prev]);
      const count =
        members.filter(
          (member) =>
            member.registeredBy === link.agentName &&
            member.registeredAt?.slice(0, 10) === today,
        ).length + newMembers.length;
      return { agentName: link.agentName, date: today, count };
    }
  };

  const createAgentLink = async (
    agentName: string,
    expiresAt: string,
  ): Promise<AgentLink> => {
    try {
      const saved = await request<AgentLink>("/agent-links", {
        method: "POST",
        body: JSON.stringify({ agentName, expiresAt }),
      });
      setAgentLinks((prev) => [saved, ...prev]);
      return saved;
    } catch {
      const token = crypto.randomUUID();
      const saved: AgentLink = {
        id: createId(),
        token,
        agentName,
        expiresAt,
        createdAt: new Date().toISOString(),
        isExpired: false,
        url: `${window.location.origin}/agent/${token}`,
      };
      setAgentLinks((prev) => [saved, ...prev]);
      return saved;
    }
  };

  const sendCelcomMessage = async (
    message: Omit<CelcomMessage, "id" | "status" | "recipientCount" | "createdAt">,
  ) => {
    try {
      const saved = await request<CelcomMessage>("/celcom/messages", {
        method: "POST",
        body: JSON.stringify(message),
      });
      setCelcomMessages((prev) => [saved, ...prev]);
    } catch {
      const recipientCount = members.filter(
        (member) => message.church === "All churches" || member.church === message.church,
      ).length;
      setCelcomMessages((prev) => [
        {
          id: createId(),
          ...message,
          status: "Queued",
          recipientCount,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
  };

  const getAgentLinkByToken = (token: string) => {
    return agentLinks.find((link) => link.token === token);
  };

  const deleteTithe = async (id: number) => {
    try {
      await request(`/tithes/${id}`, { method: "DELETE" });
    } catch {
      // Local deletion still applies when the server is offline.
    }
    setTithes((prev) => prev.filter((t) => t.id !== id));
  };

  const deleteExpense = async (id: number) => {
    try {
      await request(`/expenses/${id}`, { method: "DELETE" });
    } catch {
      // Local deletion still applies when the server is offline.
    }
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const toggleMemberStatus = (id: number) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === id
          ? { ...m, status: m.status === "Active" ? "Inactive" : "Active" }
          : m,
      ),
    );
  };

  const updateMember = async (id: number, memberDetails: Partial<Member>) => {
    try {
      const updated = await request<Member>(`/members/${id}`, {
        method: "PUT",
        body: JSON.stringify(memberDetails),
      });
      setMembers((prev) =>
        prev.map((m) => (m.id === id ? updated : m))
      );
    } catch {
      setMembers((prev) =>
        prev.map((m) => (m.id === id ? { ...m, ...memberDetails } : m))
      );
    }
  };

  return (
    <DataContext.Provider
      value={{
        tithes,
        expenses,
        members,
        agentLinks,
        celcomMessages,
        addTithe,
        addExpense,
        addMember,
        bulkRegisterMembers,
        createAgentLink,
        sendCelcomMessage,
        getAgentLinkByToken,
        deleteTithe,
        deleteExpense,
        toggleMemberStatus,
        updateMember,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};
