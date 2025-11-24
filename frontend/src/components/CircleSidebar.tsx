// src/components/CircleSidebar.tsx - FIXED VERSION
import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function CircleSidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Fungsi untuk mengecek apakah link aktif
  const isActiveLink = (path: string) => {
    return location.pathname === path;
  };

  // Style untuk link aktif
  const getLinkClass = (path: string) => {
    const baseClass =
      "block text-lg transition-all duration-200 flex items-center space-x-3 py-2 px-3 rounded-lg";
    const activeClass = isActiveLink(path)
      ? "text-green-400 bg-green-400/10 border-l-2 border-green-400"
      : "text-gray-300 hover:text-green-300 hover:bg-neutral-800";

    return `${baseClass} ${activeClass}`;
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // ✅ Fix user display name
  const getUserDisplayName = () => {
    return user?.full_name || user?.username || "User";
  };

  const getUserInitial = () => {
    return getUserDisplayName().charAt(0).toUpperCase();
  };

  return (
    <div className="sticky top-6 space-y-6 h-screen overflow-y-auto">
      {/* Logo Section */}
      <div className="p-6 pb-2">
        <h1 className="text-4xl text-green-400 font-bold tracking-tight">
          circle
        </h1>
        <p className="text-gray-400 text-sm mt-1">Your community space</p>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-2">
        <Link to="/feed" className={getLinkClass("/feed")}>
          <span className="text-xl">🏠</span>
          <span>Home</span>
        </Link>

        <Link to="/explore" className={getLinkClass("/explore")}>
          <span className="text-xl">🔍</span>
          <span>Explore</span>
        </Link>

        <Link to="/messages" className={getLinkClass("/messages")}>
          <span className="text-xl">✉️</span>
          <span>Messages</span>
        </Link>

        <Link to="/profile" className={getLinkClass("/profile")}>
          <span className="text-xl">👤</span>
          <span>Profile</span>
        </Link>

        {/* ❌ CREATE POST BUTTON DIHAPUS - SUDAH ADA DI FEED */}
      </nav>

      {/* Quick Actions/Shortcuts */}
      <div className="p-4">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
          Shortcuts
        </h3>
        <div className="space-y-2">
          <Link
            to="/saved"
            className="block text-gray-300 hover:text-green-300 hover:bg-neutral-800 py-2 px-3 rounded-lg transition-all duration-200"
          >
            📌 Saved Posts
          </Link>
          <button className="w-full text-left text-gray-300 hover:text-green-300 hover:bg-neutral-800 py-2 px-3 rounded-lg transition-all duration-200">
            👥 My Circles
          </button>
          <Link
            to="/settings"
            className="block text-gray-300 hover:text-green-300 hover:bg-neutral-800 py-2 px-3 rounded-lg transition-all duration-200"
          >
            ⚙️ Settings
          </Link>
        </div>
      </div>

      {/* User Profile Section */}
      <div className="p-4 border-t border-neutral-800 mt-auto">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold">
            {getUserInitial()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-medium text-white truncate">
              {getUserDisplayName()}
            </div>
            <div className="text-xs text-gray-400 truncate">
              {user?.email || "No email"}
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full mt-3 text-left text-gray-400 hover:text-red-400 py-2 px-3 rounded-lg transition-all duration-200 text-sm"
        >
          🚪 Logout
        </button>
      </div>

      {/* ❌ CREATE POST MODAL DIHAPUS - SUDAH ADA DI FEED */}
    </div>
  );
}
