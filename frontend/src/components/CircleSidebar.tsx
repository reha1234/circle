// src/components/CircleSidebar.tsx
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import CreatePost from "./CreatePost";

export default function CircleSidebar() {
  const { user } = useAuth();
  const location = useLocation();
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);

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

  const handleCreatePostOpen = () => {
    setIsCreatePostOpen(true);
  };

  const handleCreatePostClose = () => {
    setIsCreatePostOpen(false);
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
          {/* Badge untuk pesan baru bisa ditambahkan di sini */}
        </Link>

        <Link to="/profile" className={getLinkClass("/profile")}>
          <span className="text-xl">👤</span>
          <span>Profile</span>
        </Link>

        {/* Create Post Button */}
        <div className="mt-6 pt-4 border-t border-neutral-800">
          <button
            onClick={handleCreatePostOpen}
            className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2"
          >
            <span className="text-lg">+</span>
            <span>Create Post</span>
          </button>
        </div>
      </nav>

      {/* Quick Actions/Shortcuts */}
      <div className="p-4">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
          Shortcuts
        </h3>
        <div className="space-y-2">
          <button className="w-full text-left text-gray-300 hover:text-green-300 hover:bg-neutral-800 py-2 px-3 rounded-lg transition-all duration-200">
            📌 Saved Posts
          </button>
          <button className="w-full text-left text-gray-300 hover:text-green-300 hover:bg-neutral-800 py-2 px-3 rounded-lg transition-all duration-200">
            👥 My Circles
          </button>
          <button className="w-full text-left text-gray-300 hover:text-green-300 hover:bg-neutral-800 py-2 px-3 rounded-lg transition-all duration-200">
            ⚙️ Settings
          </button>
        </div>
      </div>

      {/* User Profile Section */}
      <div className="p-4 border-t border-neutral-800 mt-auto">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold">
            {user?.name?.[0]?.toUpperCase() ||
              user?.username?.[0]?.toUpperCase() ||
              "U"}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-medium text-white truncate">
              {user?.name ?? user?.username ?? "User"}
            </div>
            <div className="text-xs text-gray-400 truncate">
              {user?.email ?? "No email"}
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <button className="w-full mt-3 text-left text-gray-400 hover:text-red-400 py-2 px-3 rounded-lg transition-all duration-200 text-sm">
          🚪 Logout
        </button>
      </div>

      {/* Create Post Modal */}
      {isCreatePostOpen && <CreatePost onClose={handleCreatePostClose} />}
    </div>
  );
}
