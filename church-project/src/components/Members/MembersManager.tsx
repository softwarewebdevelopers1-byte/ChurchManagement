import React from "react";
import { useData } from "../../hooks/useData";
import { MemberForm } from "./MemberForm";
import { MemberList } from "./MemberList";
import styles from "./MembersManager.module.css";

export const MembersManager: React.FC = () => {
  const { members, toggleMemberStatus } = useData();

  return (
    <div className={styles.pageGrid}>
      <div className="card">
        <div className="card-header">
          <span className="card-title">Add Member</span>
          <span className="badge badge-gold">Parish</span>
        </div>
        <MemberForm />
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Member Records</span>
          <span className="badge badge-blue">{members.length} members</span>
        </div>
        <MemberList members={members} onToggleStatus={toggleMemberStatus} />
      </div>
    </div>
  );
};
