// FE/src/context/AuthProvider.tsx - UPDATE
import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import type { AuthContextType, User } from "./AuthContextType";
import { AuthContext } from "./AuthContext";
import { socketService } from "../services/socket.service"; // ✅ IMPORT BARU

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = () => {
      try {
        const savedToken = localStorage.getItem("token");
        const savedUser = localStorage.getItem("user");

        if (savedToken && savedUser) {
          setToken(savedToken);
          setUser(JSON.parse(savedUser));

          // ✅ WEBSOCKET CONNECT - BARU DITAMBAH
          socketService.connect(savedToken);
        }
      } catch (error) {
        console.error("Error initializing auth state:", error);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));

    // ✅ WEBSOCKET CONNECT SETELAH LOGIN - BARU DITAMBAH
    socketService.connect(newToken);
  };

  const logout = () => {
    // ✅ WEBSOCKET DISCONNECT SEBELUM LOGOUT - BARU DITAMBAH
    socketService.disconnect();

    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    logout,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
