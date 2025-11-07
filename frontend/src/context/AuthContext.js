import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import {
  logout as apiLogout,
  refreshToken as apiRefreshToken
} from "../services/authService.js";

const AuthContext = createContext(undefined);

const TOKEN_KEY = "smart-usine-token";
const USER_KEY = "smart-usine-user";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem(USER_KEY);
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }, [user]);

  useEffect(() => {
    if (!initializing) {
      return undefined;
    }

    let active = true;

    const bootstrap = async () => {
      console.log("[AuthContext] bootstrap -> start");
      try {
        const data = await apiRefreshToken();
        if (!active) {
          return;
        }

        if (data?.token) {
          console.log("[AuthContext] bootstrap -> token refreshed");
          setToken(data.token);
        } else {
          setToken(null);
        }
      } catch (error) {
        if (!active) {
          return;
        }
        if (error?.status === 401) {
          console.warn("[AuthContext] bootstrap -> refresh unauthorized");
          setToken(null);
          setUser(null);
        } else {
          console.warn("[AuthContext] bootstrap -> refresh failed", error.message);
        }
      } finally {
        if (active) {
          setInitializing(false);
        }
      }
    };

    bootstrap();

    return () => {
      active = false;
    };
  }, [initializing]);

  const login = useCallback((authToken, userData) => {
    console.log("[AuthContext] login -> set session", { hasToken: Boolean(authToken) });
    setToken(authToken ?? null);
    setUser(userData ?? null);
  }, []);

  const logout = useCallback(async () => {
    console.log("[AuthContext] logout -> start");
    try {
      await apiLogout();
      console.log("[AuthContext] logout -> server notified");
    } catch (error) {
      console.warn("[AuthContext] logout -> server error", error.message);
    } finally {
      setToken(null);
      setUser(null);
    }
  }, []);

  const refreshSession = useCallback(async () => {
    console.log("[AuthContext] refreshSession -> start");
    try {
      const data = await apiRefreshToken();
      if (data?.token) {
        setToken(data.token);
        console.log("[AuthContext] refreshSession -> token updated");
        return data.token;
      }
      throw new Error("Token absent dans la reponse.");
    } catch (error) {
      console.warn("[AuthContext] refreshSession -> failed", error.message);
      await logout();
      throw error;
    }
  }, [logout]);

  const value = useMemo(
    () => ({
      token,
      user,
      isLoggedIn: Boolean(token),
      initializing,
      login,
      logout,
      refreshSession
    }),
    [token, user, initializing, login, logout, refreshSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
