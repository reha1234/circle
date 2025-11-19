import { useState } from "react";
import { Link } from "react-router-dom";
import InputFloating from "../components/InputFloating";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Reset link sent to:", email);
  };

  return (
    <div className="min-h-screen bg-[#0b0b0b] flex items-center justify-center relative overflow-hidden px-4 text-white">
      {/* Glowing background */}
      <div className="absolute w-[420px] h-[420px] bg-green-500/20 rounded-full -top-40 -left-32 blur-3xl"></div>
      <div className="absolute w-[300px] h-[300px] bg-green-400/10 rounded-full -bottom-20 right-10 blur-2xl"></div>

      <div className="w-full max-w-sm bg-[#111] border border-[#222] rounded-2xl shadow-xl p-8 relative z-10">
        <h1 className="text-green-400 font-bold text-2xl text-center mb-1">
          circle
        </h1>
        <p className="text-[13px] mb-6 text-gray-300 text-center">
          Reset your password
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <InputFloating
            label="Email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <button className="w-full py-[9px] rounded-full bg-green-500 hover:bg-green-600 font-semibold text-black transition">
            Send Reset Link
          </button>
        </form>

        <p className="text-[11px] text-gray-400 mt-4 text-center">
          Remembered your password?{" "}
          <Link to="/login" className="text-green-400 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
