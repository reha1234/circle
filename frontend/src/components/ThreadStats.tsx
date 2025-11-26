import React from "react";
import type { Thread } from "../types/Thread";
import { useAuth } from "../hooks/useAuth";

interface ThreadStatsProps {
  thread: Thread;
  isLiking: boolean;
  onToggleLike: () => void;
}

export const ThreadStats: React.FC<ThreadStatsProps> = ({
  thread,
  isLiking,
  onToggleLike,
}) => {
  const { user } = useAuth();

  console.log(
    "🎯 ThreadStats rendering, likes:",
    thread._count?.likes,
    "replies:",
    thread._count?.replies
  );

  const isLikedByUser = user
    ? thread.likes.some((like) => like.user_id === user.id)
    : false;

  return (
    <div className="flex gap-6 text-sm text-gray-400 pt-4 border-t border-neutral-800">
      <button
        onClick={onToggleLike}
        disabled={isLiking}
        className={`flex items-center gap-1 ${
          isLikedByUser ? "text-red-500" : "text-gray-400 hover:text-red-400"
        } ${isLiking ? "opacity-50" : ""}`}
      >
        ❤️ {thread._count?.likes || 0} likes
      </button>
      <span>💬 {thread._count?.replies || 0} replies</span>
    </div>
  );
};
