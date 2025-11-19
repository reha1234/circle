// src/components/CircleRightSidebar.tsx
import React from "react";
import ProfileComponent from "./ProfileComponent"; // gunakan existing
import FollowButton from "./FollowButton"; // ada di components/

const fakeSuggestions = [
  { id: 1, name: "Alya Fitri", username: "alya" },
  { id: 2, name: "Rizal", username: "rizal" },
  { id: 3, name: "Sinta", username: "sinta" },
];

export default function CircleRightSidebar() {
  return (
    <div className="space-y-6 sticky top-6">
      <div>
        {/* If you already have a ProfileComponent that shows current user, reuse it */}
        <ProfileComponent />
      </div>

      <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl">
        <h3 className="font-semibold mb-3">Suggested for you</h3>

        <div className="space-y-3">
          {fakeSuggestions.map((s) => (
            <div key={s.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={`https://i.pravatar.cc/40?u=${s.username}`}
                  alt={s.name}
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <div className="font-medium text-sm">{s.name}</div>
                  <div className="text-xs text-gray-400">@{s.username}</div>
                </div>
              </div>

              <FollowButton userId={s.id} small />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
