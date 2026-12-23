import { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "../services/api";

const AuthContext = createContext(null);

// Holds the logged-in user + token for the whole app.
// The token is kept in localStorage so a page refresh keeps you logged in.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load, if a token exists, ask the server who it belongs to.
  useEffect(() => {
    const token = localStorage.getItem("homeConnectToken");
    if (!token) {
      setLoading(false);
      return;
    }
    apiRequest("/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => localStorage.removeItem("homeConnectToken"))
      .finally(() => setLoading(false));
  }, []);

  function saveSession(token, loggedInUser) {
    localStorage.setItem("homeConnectToken", token);
    setUser(loggedInUser);
  }

  async function login(email, password) {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    saveSession(data.token, data.user);
    return data.user;
  }

  async function register(name, email, password) {
    const data = await apiRequest("/auth/register", {
      method: "POST",
      body: { name, email, password },
    });
    saveSession(data.token, data.user);
    return data.user;
  }

  function logout() {
    localStorage.removeItem("homeConnectToken");
    setUser(null);
  }

  // Keep favorite ids in sync after toggling a favorite.
  function updateFavorites(favorites) {
    setUser((prev) => (prev ? { ...prev, favorites } : prev));
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, updateFavorites }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
