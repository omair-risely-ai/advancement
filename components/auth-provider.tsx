"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Advisor, mockAdvisors, getAdvisorById } from "@/lib/mock-data/advisors";

interface AuthContextValue {
  currentAdvisor: Advisor | null;
  advisorId: string | null;
  setAdvisorId: (id: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = "risely_advisor_id";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [advisorId, setAdvisorIdState] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && getAdvisorById(stored)) {
      setAdvisorIdState(stored);
    }
    setIsHydrated(true);
  }, []);

  const setAdvisorId = (id: string) => {
    localStorage.setItem(STORAGE_KEY, id);
    setAdvisorIdState(id);
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setAdvisorIdState(null);
  };

  const currentAdvisor = advisorId ? getAdvisorById(advisorId) || null : null;

  // Prevent hydration mismatch - show nothing until client-side hydration is complete
  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-[#1e1e1e]" />
    );
  }

  return (
    <AuthContext.Provider
      value={{
        currentAdvisor,
        advisorId,
        setAdvisorId,
        logout,
        isAuthenticated: !!advisorId && !!currentAdvisor,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

// Re-export for convenience
export { mockAdvisors };
export type { Advisor };
