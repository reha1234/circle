import { useState } from "react";
import { motion } from "framer-motion";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { loginRequest } from "../api/auth";
import type { LoginCredentials } from "../context/AuthContextType";
import InputFloating from "../components/InputFloating";

export const LoginPages = () => {
  const location = useLocation();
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
      if (response.token && response.user) {
        login(response.token, response.user);
        navigate("/feed");
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Login failed. Try again.";
      setError(message);
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0b0b0b] flex items-center justify-center">
        <div className="text-center text-white text-xl">Loading...</div>
      </div>
    );
  }

  const redirected = location.search.includes("redirected=true");
  return (
    <motion.div
      className="min-h-screen bg-[#0b0b0b] flex items-center justify-center relative overflow-hidden px-4"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -40 }}
      transition={{ duration: 0.4 }}
    >
      {/* Background effects */}
      <div className="absolute w-[450px] h-[450px] bg-green-500/20 rounded-full -top-32 -left-32 blur-3xl"></div>
      <div className="absolute w-[350px] h-[350px] bg-green-400/10 rounded-full -bottom-20 right-10 blur-2xl"></div>
      {/* Login card */}
      <div className="w-full max-w-sm bg-[#111] border border-[#222] rounded-2xl shadow-xl p-8 relative z-10">
        {redirected && (
          <div className="bg-yellow-900/50 border border-yellow-600 text-yellow-300 p-3 rounded-lg text-sm text-center mb-4">
            Silakan login untuk melanjutkan
          </div>
        )}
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
            className="w-full py-3 bg-green-500 hover:bg-green-600 text-black font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoggingIn}
          >
            {isLoggingIn ? "Processing..." : "Login"}
          </button>
        </form>
        <div className="mt-6 text-sm flex justify-between text-green-400">
          <Link to="/forgot-password" className="hover:underline">
            Forgot Password?
          </Link>
          <Link to="/register" className="hover:underline">
            Create Account
          </Link>
        </div>
      </div>
    </motion.div>
  );
};
