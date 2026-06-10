import { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "../api/authApi";
import { setToken as persistToken, setUnauthorizedHandler } from "../api/client";

const AuthContext = createContext(null);
const USER_KEY = "tcrm_user";
const TOKEN_KEY = "tcrm_token";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [token, setTokenState] = useState(() => localStorage.getItem(TOKEN_KEY));

  useEffect(() => {
    persistToken(token);
  }, [token]);

  // Протухший токен (401 на защищённом запросе) → чистим сессию и уводим на /login.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      persistToken(null);
      localStorage.removeItem(USER_KEY);
      setTokenState(null);
      setUser(null);
      if (!window.location.pathname.startsWith("/login")) {
        window.location.assign("/login");
      }
    });
  }, []);

  async function login(loginValue, password) {
    const data = await authApi.login(loginValue, password);
    persistToken(data.access_token);
    setTokenState(data.access_token);
    setUser(data.user);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    return data.user;
  }

  function logout() {
    persistToken(null);
    localStorage.removeItem(USER_KEY);
    setTokenState(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth должен использоваться внутри AuthProvider");
  return ctx;
}
