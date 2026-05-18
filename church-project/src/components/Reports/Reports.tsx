import React, { useMemo, useState } from "react";
import { useData } from "../../hooks/useData";
import { CHURCH_FILTERS } from "../../utils/churches";
import type { CelcomMessage } from "../../types";
import styles from "./Reports.module.css";

export const Reports: React.FC = () => {
  const { members, celcomMessages, sendCelcomMessage } = useData();
  const [message, setMessage] = useState<
    Omit<CelcomMessage, "id" | "status" | "recipientCount" | "createdAt">
  >({
    issue: "",
    body: "",
    church: "All churches",
  });

  const recipients = useMemo(() => {
    return members.filter(
      (member) => message.church === "All churches" || member.church === message.church,
    );
  }, [members, message.church]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!message.issue.trim() || !message.body.trim()) return;
    await sendCelcomMessage(message);
    setMessage({ issue: "", body: "", church: "All churches" });
  };

  return (
    <div className={styles.pageGrid}>
      <div className="card">
        <div className="card-header">
          <span className="card-title">Celcom Member Message</span>
          <span className="badge badge-blue">{recipients.length} recipients</span>
        </div>
        <form className={styles.messageForm} onSubmit={handleSubmit}>
          <label>
            Issue
            <input
              required
              value={message.issue}
              onChange={(event) =>
                setMessage((current) => ({ ...current, issue: event.target.value }))
              }
              placeholder="Meeting, contribution, announcement"
            />
          </label>
          <label>
            Church group
            <select
              value={message.church}
              onChange={(event) =>
                setMessage((current) => ({
                  ...current,
                  church: event.target.value as CelcomMessage["church"],
                }))
              }
            >
              {CHURCH_FILTERS.map((church) => (
                <option key={church}>{church}</option>
              ))}
            </select>
          </label>
          <label className={styles.fullWidth}>
            Message
            <textarea
              required
              rows={4}
              value={message.body}
              onChange={(event) =>
                setMessage((current) => ({ ...current, body: event.target.value }))
              }
              placeholder="Message to members"
            />
          </label>
          <button className="btn btn-gold" type="submit">
            <i className="ti ti-send"></i>
            Send with Celcom
          </button>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Celcom Message Records</span>
          <span className="badge badge-gold">{celcomMessages.length} messages</span>
        </div>
        <div className={styles.messageList}>
          {celcomMessages.map((item) => (
            <div className={styles.messageItem} key={item.id}>
              <div>
                <strong>{item.issue}</strong>
                <p>{item.body}</p>
              </div>
              <div className={styles.meta}>
                <span>{item.church}</span>
                <span>{item.recipientCount} recipients</span>
                <span>{item.status}</span>
              </div>
            </div>
          ))}
          {celcomMessages.length === 0 && (
            <div className="empty-panel">No Celcom messages have been recorded yet.</div>
          )}
        </div>
      </div>
    </div>
  );
};
