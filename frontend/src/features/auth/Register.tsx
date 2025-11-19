import { useState } from "react";
import api from "../../lib/axios";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await api.post("/auth/register", form);

      if (res.data.ok) {
        alert("Register berhasil. Silakan login");
        navigate("/login");
      } else {
        alert(res.data.message || "Terjadi kesalahan");
      }
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      alert(error.response?.data?.message || "Register gagal");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-20">
      <h2 className="text-xl font-bold mb-4">Register</h2>

      <form onSubmit={handleRegister} className="space-y-3">
        <input
          name="username"
          placeholder="Username"
          className="border w-full px-3 py-2 rounded"
          onChange={handleChange}
          value={form.username}
          required
        />

        <input
          name="email"
          type="email"
          placeholder="Email"
          className="border w-full px-3 py-2 rounded"
          onChange={handleChange}
          value={form.email}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          className="border w-full px-3 py-2 rounded"
          onChange={handleChange}
          value={form.password}
          required
        />

        <button
          type="submit"
          className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:opacity-50"
          disabled={isLoading}
        >
          {isLoading ? "Loading..." : "Register"}
        </button>
      </form>
    </div>
  );
}
