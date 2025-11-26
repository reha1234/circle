import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const ProfileComponent: React.FC = () => {
  const { user, logout, isLoading } = useAuth();
  const navigate = useNavigate();

  const getUserInitial = () =>
    user?.full_name?.charAt(0) || user?.username?.charAt(0) || "U";

  const getJoinDate = () => {
    if (!user?.created_at) return "Recently joined";
    return `Joined ${new Date(user.created_at).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    })}`;
  };

  if (isLoading) {
    return (
      <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl">
        <div className="animate-pulse">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-neutral-700 rounded-full"></div>
            <div className="space-y-2 flex-1">
              <div className="h-4 bg-neutral-700 rounded w-3/4"></div>
              <div className="h-3 bg-neutral-700 rounded w-1/2"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl text-center">
        <div className="text-gray-400 mb-2">👤</div>
        <p className="text-sm text-gray-400">
          Please log in to see your profile
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl">
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
          {getUserInitial()}
        </div>

        <div className="flex-1 min-w-0">
          <div className="font-semibold text-white truncate">
            {user.full_name || user.username}
          </div>
          <div className="text-sm text-gray-400 truncate">@{user.username}</div>
        </div>
      </div>

      {user.bio && (
        <p className="text-sm text-gray-300 line-clamp-2 mb-4">{user.bio}</p>
      )}

      <div className="text-xs text-gray-500 mb-4">{getJoinDate()}</div>

      {/* SIMPLE NAVIGATION */}
      <div className="space-y-2">
        <button
          onClick={() => navigate("/profile")}
          className="w-full text-left text-sm text-green-400 hover:text-green-300 hover:bg-neutral-800 py-2 px-3 rounded-lg transition-all flex items-center gap-2"
        >
          <span>👤</span>
          <span>View Profile</span>
        </button>

        <button
          onClick={logout}
          className="w-full text-left text-sm text-red-400 hover:text-red-300 hover:bg-neutral-800 py-2 px-3 rounded-lg transition-all flex items-center gap-2"
        >
          <span>🚪</span>
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default ProfileComponent;
