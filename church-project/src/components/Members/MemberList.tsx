import React from "react";
import type { Member } from "../../types";
import styles from "./MembersManager.module.css";

interface MemberListProps {
  members: Member[];
  onToggleStatus: (id: number) => void;
}

export const MemberList: React.FC<MemberListProps> = ({ members, onToggleStatus }) => {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Church</th>
            <th>Phone</th>
            <th>Role</th>
            <th>Status</th>
            <th>Registered by</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {members.map((member) => (
            <tr key={member.id}>
              <td>{member.name}</td>
              <td>{member.church}</td>
              <td>{member.phone}</td>
              <td>{member.role}</td>
              <td>
                <span className={member.status === "Active" ? styles.active : styles.inactive}>
                  {member.status}
                </span>
              </td>
              <td>{member.registeredBy || "Management"}</td>
              <td>
                <button
                  className={styles.iconButton}
                  type="button"
                  title="Toggle member status"
                  onClick={() => onToggleStatus(member.id)}
                >
                  <i className="ti ti-refresh"></i>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
