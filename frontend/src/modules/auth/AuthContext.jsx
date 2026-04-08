import { createContext, useContext, useEffect, useState } from "react";
import { apiFetch } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("mebel_token");
    if (!token) {
      setLoading(false);
      return;
    }

    apiFetch("/auth/me")
      .then((result) => setUser(result.data))
      .catch(() => {
        localStorage.removeItem("mebel_token");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (payload) => {
    const result = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    localStorage.setItem("mebel_token", result.data.token);
    setUser(result.data.user);
    return result;
  };

  const register = async (payload) => {
    const result = await apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    localStorage.setItem("mebel_token", result.data.token);
    setUser(result.data.user);
    return result;
  };

  const logout = () => {
    localStorage.removeItem("mebel_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

