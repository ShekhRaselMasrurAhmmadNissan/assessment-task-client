"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "./api";
import type { Role, User } from "./types";
import { clearAuth, getStoredToken, getStoredUser, storeAuth } from "./utils";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string, role: Exclude<Role, "admin">) => Promise<User>;
  loginWithGoogle: (credential: string, role: Exclude<Role, "admin">) => Promise<User>;
  logout: () => void;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const roleHome = (role: Role) =>
  role === "admin" ? "/dashboard/admin" : role === "instructor" ? "/dashboard/instructor" : "/dashboard/student";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const apply = useCallback((token: string, u: User) => {
    storeAuth(token, u);
    setUser(u);
    return u;
  }, []);

  const refresh = useCallback(async () => {
    if (!getStoredToken()) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { user: me } = await api.auth.me();
      setUser(me);
      storeAuth(getStoredToken()!, me);
    } catch {
      clearAuth();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const cached = getStoredUser<User>();
    if (cached) setUser(cached);
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.auth.login({ email, password });
    return apply(res.token, res.user);
  };
  const register = async (name: string, email: string, password: string, role: Exclude<Role, "admin">) => {
    const res = await api.auth.register({ name, email, password, role });
    return apply(res.token, res.user);
  };
  const loginWithGoogle = async (credential: string, role: Exclude<Role, "admin">) => {
    const res = await api.auth.google(credential, role);
    return apply(res.token, res.user);
  };
  const logout = useCallback(() => {
    clearAuth();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginWithGoogle, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
