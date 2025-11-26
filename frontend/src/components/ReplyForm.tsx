// FE/src/components/ReplyForm.tsx - FIXED VERSION
import React, { useState } from "react";
import { useAuth } from "../hooks/useAuth";

interface ReplyFormProps {
  onSubmit: (content: string, image?: File) => void;
}

export const ReplyForm: React.FC<ReplyFormProps> = ({ onSubmit }) => {
  const [content, setContent] = useState("");
  const { user } = useAuth();

  // ✅ FIX: Function untuk get avatar URL yang konsisten
  const getAvatarUrl = (): string => {
    if (user?.photo_profile) {
      return user.photo_profile.startsWith("http")
        ? user.photo_profile
        : `http://localhost:5000${user.photo_profile}`;
    }
    return ""; // No external fallback
  };

  // Helper untuk render avatar
  const renderAvatar = () => {
    const avatarUrl = getAvatarUrl();
    const initial =
      user?.full_name?.charAt(0) || user?.username?.charAt(0) || "U";

    if (avatarUrl) {
      return (
        <img
          src={avatarUrl}
          className="w-10 h-10 rounded-full"
          alt="Your profile"
          onError={(e) => {
            // Fallback ke initial circle jika image error
            const target = e.target as HTMLImageElement;
            target.style.display = "none";
          }}
        />
      );
    }

    // Fallback: Tampilkan initial dalam circle
    return (
      <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white font-semibold text-sm">
        {initial}
      </div>
    );
  };

  if (!user) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim()) {
      onSubmit(content.trim());
      setContent("");
    }
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 mb-6">
      <form onSubmit={handleSubmit} className="flex gap-3">
        {/* ✅ Gunakan renderAvatar function */}
        {renderAvatar()}

        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write a reply..."
            className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-4 py-3 placeholder-gray-500 resize-none focus:outline-none focus:border-green-500"
            rows={3}
          />
          <div className="flex justify-end mt-3">
            <button
              type="submit"
              disabled={!content.trim()}
              className="bg-green-600 hover:bg-green-700 px-6 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Reply
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
