import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import axios from "axios";

const API_BASE_URL = "/api";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateProfile: (data: { name?: string; avatar?: string }) => Promise<void>;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem("sunhost_token");
    if (savedToken) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${savedToken}`;
      axios.get(`${API_BASE_URL}/auth/me`)
        .then((res) => {
          setUser(res.data.data);
          setToken(savedToken);
        })
        .catch(() => {
          localStorage.removeItem("sunhost_token");
          delete axios.defaults.headers.common["Authorization"];
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  async function login(email: string, password: string) {
    const res = await axios.post(`${API_BASE_URL}/auth/login`, { email, password });
    const { user: userData, token: newToken } = res.data.data;
    setUser(userData);
    setToken(newToken);
    localStorage.setItem("sunhost_token", newToken);
    axios.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;
  }

  async function register(name: string, email: string, password: string) {
    const res = await axios.post(`${API_BASE_URL}/auth/register`, { name, email, password });
    const { user: userData, token: newToken } = res.data.data;
    setUser(userData);
    setToken(newToken);
    localStorage.setItem("sunhost_token", newToken);
    axios.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;
  }

  function logout() {
    setUser(null);
    setToken(null);
    localStorage.removeItem("sunhost_token");
    delete axios.defaults.headers.common["Authorization"];
  }

  async function updateProfile(data: { name?: string; avatar?: string }) {
    const res = await axios.put(`${API_BASE_URL}/auth/profile`, data);
    setUser(res.data.data);
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateProfile, isAdmin: user?.role === "admin" }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return ctx;
}
