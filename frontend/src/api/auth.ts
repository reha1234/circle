import type { User } from "../context/AuthContextType";
export interface RegisterCredentials {
  username: string;
  email: string;
  password: string;
  fullName: string;
}

export interface RegisterResponse {
  token: string;
  user: User;
  message?: string;
}

export async function registerRequest(
  credentials: RegisterCredentials
): Promise<RegisterResponse> {
  try {
    const response = await api.post("/auth/register", credentials);
    const backendResponse = response.data;
    if (backendResponse.ok) {
      return {
        token: backendResponse.token,
        user: backendResponse.user,
        message: backendResponse.message,
      };
    } else {
      throw new Error(backendResponse.message || "Register failed");
    }
  } catch (err: unknown) {
    const msg = getErrorMessage(err, "Register gagal, periksa data");
    throw new Error(msg);
  }
}
// src/api/auth.ts
import api from "../lib/axios";
import type {
  LoginCredentials,
  LoginResponse,
} from "../context/AuthContextType";

function getErrorMessage(err: unknown, defaultMsg = "Terjadi kesalahan") {
  if (err instanceof Error) return err.message;
  try {
    return String(err);
  } catch {
    return defaultMsg;
  }
}

export async function loginRequest(
  credentials: LoginCredentials
): Promise<LoginResponse> {
  try {
    const response = await api.post("/auth/login", credentials);

    // ✅ Handle backend response format: { ok, user, token, message }
    const backendResponse = response.data;

    if (backendResponse.ok) {
      return {
        token: backendResponse.token,
        user: backendResponse.user,
        message: backendResponse.message,
      };
    } else {
      throw new Error(backendResponse.message || "Login failed");
    }
  } catch (err: unknown) {
    const msg = getErrorMessage(err, "Login gagal, periksa email/password");
    throw new Error(msg);
  }
}

export async function validateToken(token: string): Promise<boolean> {
  try {
    const response = await api.get("/validate-token", {
      headers: { Authorization: `Bearer ${token}` },
    });

    return response.data?.valid === true;
  } catch {
    return false;
  }
}
