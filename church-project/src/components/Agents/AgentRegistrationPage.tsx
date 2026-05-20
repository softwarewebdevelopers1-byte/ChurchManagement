import React, { useMemo, useState } from "react";
import { DataProvider } from "../../contexts/DataContext";
import { useData } from "../../hooks/useData";
import { PARISH_CHURCHES } from "../../utils/churches";
import { ThemeToggle } from "../Theme/ThemeToggle";
import type { ChurchName, Member } from "../../types";
import styles from "./AgentRegistrationPage.module.css";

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
  const [statusMsg, setStatusMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);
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
    setStatusMsg(null);
    const validRows = rows.filter((row) => row.name.trim() && row.phone.trim());
    if (validRows.length === 0) return;

    try {
      const count = await bulkRegisterMembers(token, validRows);
      setDailyCount(count.count);
      setRows([createBlankMember()]);
      setStatusMsg({
        text: `${validRows.length} member(s) registered successfully.`,
        type: "success",
      });
    } catch (error) {
      setStatusMsg({
        text: error instanceof Error ? error.message : "Registration failed.",
        type: "error",
      });
    }
  };

  // Format the expiration date into a readable string
  const formattedExpiry = useMemo(() => {
    if (!link) return "";
    return new Date(link.expiresAt).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }, [link]);

  return (
    <main className={styles.agentShell}>
      {/* Top Navbar */}
      <nav className={styles.navbar}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}>
            <i className="ti ti-shield-church"></i>
          </div>
          <span className={styles.brandText}>ChurchVault</span>
        </div>
        <div className={styles.navActions}>
          <ThemeToggle />
        </div>
      </nav>

      {/* Main Panel */}
      <section className={styles.agentPanel}>
        <div className={styles.agentHeader}>
          <div>
            <span className="badge badge-gold">
              <i className="ti ti-link"></i> Agent Registration Portal
            </span>
            <h1>{link?.agentName || "Agent Dashboard"}</h1>
            <div className={styles.agentSubtitle}>
              <i className="ti ti-shield-check"></i> Authorized Church Vault Agent Session
            </div>
          </div>
        </div>

        {expired || !link ? (
          <div className={styles.emptyCard}>
            <div className={styles.lockIcon}>
              <i className="ti ti-lock-off"></i>
            </div>
            <h2>Session Expired or Invalid</h2>
            <p>
              This registration link is no longer active, expired, or was never generated.
              Please reach out to your church administrator to request a new link.
            </p>
          </div>
        ) : (
          <>
            {/* Stats Overview */}
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>
                  <i className="ti ti-user-check"></i>
                </div>
                <div className={styles.statInfo}>
                  <span className={styles.statLabel}>Agent Name</span>
                  <span className={styles.statValue}>{link.agentName}</span>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={`${styles.statIcon} ${styles.green}`}>
                  <i className="ti ti-users"></i>
                </div>
                <div className={styles.statInfo}>
                  <span className={styles.statLabel}>Registered Today</span>
                  <span className={`${styles.statValue} ${styles.highlight}`}>
                    {dailyCount ?? 0}
                  </span>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={`${styles.statIcon} ${styles.blue}`}>
                  <i className="ti ti-clock-hour-4"></i>
                </div>
                <div className={styles.statInfo}>
                  <span className={styles.statLabel}>Link Expiration</span>
                  <span className={styles.statValue}>{formattedExpiry}</span>
                </div>
              </div>
            </div>

            {/* Workspace Title */}
            <div className={styles.workspaceHeader}>
              <span className={styles.workspaceTitle}>
                <i className="ti ti-edit"></i> Member Registration Form
              </span>
              <span className="badge badge-blue">
                {rows.length} {rows.length === 1 ? "row" : "rows"}
              </span>
            </div>

            {/* Form */}
            <form className={styles.bulkForm} onSubmit={handleSubmit}>
              <div className={styles.rowContainer}>
                {rows.map((row, index) => (
                  <div className={styles.bulkRow} key={index}>
                    {/* Name input */}
                    <div className={styles.inputWrapper}>
                      <i className="ti ti-user"></i>
                      <input
                        required
                        className={styles.inputField}
                        value={row.name}
                        onChange={(event) => updateRow(index, "name", event.target.value)}
                        placeholder="Member Name"
                      />
                    </div>

                    {/* Church Select */}
                    <div className={styles.inputWrapper}>
                      <i className="ti ti-building-church"></i>
                      <select
                        className={styles.selectField}
                        value={row.church}
                        onChange={(event) =>
                          updateRow(index, "church", event.target.value as ChurchName)
                        }
                      >
                        {PARISH_CHURCHES.map((church) => (
                          <option key={church} value={church}>
                            {church}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Phone Input */}
                    <div className={styles.inputWrapper}>
                      <i className="ti ti-phone"></i>
                      <input
                        required
                        className={styles.inputField}
                        value={row.phone}
                        onChange={(event) => updateRow(index, "phone", event.target.value)}
                        placeholder="Phone Number (e.g. 0712345678)"
                      />
                    </div>

                    {/* Email Input */}
                    <div className={styles.inputWrapper}>
                      <i className="ti ti-mail"></i>
                      <input
                        className={styles.inputField}
                        value={row.email}
                        onChange={(event) => updateRow(index, "email", event.target.value)}
                        placeholder="Email (Optional)"
                      />
                    </div>

                    {/* Remove Row Button */}
                    <button
                      className={styles.removeBtn}
                      type="button"
                      title="Remove Row"
                      onClick={() => removeRow(index)}
                      disabled={rows.length === 1}
                    >
                      <i className="ti ti-trash"></i>
                    </button>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className={styles.bulkActions}>
                <button className={styles.addBtn} type="button" onClick={addRow}>
                  <i className="ti ti-plus"></i>
                  Add Another Row
                </button>
                <button className={styles.submitBtn} type="submit">
                  <i className="ti ti-users-plus"></i>
                  Register Members
                </button>
              </div>

              {/* Feedback messages */}
              {statusMsg && (
                <div
                  className={`${styles.formMessage} ${
                    statusMsg.type === "success" ? styles.success : styles.error
                  }`}
                >
                  <i className={statusMsg.type === "success" ? "ti ti-circle-check" : "ti ti-alert-circle"}></i>
                  <span>{statusMsg.text}</span>
                </div>
              )}
            </form>
          </>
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
