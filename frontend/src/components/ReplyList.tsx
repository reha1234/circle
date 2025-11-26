// FE/src/components/ReplyList.tsx - SIMPLER VERSION
import React from "react";
import type { Reply } from "../types/Reply";

interface ReplyListProps {
  replies: Reply[];
}

export const ReplyList: React.FC<ReplyListProps> = ({ replies }) => {
  const getImageUrl = (imagePath: string | null | undefined) => {
    if (!imagePath) return null;
    if (imagePath.startsWith("http")) return imagePath;
    return `http://localhost:5000/uploads/${imagePath}`;
  };

  const getAvatarUrl = (user: Reply["user"]): string => {
    if (user.photo_profile) {
      return user.photo_profile.startsWith("http")
        ? user.photo_profile
        : `http://localhost:5000${user.photo_profile}`;
    }
    return ""; // No external fallback
  };

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">Replies ({replies.length})</h3>

      {replies.length === 0 ? (
        <div className="text-center text-gray-400 py-8 bg-neutral-900 border border-neutral-800 rounded-xl">
          💬 No replies yet
        </div>
      ) : (
        replies.map((reply) => {
          const avatarUrl = getAvatarUrl(reply.user);
          const initial =
            reply.user.full_name?.charAt(0) ||
            reply.user.username?.charAt(0) ||
            "U";

          return (
            <div
              key={reply.id}
              className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 mb-4"
            >
              <div className="flex gap-3">
                {/* ✅ Avatar dengan fallback ke initial circle */}
                <div className="relative">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      className="w-10 h-10 rounded-full"
                      alt={`${reply.user.full_name}'s profile`}
                      onError={(e) => {
                        // Fallback ke initial circle jika image error
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  ) : null}

                  {/* Initial circle fallback */}
                  {!avatarUrl && (
                    <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white font-semibold text-sm">
                      {initial}
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex gap-2 items-baseline">
                    <span className="font-semibold">
                      {reply.user.full_name}
                    </span>
                    <span className="text-sm text-gray-400">
                      @{reply.user.username}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(reply.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-gray-200 mb-2">{reply.content}</p>

                  {reply.image && (
                    <div className="mt-2">
                      <img
                        src={getImageUrl(reply.image) || ""}
                        className="rounded-lg max-h-64 w-auto object-cover"
                        alt="Reply image"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};
