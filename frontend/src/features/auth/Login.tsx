import { useState } from "react";
import api from "../../lib/axios";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";

function isApiError(
  error: unknown
): error is { response: { data: { message: string } } } {
  if (typeof error !== "object" || error === null) return false;

  const err = error as { response?: unknown };
  if (!err.response || typeof err.response !== "object") return false;

  const response = err.response as { data?: unknown };
  if (!response.data || typeof response.data !== "object") return false;

  const data = response.data as { message?: unknown };
  return typeof data.message === "string";
}

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    try {
      const res = await api.post("/auth/login", { username, password });

      if (res.data.ok) {
        login(res.data.token, res.data.user);
        navigate("/home");
      } else {
        setErrorMessage("Email/Password Salah");
      }
    } catch (err: unknown) {
      setErrorMessage("Email/Password Salah");
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-20">
      <h2 className="text-xl font-bold mb-4">Login</h2>
      {errorMessage && (
        <div className="text-red-500 mb-2 text-sm">{errorMessage}</div>
      )}
      <form onSubmit={handleLogin} className="space-y-3">
        <input
          type="text"
          placeholder="Username"
          className="border w-full px-3 py-2"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="border w-full px-3 py-2"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded"
        >
          Login
        </button>
      </form>
    </div>
  );
}
