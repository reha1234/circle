// src/components/ProfileComponent.tsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"; // ✅ IMPORT REACT ROUTER
import { useAuth } from "../hooks/useAuth";
import { threadAPI } from "../api/thread";
import { replyAPI } from "../api/reply";
import { followAPI } from "../api/follow";
import type { Thread } from "../types/Thread";
import type { Reply } from "../types/Reply";
import type { FollowStats } from "../types/Follow";

interface ProfileComponentProps {
  expanded?: boolean;
}

const ProfileComponent = ({ expanded = false }: ProfileComponentProps) => {
  const { user, logout, isLoading } = useAuth();
  const navigate = useNavigate(); // ✅ REACT ROUTER NAVIGATION

  const [userThreads, setUserThreads] = useState<Thread[]>([]);
  const [userReplies, setUserReplies] = useState<Reply[]>([]);
  const [stats, setStats] = useState<FollowStats>({
    followers: 0,
    following: 0,
    isFollowing: false,
  });
  const [loadingData, setLoadingData] = useState(false);
  const [activeTab, setActiveTab] = useState<"threads" | "replies">("threads");
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  // Load data ketika expanded
  useEffect(() => {
    if (expanded && user) {
      loadUserData();
      loadFollowStats();
    }
  }, [expanded, user]);

  const loadUserData = async () => {
    try {
      setLoadingData(true);

      // Load user threads
      const threadsResponse = await threadAPI.getUserThreads(user!.id);
      const threads =
        threadsResponse.ok && threadsResponse.data ? threadsResponse.data : [];

      // Load user replies
      const repliesResponse = await replyAPI.getRepliesByUser(user!.id);
      const replies =
        repliesResponse.ok && repliesResponse.data ? repliesResponse.data : [];

      setUserThreads(threads);
      setUserReplies(replies);

      // Calculate stats
      const totalLikes = threads.reduce(
        (sum, thread) => sum + (thread._count?.likes || 0),
        0
      );

      setStats((prev) => ({
        ...prev,
        totalThreads: threads.length,
        totalReplies: replies.length,
        totalLikes,
      }));
    } catch (error) {
      console.error("Error loading user data:", error);
      setUserThreads([]);
      setUserReplies([]);
    } finally {
      setLoadingData(false);
    }
  };

  const loadFollowStats = async () => {
    try {
      const statsResponse = await followAPI.getFollowStats(user!.id);
      if (statsResponse.ok && statsResponse.data) {
        setStats((prev) => ({ ...prev, ...statsResponse.data }));
        setIsFollowing(statsResponse.data.isFollowing);
      }
    } catch (error) {
      console.error("Error loading follow stats:", error);
    }
  };

  const handleFollow = async () => {
    if (!user) return;

    try {
      setFollowLoading(true);

      if (isFollowing) {
        const response = await followAPI.unfollowUser(user.id);
        if (response.ok) {
          setIsFollowing(false);
          setStats((prev) => ({
            ...prev,
            followers: Math.max(0, prev.followers - 1),
            isFollowing: false,
          }));
        }
      } else {
        const response = await followAPI.followUser(user.id);
        if (response.ok) {
          setIsFollowing(true);
          setStats((prev) => ({
            ...prev,
            followers: prev.followers + 1,
            isFollowing: true,
          }));
        }
      }
    } catch (error) {
      console.error("Error following/unfollowing:", error);
    } finally {
      setFollowLoading(false);
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getImageUrl = (imagePath: string | null | undefined) => {
    if (!imagePath) return null;
    if (imagePath.startsWith("http")) return imagePath;
    if (imagePath.startsWith("/")) return `http://localhost:5000${imagePath}`;
    return `http://localhost:5000/uploads/${imagePath}`;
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

  // Get user initial for avatar
  const getUserInitial = () => {
    return user.full_name?.charAt(0) || user.username?.charAt(0) || "U";
  };

  // Format join date
  const getJoinDate = () => {
    if (!user.created_at) return "Recently joined";
    const joinDate = new Date(user.created_at);
    return `Joined ${joinDate.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    })}`;
  };

  // COMPACT VIEW (default) - untuk sidebar
  if (!expanded) {
    return (
      <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl">
        {/* Profile Header */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
            {getUserInitial()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-white truncate">
              {user.full_name || user.username}
            </div>
            <div className="text-sm text-gray-400 truncate">
              @{user.username}
            </div>
          </div>
        </div>

        {/* User Bio */}
        {user.bio && (
          <div className="mb-4">
            <p className="text-sm text-gray-300 line-clamp-2">{user.bio}</p>
          </div>
        )}

        {/* Profile Stats */}
        <div className="flex space-x-4 mb-4 text-center">
          <div className="flex-1">
            <div className="font-bold text-white">{stats.followers}</div>
            <div className="text-xs text-gray-400">Followers</div>
          </div>
          <div className="flex-1">
            <div className="font-bold text-white">{stats.following}</div>
            <div className="text-xs text-gray-400">Following</div>
          </div>
          <div className="flex-1">
            <div className="font-bold text-white">
              {stats.totalThreads || 0}
            </div>
            <div className="text-xs text-gray-400">Posts</div>
          </div>
        </div>

        {/* Join Date */}
        <div className="text-xs text-gray-500 mb-4">{getJoinDate()}</div>

        {/* Quick Actions */}
        <div className="space-y-2">
          <button
            onClick={() => navigate("/profile")} // ✅ REACT ROUTER
            className="w-full text-left text-sm text-green-400 hover:text-green-300 hover:bg-neutral-800 py-2 px-3 rounded-lg transition-all duration-200"
          >
            👤 View Full Profile
          </button>
          <button
            onClick={() => navigate("/settings")} // ✅ REACT ROUTER
            className="w-full text-left text-sm text-gray-300 hover:text-green-300 hover:bg-neutral-800 py-2 px-3 rounded-lg transition-all duration-200"
          >
            ⚙️ Edit Profile
          </button>
          <button
            onClick={logout}
            className="w-full text-left text-sm text-red-400 hover:text-red-300 hover:bg-neutral-800 py-2 px-3 rounded-lg transition-all duration-200"
          >
            🚪 Logout
          </button>
        </div>
      </div>
    );
  }

  // EXPANDED VIEW - untuk profile page
  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <div className="max-w-4xl mx-auto">
        {/* PROFILE HEADER */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 mb-6">
          <div className="flex flex-col md:flex-row items-center gap-6">
            {/* AVATAR */}
            <div className="relative">
              <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                {getUserInitial()}
              </div>
              <div className="absolute -bottom-2 -right-2 bg-green-500 rounded-full p-1">
                <div className="bg-white rounded-full p-1">
                  <span className="text-green-500 text-xs">✓</span>
                </div>
              </div>
            </div>

            {/* USER INFO */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-2xl font-bold mb-2">
                    {user.full_name || user.username}
                  </h1>
                  <p className="text-gray-400">@{user.username}</p>
                </div>

                {/* FOLLOW BUTTON */}
                <button
                  onClick={handleFollow}
                  disabled={followLoading}
                  className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 ${
                    isFollowing
                      ? "bg-neutral-700 text-white hover:bg-neutral-600 border border-neutral-600"
                      : "bg-green-500 text-white hover:bg-green-600"
                  } ${followLoading ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {followLoading ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Loading...
                    </span>
                  ) : isFollowing ? (
                    "Following"
                  ) : (
                    "Follow"
                  )}
                </button>
              </div>

              {user.bio && (
                <p className="text-gray-300 mb-4 max-w-md">{user.bio}</p>
              )}

              {/* STATS */}
              <div className="flex justify-center md:justify-start gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-500">
                    {stats.totalThreads || 0}
                  </div>
                  <div className="text-sm text-gray-400">Threads</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-500">
                    {stats.totalReplies || 0}
                  </div>
                  <div className="text-sm text-gray-400">Replies</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-500">
                    {stats.totalLikes || 0}
                  </div>
                  <div className="text-sm text-gray-400">Likes</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-500">
                    {stats.followers}
                  </div>
                  <div className="text-sm text-gray-400">Followers</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-500">
                    {stats.following}
                  </div>
                  <div className="text-sm text-gray-400">Following</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CONTENT TABS */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl">
          {/* TAB HEADERS */}
          <div className="flex border-b border-neutral-800">
            <button
              onClick={() => setActiveTab("threads")}
              className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
                activeTab === "threads"
                  ? "text-green-500 border-b-2 border-green-500"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              My Threads ({stats.totalThreads || 0})
            </button>
            <button
              onClick={() => setActiveTab("replies")}
              className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
                activeTab === "replies"
                  ? "text-green-500 border-b-2 border-green-500"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              My Replies ({stats.totalReplies || 0})
            </button>
          </div>

          {/* TAB CONTENT */}
          <div className="p-6">
            {loadingData ? (
              <div className="text-center text-gray-400 py-8">
                <div className="animate-pulse space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-neutral-800 rounded-lg p-4">
                      <div className="h-4 bg-neutral-700 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-neutral-700 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              </div>
            ) : activeTab === "threads" ? (
              <div className="space-y-4">
                {userThreads.length === 0 ? (
                  <div className="text-center text-gray-400 py-8">
                    <div className="text-4xl mb-4">📝</div>
                    <p>You haven't created any threads yet</p>
                    <p className="text-sm mt-2">
                      Start a conversation by creating your first thread!
                    </p>
                  </div>
                ) : (
                  userThreads.map((thread) => (
                    <div
                      key={thread.id}
                      className="bg-neutral-800 border border-neutral-700 rounded-lg p-4 hover:border-neutral-600 transition-colors"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold text-lg line-clamp-2 flex-1">
                          {thread.content}
                        </h3>
                        <span className="text-sm text-gray-400 ml-4 whitespace-nowrap">
                          {formatDate(thread.created_at)}
                        </span>
                      </div>

                      {thread.image && (
                        <div className="mb-3">
                          <img
                            src={getImageUrl(thread.image) || ""}
                            alt="Thread image"
                            className="rounded-lg max-h-48 w-auto object-cover"
                          />
                        </div>
                      )}

                      <div className="flex gap-4 text-sm text-gray-400">
                        <span>💬 {thread._count?.replies || 0} replies</span>
                        <span>❤️ {thread._count?.likes || 0} likes</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {userReplies.length === 0 ? (
                  <div className="text-center text-gray-400 py-8">
                    <div className="text-4xl mb-4">💬</div>
                    <p>You haven't replied to any threads yet</p>
                    <p className="text-sm mt-2">
                      Join the conversation by replying to threads!
                    </p>
                  </div>
                ) : (
                  userReplies.map((reply) => (
                    <div
                      key={reply.id}
                      className="bg-neutral-800 border border-neutral-700 rounded-lg p-4 hover:border-neutral-600 transition-colors"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-sm text-gray-400">
                          Replied to thread #{reply.thread_id}
                        </span>
                        <span className="text-sm text-gray-400">
                          {formatDate(reply.created_at)}
                        </span>
                      </div>

                      <p className="text-gray-200 mb-3">{reply.content}</p>

                      {reply.image && (
                        <div className="mb-3">
                          <img
                            src={getImageUrl(reply.image) || ""}
                            alt="Reply image"
                            className="rounded-lg max-h-48 w-auto object-cover"
                          />
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileComponent;
