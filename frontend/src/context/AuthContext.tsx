import { createContext } from "react";
import type { AuthContextType } from "./AuthContextType";

// Hanya buat context, tidak ada logic
export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);
