// services/auth.services.ts
const API_BASE_URL = "http://localhost:5000"; // ✅ Backend URL

export async function loginRequest(email: string, password: string) {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    // ✅ Fixed URL
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    throw new Error(`Login failed: ${res.statusText}`);
  }

  return res.json();
}

export async function registerRequest(userData: {
  username: string;
  email: string;
  password: string;
  fullName: string;
}) {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });

  if (!res.ok) {
    throw new Error(`Registration failed: ${res.statusText}`);
  }

  return res.json();
}
