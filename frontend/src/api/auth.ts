import type {
  LoginCredentials,
  LoginResponse,
} from "../context/AuthContextType";

export async function loginRequest(
  credentials: LoginCredentials
): Promise<LoginResponse> {
  // Implementasi actual API call akan ditambahkan di sini
  // Contoh response:
  const { email } = credentials;

  return {
    token: "example-token-" + Date.now(),
    user: {
      id: "1",
      username: email.split("@")[0],
      email: email,
    },
  };
}

export async function validateToken(token: string): Promise<boolean> {
  // Implementasi token validation
  return !!token;
}
