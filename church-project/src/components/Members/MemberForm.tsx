import React, { useState } from "react";
import { useData } from "../../hooks/useData";
import { PARISH_CHURCHES } from "../../utils/churches";
import type { ChurchName, Member } from "../../types";
import styles from "./MembersManager.module.css";

const today = new Date().toISOString().slice(0, 10);

export const MemberForm: React.FC = () => {
  const { addMember } = useData();
  const [member, setMember] = useState<Omit<Member, "id">>({
    name: "",
    church: "Gatei Church",
    phone: "",
    email: "",
    joinDate: today,
    status: "Active",
    role: "Member",
  });

  const update = (field: keyof Omit<Member, "id">, value: string) => {
    setMember((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!member.name.trim() || !member.phone.trim()) return;

    await addMember(member);
    setMember({
      name: "",
      church: "Gatei Church",
      phone: "",
      email: "",
      joinDate: today,
      status: "Active",
      role: "Member",
    });
  };

  return (
    <form className={styles.formGrid} onSubmit={handleSubmit}>
      <label>
        Name
        <input
          required
          value={member.name}
          onChange={(event) => update("name", event.target.value)}
          placeholder="Full member name"
        />
      </label>
      <label>
        Parish church
        <select
          value={member.church}
          onChange={(event) => update("church", event.target.value as ChurchName)}
        >
          {PARISH_CHURCHES.map((church) => (
            <option key={church} value={church}>
              {church}
            </option>
          ))}
        </select>
      </label>
      <label>
        Phone
        <input
          required
          value={member.phone}
          onChange={(event) => update("phone", event.target.value)}
          placeholder="+254 7..."
        />
      </label>
      <label>
        Email
        <input
          type="email"
          value={member.email}
          onChange={(event) => update("email", event.target.value)}
          placeholder="Optional"
        />
      </label>
      <label>
        Role
        <input value={member.role} onChange={(event) => update("role", event.target.value)} />
      </label>
      <label>
        Join date
        <input
          type="date"
          value={member.joinDate}
          onChange={(event) => update("joinDate", event.target.value)}
        />
      </label>
      <button className="btn btn-gold" type="submit">
        <i className="ti ti-user-plus"></i>
        Add member
      </button>
    </form>
  );
};
