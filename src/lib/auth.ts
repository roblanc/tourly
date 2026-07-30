"use client";

import { useState, useEffect } from "react";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  plan: "Free" | "Pro" | "Enterprise";
  company?: string;
}

const STORAGE_KEY = "tourly-user-session";

export const DEMO_USER: User = {
  id: "usr_demo_123",
  name: "Romica & Alex",
  email: "alex@acmesaas.io",
  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
  plan: "Pro",
  company: "Acme SaaS Technologies",
};

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function loginUser(email: string, name?: string): User {
  const user: User = {
    id: `usr_${Date.now()}`,
    name: name || email.split("@")[0] || "Creator User",
    email: email.trim(),
    plan: "Pro",
    company: "My Product Workspace",
  };
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  }
  return user;
}

export function loginDemoUser(): User {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_USER));
  }
  return DEMO_USER;
}

export function logoutUser(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUser(getCurrentUser());
    setLoading(false);
  }, []);

  const login = (email: string, name?: string) => {
    const u = loginUser(email, name);
    setUser(u);
    return u;
  };

  const loginAsDemo = () => {
    const u = loginDemoUser();
    setUser(u);
    return u;
  };

  const logout = () => {
    logoutUser();
    setUser(null);
  };

  return { user, loading, login, loginAsDemo, logout };
}
