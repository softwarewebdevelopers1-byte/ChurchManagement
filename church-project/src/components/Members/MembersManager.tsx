import React, { useState } from "react";
import { useData } from "../../hooks/useData";
import { MemberForm } from "./MemberForm";
import { MemberList } from "./MemberList";
import type { Member } from "../../types";
import styles from "./MembersManager.module.css";

export const MembersManager: React.FC = () => {
  const { members, toggleMemberStatus } = useData();
  const [editingMember, setEditingMember] = useState<Member | null>(null);

  return (
    <div className={styles.pageGrid}>
      <div className="card">
        <div className="card-header">
          <span className="card-title">
            {editingMember ? `Edit Member: ${editingMember.name}` : "Add Member"}
          </span>
          <span className="badge badge-gold">Parish</span>
        </div>
        <MemberForm editingMember={editingMember} onCancel={() => setEditingMember(null)} />
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Member Records</span>
          <span className="badge badge-blue">{members.length} members</span>
        </div>
        <MemberList
          members={members}
          onToggleStatus={toggleMemberStatus}
          onEdit={(member) => {
            setEditingMember(member);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      </div>
    </div>
  );
};
