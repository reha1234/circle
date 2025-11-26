// src/components/CircleRightSidebar.tsx - FIXED WITH SVG AVATAR
import React from "react";
import ProfileComponent from "./ProfileComponent";
import FollowButton from "./FollowButton";

const fakeSuggestions = [
  { id: 1, name: "Juni", username: "juni" },
  { id: 2, name: "Juli", username: "juli" },
  { id: 3, name: "Agus", username: "Agus" },
];

// ✅ FIX: Buat SVG avatar lokal (PASTI WORK)
const createSvgAvatar = (name: string, username: string): string => {
  const initial = name?.charAt(0) || username?.charAt(0) || "U";
  const colors = ["10b981", "3b82f6", "ef4444", "f59e0b", "8b5cf6"];
  const color = colors[username.length % colors.length];

  return `data:image/svg+xml;base64,${btoa(`
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="20" fill="#${color}"/>
      <text x="20" y="24" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="16" font-weight="bold">${initial}</text>
    </svg>
  `)}`;
};

export default function CircleRightSidebar() {
  return (
    <div className="space-y-6 sticky top-6">
      <div>
        <ProfileComponent />
      </div>

      <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl">
        <h3 className="font-semibold mb-3 text-white">Suggested for you</h3>

        <div className="space-y-3">
          {fakeSuggestions.map((suggestion) => (
            <div
              key={suggestion.id}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                {/* ✅ FIX: Gunakan SVG avatar lokal */}
                <img
                  src={createSvgAvatar(suggestion.name, suggestion.username)}
                  alt={suggestion.name}
                  className="w-10 h-10 rounded-full"
                />
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-sm text-white truncate">
                    {suggestion.name}
                  </div>
                  <div className="text-xs text-gray-400 truncate">
                    @{suggestion.username}
                  </div>
                </div>
              </div>

              <FollowButton userId={suggestion.id} small />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
