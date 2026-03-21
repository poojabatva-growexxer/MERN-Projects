import { createContext, useContext, useState, useEffect } from "react";
import { login as apiLogin, logout as apiLogout, register as apiRegister } from "../api/tasks";
import api from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount: check if we have a stored token and fetch current user
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) { setLoading(false); return; }
    // If token exists, trust it (backend will 401 on first failed request and auto-refresh)
    // We store minimal user info in localStorage to avoid an extra network call
    const stored = localStorage.getItem("user");
    if (stored) setUser(JSON.parse(stored));
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    const res = await apiLogin(credentials);
    const u = res.data.data.user;
    setUser(u);
    localStorage.setItem("user", JSON.stringify(u));
    return res;
  };

  const register = async (data) => {
    const res = await apiRegister(data);
    return res;
  };

  const logout = async () => {
    await apiLogout();
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("accessToken");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
