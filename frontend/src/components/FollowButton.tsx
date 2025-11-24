import { useState, useEffect } from "react";
import api from "../lib/axios";
import { useAuth } from "../hooks/useAuth";

interface FollowButtonProps {
  userId: number;
  small?: boolean;
}

export default function FollowButton({
  userId,
  small = false,
}: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();

  // Check follow status
  const checkFollowStatus = async () => {
    if (!user) return;

    try {
      // ✅ Sesuai endpoint backend kita: /follow/user/:userId/check
      const response = await api.get(`/follow/user/${userId}/check`);
      setIsFollowing(response.data.following);
    } catch (error) {
      console.error("Error checking follow status:", error);
    }
  };

  useEffect(() => {
    checkFollowStatus();
  }, [userId, user]);

  // Toggle follow/unfollow
  const toggleFollow = async () => {
    if (isLoading || !user) return;

    setIsLoading(true);
    try {
      // ✅ Sesuai endpoint backend kita: /follow/user/:userId/toggle
      const response = await api.post(`/follow/user/${userId}/toggle`);

      // ✅ Response dari backend: { following: true/false }
      setIsFollowing(response.data.following);
    } catch (error) {
      console.error("Error toggling follow:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Jangan tampilkan button untuk diri sendiri
  if (user?.id === userId) {
    return null;
  }

  // Style classes berdasarkan size dan state
  const getButtonClass = () => {
    const baseClass =
      "font-semibold rounded-full transition duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50";
    const sizeClass = small ? "px-3 py-1 text-xs" : "px-4 py-2 text-sm";

    if (isFollowing) {
      return `${baseClass} ${sizeClass} bg-neutral-700 hover:bg-neutral-600 text-white border border-neutral-600`;
    } else {
      return `${baseClass} ${sizeClass} bg-green-500 hover:bg-green-600 text-white`;
    }
  };

  return (
    <button
      onClick={toggleFollow}
      disabled={isLoading}
      className={getButtonClass()}
    >
      {isLoading ? "..." : isFollowing ? "Following" : "Follow"}
    </button>
  );
}
