// Blueprint atau tipe data untuk isi AuthContext
// src/context/AuthContextType.ts
export interface User {
  id: number; // ✅ Backend pakai number, bukan string
  username: string;
  email: string;
  full_name: string; // ✅ Dari backend
  photo_profile?: string | null; // ✅ Dari backend
  bio?: string | null; // ✅ Dari backend
  created_at?: string; // ✅ Dari backend
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
  message?: string; // ✅ Sesuai backend response
}
