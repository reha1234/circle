import { useAuth } from "../hooks/useAuth";

export default function Home() {
  const { user, logout } = useAuth();

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold">Welcome, {user?.username}</h1>
      <button className="bg-red-500 text-white px-3 py-1 mt-3" onClick={logout}>
        Logout
      </button>
    </div>
  );
}
