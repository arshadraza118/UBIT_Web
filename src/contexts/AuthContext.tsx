
import React, { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useRole } from "./RoleContext";
import api from "@/lib/api";

type AuthContextType = {
  isAuthenticated: boolean;
  userEmail: string | null;
  userName: string | null;
  userAvatar: string | null;
  userId: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => boolean;
  refreshUserData: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [userAvatar, setUserAvatar] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const { setRole } = useRole();
  const navigate = useNavigate();
  
  // Check for existing authentication on initial load
  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedEmail = localStorage.getItem("userEmail");
    const storedRole = localStorage.getItem("userRole");
    const storedName = localStorage.getItem("userName");
    const storedAvatar = localStorage.getItem("userAvatar");
    const storedId = localStorage.getItem("userId");
    
    if (token && storedEmail && storedRole) {
      setIsAuthenticated(true);
      setUserEmail(storedEmail);
      setUserName(storedName);
      setUserAvatar(storedAvatar);
      setUserId(storedId);
      setRole(storedRole as "student" | "teacher" | "admin");
    }
  }, [setRole]);

  const refreshUserData = async () => {
    try {
      const res = await api.get('/auth/user');
      const { name, avatar } = res.data;
      setUserName(name);
      setUserAvatar(avatar);
      localStorage.setItem("userName", name);
      localStorage.setItem("userAvatar", avatar || "");
    } catch (e) {}
  };
  
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      console.log("Attempting login for:", email);
      const response = await api.post("/auth/login", { email, password });
      console.log("Login response data:", response.data);
      const { token, role, name, email: userEmail, _id, avatar } = response.data;
      
      localStorage.setItem("token", token);
      localStorage.setItem("userEmail", userEmail);
      localStorage.setItem("userRole", role);
      localStorage.setItem("userName", name);
      localStorage.setItem("userAvatar", avatar || "");
      localStorage.setItem("userId", _id);
      localStorage.setItem("isAuthenticated", "true");
      
      setIsAuthenticated(true);
      setUserEmail(userEmail);
      setUserName(name);
      setUserAvatar(avatar);
      setUserId(_id);
      setRole(role as "student" | "teacher" | "admin");
      return true;
    } catch (error) {
      console.error("Login failed:", error);
      return false;
    }
  };
  
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userName");
    localStorage.removeItem("userAvatar");
    localStorage.removeItem("userId");
    
    setIsAuthenticated(false);
    setUserEmail(null);
    setUserName(null);
    setUserAvatar(null);
    setUserId(null);
    setRole("student");
    navigate("/");
  };
  
  const checkAuth = (): boolean => {
    return isAuthenticated;
  };
  
  return (
    <AuthContext.Provider value={{ isAuthenticated, userEmail, userName, userAvatar, userId, login, logout, checkAuth, refreshUserData }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
