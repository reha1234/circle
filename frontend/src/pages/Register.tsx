import { useState } from "react";
import { Link, useNavigate } from "react-router-dom"; // ✅ Tambah useNavigate
import InputFloating from "../components/InputFloating";
import api from "../lib/axios";
import axios from "axios";

export default function Register() {
  const [username, setUsername] = useState("");
  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false); // ✅ Tambah loading state
  const navigate = useNavigate(); // ✅ Untuk redirect

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    // Validations
    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Password must be at least 6 characters.");
      setIsLoading(false);
      return;
    }

    try {
      console.log("📤 Sending registration:", { username, fullname, email });

      // ✅ Sesuaikan dengan backend expectations
      const response = await api.post("/auth/register", {
        username,
        full_name: fullname, // ✅ Backend expect full_name (dengan underscore)
        email,
        password,
      });

      console.log("📥 Registration response:", response.data);

      if (response.data.ok) {
        // ✅ Redirect ke login dengan success message
        navigate("/login", {
          state: { message: "Registration successful! Please login." },
        });
      } else {
        setErrorMessage(response.data.message || "Registration failed");
      }
    } catch (err: unknown) {
      console.error("❌ Registration error:", err);

      if (axios.isAxiosError(err)) {
        setErrorMessage(err.response?.data?.message || "Registration failed");
      } else {
        setErrorMessage("Unexpected error occurred");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0b0b] flex items-center justify-center relative overflow-hidden px-4 text-white">
      <div className="absolute w-[480px] h-[480px] bg-green-500/20 rounded-full -top-48 -left-32 blur-3xl"></div>
      <div className="absolute w-[520px] h-[520px] bg-green-400/10 rounded-full -bottom-40 right-0 blur-[90px]"></div>

      <div className="w-full max-w-sm bg-[#111] border border-[#222] rounded-2xl shadow-xl p-8 relative z-10">
        <h1 className="text-green-400 font-bold text-2xl mb-1 text-center">
          circle
        </h1>
        <p className="text-[13px] mb-6 text-gray-300 text-center">
          Create your account
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <InputFloating
            label="Username"
            name="username"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <InputFloating
            label="Full Name"
            name="fullname"
            required
            value={fullname}
            onChange={(e) => setFullname(e.target.value)}
          />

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

          <InputFloating
            label="Confirm Password"
            name="confirm_password"
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          {errorMessage && (
            <div className="bg-red-900/40 border border-red-600 text-red-300 text-sm text-center rounded-lg p-3">
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-[9px] rounded-full bg-green-500 hover:bg-green-600 transition font-semibold text-black disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="text-[11px] text-gray-400 mt-4 text-center">
          Already have an account?{" "}
          <Link to="/login" className="text-green-400 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
