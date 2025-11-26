import React from "react";
import type { Thread } from "../types/Thread";

interface ThreadContentProps {
  thread: Thread;
  getImageUrl: (path: string | null | undefined) => string | null;
}

export const ThreadContent: React.FC<ThreadContentProps> = ({
  thread,
  getImageUrl,
}) => {
  const imageUrl = getImageUrl(thread.image);

  console.log("📝 [ThreadContent] Thread user:", thread.user);

  return (
    <div className="bg-neutral-900 rounded-lg p-4 mb-4">
      {/* User Info Section */}
      {thread.user && (
        <div className="flex items-center gap-3 mb-4">
          <img
            src={
              getImageUrl(thread.user.photo_profile) || "/default-avatar.png"
            }
            alt={thread.user.username}
            className="w-10 h-10 rounded-full object-cover"
          />
          <div>
            <p className="text-white font-semibold">{thread.user.full_name}</p>
            <p className="text-gray-400 text-sm">@{thread.user.username}</p>
          </div>
        </div>
      )}

      {/* Thread Content */}
      <p className="text-white whitespace-pre-wrap">{thread.content}</p>

      {/* Thread Image */}
      {imageUrl && (
        <div className="mt-4">
          <img
            src={imageUrl}
            alt="Thread image"
            className="rounded-lg max-w-full h-auto max-h-96 object-cover"
          />
        </div>
      )}
    </div>
  );
};
