import React, { useMemo, useState } from "react";
import { DataProvider } from "../../contexts/DataContext";
import { useData } from "../../hooks/useData";
import { PARISH_CHURCHES } from "../../utils/churches";
import type { ChurchName, Member } from "../../types";
import styles from "./AgentLinksManager.module.css";

type BulkMember = Omit<Member, "id" | "status" | "joinDate">;

const createBlankMember = (): BulkMember => ({
  name: "",
  church: "Gatei Church",
  phone: "",
  email: "",
  role: "Member",
});

const AgentRegistrationContent: React.FC<{ token: string }> = ({ token }) => {
  const { getAgentLinkByToken, bulkRegisterMembers } = useData();
  const [rows, setRows] = useState<BulkMember[]>([createBlankMember()]);
  const [dailyCount, setDailyCount] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const link = getAgentLinkByToken(token);

  const expired = useMemo(() => {
    if (!link) return false;
    return link.isExpired || new Date(link.expiresAt).getTime() < Date.now();
  }, [link]);

  const updateRow = (index: number, field: keyof BulkMember, value: string) => {
    setRows((current) =>
      current.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [field]: value } : row,
      ),
    );
  };

  const addRow = () => setRows((current) => [...current, createBlankMember()]);

  const removeRow = (index: number) => {
    setRows((current) => current.filter((_, rowIndex) => rowIndex !== index));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage("");
    const validRows = rows.filter((row) => row.name.trim() && row.phone.trim());
    if (validRows.length === 0) return;

    try {
      const count = await bulkRegisterMembers(token, validRows);
      setDailyCount(count.count);
      setRows([createBlankMember()]);
      setMessage(`${validRows.length} members registered successfully.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Registration failed.");
    }
  };

  return (
    <main className={styles.agentShell}>
      <section className={styles.agentPanel}>
        <div className={styles.agentHeader}>
          <div>
            <span className="badge badge-gold">Agent registration</span>
            <h1>{link?.agentName || "Registration link"}</h1>
          </div>
          <div className={styles.countBox}>
            <span>Today</span>
            <strong>{dailyCount ?? 0}</strong>
          </div>
        </div>

        {expired || !link ? (
          <div className="empty-panel">
            This registration link is unavailable or expired.
          </div>
        ) : (
          <form className={styles.bulkForm} onSubmit={handleSubmit}>
            {rows.map((row, index) => (
              <div className={styles.bulkRow} key={index}>
                <input
                  required
                  value={row.name}
                  onChange={(event) => updateRow(index, "name", event.target.value)}
                  placeholder="Member name"
                />
                <select
                  value={row.church}
                  onChange={(event) =>
                    updateRow(index, "church", event.target.value as ChurchName)
                  }
                >
                  {PARISH_CHURCHES.map((church) => (
                    <option key={church}>{church}</option>
                  ))}
                </select>
                <input
                  required
                  value={row.phone}
                  onChange={(event) => updateRow(index, "phone", event.target.value)}
                  placeholder="Phone"
                />
                <input
                  value={row.email}
                  onChange={(event) => updateRow(index, "email", event.target.value)}
                  placeholder="Email"
                />
                <button
                  className={styles.iconButton}
                  type="button"
                  title="Remove row"
                  onClick={() => removeRow(index)}
                  disabled={rows.length === 1}
                >
                  <i className="ti ti-minus"></i>
                </button>
              </div>
            ))}
            <div className={styles.bulkActions}>
              <button className={styles.secondaryButton} type="button" onClick={addRow}>
                <i className="ti ti-plus"></i>
                Add row
              </button>
              <button className="btn btn-gold" type="submit">
                <i className="ti ti-users-plus"></i>
                Register members
              </button>
            </div>
            {message && <div className={styles.formMessage}>{message}</div>}
          </form>
        )}
      </section>
    </main>
  );
};

export const AgentRegistrationPage: React.FC<{ token: string }> = ({ token }) => {
  return (
    <DataProvider>
      <AgentRegistrationContent token={token} />
    </DataProvider>
  );
};
