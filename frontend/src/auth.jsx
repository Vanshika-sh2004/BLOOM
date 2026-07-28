import { createContext, useContext, useEffect, useState } from "react";
import { api, getToken, setToken } from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (getToken()) {
        try {
          setUser(await api("/me"));
        } catch {
          setToken(null);
        }
      }
      setLoading(false);
    }
    load();
  }, []);

  async function login(username, password) {
    const data = await api("/login", {
      method: "POST",
      body: { username, password },
    });
    setToken(data.token);
    setUser(data.user);
  }

  async function register(username, password, role) {
    const data = await api("/register", {
      method: "POST",
      body: { username, password, role },
    });
    setToken(data.token);
    setUser(data.user);
  }

  function logout() {
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
