import { createContext, useContext, useState, useCallback, useEffect } from "react";
import api from "../api/axiosClient";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  // ─── Hydrate from server on mount (refresh token in cookie)
  useEffect(() => {
    const init = async () => {
      try {
        const { data } = await api.post("/auth/refresh");
        window.__accessToken = data.accessToken;
        const me = await api.get("/auth/me");
        setUser(me.data.user);
      } catch {
        // No valid session — that's fine
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    window.__accessToken = data.accessToken;
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (fields) => {
    const { data } = await api.post("/auth/register", fields);
    window.__accessToken = data.accessToken;
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try { await api.post("/auth/logout"); } catch { /* ignore */ }
    window.__accessToken = null;
    setUser(null);
  }, []);

  const updateUser = useCallback((patch) => {
    setUser((prev) => ({ ...prev, ...patch }));
  }, []);

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated: !!user,
    isAdmin:  user?.role === "admin",
    isClient: user?.role === "client",
    isHR:     user?.role === "hr",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};
