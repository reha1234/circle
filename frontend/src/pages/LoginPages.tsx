import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { loginRequest } from "../api/auth";
import type { LoginCredentials } from "../context/AuthContextType";
import { useNavigate, Link } from "react-router-dom";
import InputFloating from "../components/InputFloating";

export const LoginPages = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsLoggingIn(true);
    setError(null);

    try {
      const credentials: LoginCredentials = { email, password };
      const response = await loginRequest(credentials);

      login(response.token, response.user);
      navigate("/feed");
    } catch (err) {
      console.error("Login failed:", err);
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center text-white text-xl p-10">Loading...</div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0b] flex items-center justify-center relative overflow-hidden px-4">
      {/* GLOW CIRCLE BACKGROUND */}
      <div className="absolute w-[450px] h-[450px] bg-green-500/20 rounded-full -top-32 -left-32 blur-3xl"></div>
      <div className="absolute w-[350px] h-[350px] bg-green-400/10 rounded-full -bottom-20 right-10 blur-2xl"></div>

      {/* LOGIN CARD */}
      <div className="w-full max-w-sm bg-[#111] border border-[#222] rounded-2xl shadow-xl p-8 relative z-10">
        <h2 className="text-3xl font-bold text-green-400 text-center mb-1">
          Welcome Back
        </h2>
        <p className="text-gray-400 text-center mb-8">Login to your account</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <InputFloating
            label="Email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <InputFloating
            label="Password"
            name="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && (
            <div className="bg-red-900/50 border border-red-600 text-red-300 p-3 rounded-lg text-sm text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-green-500 hover:bg-green-600 text-black font-semibold rounded-lg transition disabled:opacity-50"
            disabled={isLoggingIn}
          >
            {isLoggingIn ? "Processing..." : "Login"}
          </button>
        </form>

        {/* FOOTER LINKS */}
        <div className="mt-6 text-sm flex justify-between text-green-400">
          <Link to="/forgot" className="hover:underline">
            Forgot Password?
          </Link>
          <Link to="/register" className="hover:underline">
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPages;
