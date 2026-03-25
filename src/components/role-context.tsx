"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
type Role = "employee" | "management";
const RoleContext = createContext<{ role: Role; setRole: (r: Role) => void; hydrated: boolean } | null>(null);
export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<Role>("management");
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem("user-role") as Role;
    if (saved === "employee" || saved === "management") setRole(saved);
    setHydrated(true);
  }, []);
  const updateRole = (newRole: Role) => {
    setRole(newRole);
    localStorage.setItem("user-role", newRole);
  };
  return <RoleContext.Provider value={{ role, setRole: updateRole, hydrated }}>{children}</RoleContext.Provider>;
}
export const useRole = () => {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used within RoleProvider");
  return ctx;
};
