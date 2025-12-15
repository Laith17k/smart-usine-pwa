import React, { createContext, useContext, useEffect, useState } from "react";
import { apiLogin, apiLogout, apiRefreshToken } from "../services/authService";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // --- Récupère le token dès le démarrage ---
  useEffect(() => {
    const bootstrap = async () => {
      console.log("[AuthContext] bootstrap -> start");
      try {
        const data = await apiRefreshToken();
        setUser(data.user);
        setToken(data.token);
        console.log("[AuthContext] bootstrap -> success", data);
      } catch (error) {
        console.warn("[AuthContext] bootstrap -> failed", error.message);
      } finally {
        setLoading(false);
      }
    };
    bootstrap();
  }, []);

  // --- Login ---
  const login = async (email, password) => {
    try {
      const data = await apiLogin({ email, password });
      setUser(data.user);
      setToken(data.token);
      return true;
    } catch (err) {
      console.error("[AuthContext] login failed:", err.message);
      return false;
    }
  };

  // --- Logout ---
  const logout = async () => {
    try {
      await apiLogout();
    } catch (err) {
      console.warn("[AuthContext] logout error:", err.message);
    } finally {
      setUser(null);
      setToken(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
