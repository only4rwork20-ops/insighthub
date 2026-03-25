"use client";
import React, { createContext, useContext, useState, useEffect } from "react";

type BadgeContextType = {
  seenBoardCount: number;
  updateSeenBoardCount: (newCount: number) => void;
};

const BadgeContext = createContext<BadgeContextType | undefined>(undefined);

export function BadgeProvider({ children }: { children: React.ReactNode }) {
  const [seenBoardCount, setSeenBoardCount] = useState(0);

  useEffect(() => {
    const stored = parseInt(localStorage.getItem("seenBoardTickets") || "0", 10);
    setSeenBoardCount(stored);
  }, []);

  const updateSeenBoardCount = (newCount: number) => {
    setSeenBoardCount((prev) => {
      const updated = Math.max(prev, newCount);
      localStorage.setItem("seenBoardTickets", updated.toString());
      return updated;
    });
  };

  return (
    <BadgeContext.Provider value={{ seenBoardCount, updateSeenBoardCount }}>
      {children}
    </BadgeContext.Provider>
  );
}

export function useBadge() {
  const context = useContext(BadgeContext);
  if (!context) throw new Error("useBadge must be used within BadgeProvider");
  return context;
}
