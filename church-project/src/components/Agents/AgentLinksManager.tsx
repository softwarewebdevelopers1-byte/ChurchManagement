import React, { useState } from "react";
import { useData } from "../../hooks/useData";
import styles from "./AgentLinksManager.module.css";

const defaultExpiry = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 16);
};

export const AgentLinksManager: React.FC = () => {
  const { agentLinks, createAgentLink } = useData();
  const [agentName, setAgentName] = useState("");
  const [expiresAt, setExpiresAt] = useState(defaultExpiry);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!agentName.trim() || !expiresAt) return;
    await createAgentLink(agentName.trim(), new Date(expiresAt).toISOString());
    setAgentName("");
    setExpiresAt(defaultExpiry());
  };

  return (
    <div className={styles.pageGrid}>
      <div className="card">
        <div className="card-header">
          <span className="card-title">Generate Agent Registration URL</span>
          <span className="badge badge-gold">Finance manager</span>
        </div>
        <form className={styles.formGrid} onSubmit={handleSubmit}>
          <label>
            Agent name
            <input
              required
              value={agentName}
              onChange={(event) => setAgentName(event.target.value)}
              placeholder="Agent full name"
            />
          </label>
          <label>
            Link expires
            <input
              required
              type="datetime-local"
              value={expiresAt}
              onChange={(event) => setExpiresAt(event.target.value)}
            />
          </label>
          <button className="btn btn-gold" type="submit">
            <i className="ti ti-link-plus"></i>
            Generate URL
          </button>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Agent URLs</span>
          <span className="badge badge-blue">{agentLinks.length} links</span>
        </div>
        <div className={styles.linkList}>
          {agentLinks.map((link) => {
            const expired = link.isExpired || new Date(link.expiresAt).getTime() < Date.now();
            return (
              <div className={styles.linkItem} key={link.token}>
                <div>
                  <strong>{link.agentName}</strong>
                  <input readOnly value={link.url} onFocus={(event) => event.target.select()} />
                </div>
                <span className={expired ? styles.expired : styles.active}>
                  {expired ? "Expired" : `Expires ${new Date(link.expiresAt).toLocaleString()}`}
                </span>
              </div>
            );
          })}
          {agentLinks.length === 0 && (
            <div className="empty-panel">No agent registration links have been generated.</div>
          )}
        </div>
      </div>
    </div>
  );
};
