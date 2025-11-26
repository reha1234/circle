// src/pages/Explore.tsx - COMPLETE FIXED VERSION
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import CircleLayout from "../components/CircleLayout";
import CircleSidebar from "../components/CircleSidebar";
import CircleRightSidebar from "../components/CircleRightSidebar";
import type { User } from "../types/User";
import { userAPI } from "../api/user";
import { useAuth } from "../hooks/useAuth";

// ✅ FIX: Buat interface yang compatible dengan User
interface ExploreUser extends Omit<User, "updatedAt"> {
  is_following?: boolean;
  followers_count?: number;
  following_count?: number;
  updatedAt?: string; // Sekarang optional
}

export default function Explore() {
  const [users, setUsers] = useState<ExploreUser[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<ExploreUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "following" | "followers">(
    "all"
  );
  const [followingLoading, setFollowingLoading] = useState<string | null>(null);
  const { user: currentUser } = useAuth();

  // ============================================================================
  // FETCH ALL USERS FROM DATABASE
  // ============================================================================
  // Di Explore.tsx - PERBAIKI fetchAllUsers dengan Promise.all
  const fetchAllUsers = async () => {
    try {
      setLoading(true);
      console.log("🔍 [Explore] Fetching users with proper follow status...");

      let usersData: ExploreUser[] = [];

      try {
        const response = await userAPI.getSuggestedUsers();
        console.log("📡 [Explore] Suggested users response:", response);

        if (response.ok && response.data && Array.isArray(response.data)) {
          // ✅ GUNAKAN Promise.all UNTUK HINDARI RACE CONDITION
          usersData = await Promise.all(
            response.data.map(async (user: unknown) => {
              const u = user as {
                id: number;
                full_name?: string;
                username: string;
                email?: string;
                photo_profile?: string;
                bio?: string;
                _count?: { followers?: number; following?: number };
                is_following?: boolean;
                created_at: string;
                updated_at?: string;
              };

              // ✅ DAPATKAN FOLLOW STATUS YANG AKURAT DARI API CHECK
              let accurateIsFollowing = u.is_following || false;

              try {
                const followResponse = await userAPI.checkFollowStatus(
                  u.id.toString()
                );
                if (followResponse.ok && followResponse.data) {
                  // ✅ GUNAKAN DATA YANG BENAR DARI CHECK STATUS
                  accurateIsFollowing = followResponse.data.following || false;
                  console.log(
                    `✅ [Explore] Accurate follow status for user ${u.id}: ${accurateIsFollowing}`
                  );
                }
              } catch {
                console.log(
                  `⚠️ [Explore] Failed to check follow status for user ${u.id}, using suggested data`
                );
              }

              return {
                id: String(u.id),
                name: u.full_name || "User",
                username: u.username,
                email: u.email || "",
                avatar: u.photo_profile
                  ? `http://localhost:5000${u.photo_profile}`
                  : "",
                bio: u.bio || "",
                followersCount: u._count?.followers || 0,
                followingCount: u._count?.following || 0,
                is_following: accurateIsFollowing, // ✅ GUNAKAN STATUS AKURAT
                createdAt: u.created_at,
                updatedAt: u.updated_at,
              };
            })
          );
          console.log(
            "✅ [Explore] Users with accurate follow status:",
            usersData.length
          );
        }
      } catch (error) {
        console.log("❌ [Explore] Suggested users failed:", error);
      }

      // Fallback jika suggested users gagal
      if (usersData.length === 0) {
        console.log("🔄 [Explore] Using fallback fetch");
        // ... fallback code
      }

      setUsers(usersData);
      setFilteredUsers(usersData);
      console.log(
        "🎯 [Explore] Final users with accurate follow status:",
        usersData
      );
    } catch (error) {
      console.error("❌ [Explore] Error fetching users:", error);
      setUsers([]);
      setFilteredUsers([]);
    } finally {
      setLoading(false);
    }
  };

  // ============================================================================
  // SEARCH FUNCTIONALITY
  // ============================================================================
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredUsers(users);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = users.filter(
      (user) =>
        user.name?.toLowerCase().includes(query) ||
        user.username?.toLowerCase().includes(query) ||
        user.bio?.toLowerCase().includes(query)
    );

    setFilteredUsers(filtered);
  }, [searchQuery, users]);

  // ============================================================================
  // FILTER BY TAB
  // ============================================================================
  const getFilteredUsersByTab = () => {
    switch (activeTab) {
      case "following":
        return filteredUsers.filter((user) => user.is_following);
      case "followers":
        return filteredUsers.filter(
          (user) => user.followersCount && user.followersCount > 0
        );
      default:
        return filteredUsers;
    }
  };

  // ============================================================================
  // FOLLOW/UNFOLLOW HANDLERS - MOCK VERSION
  // ============================================================================
  const handleFollow = async (userId: string) => {
    if (!currentUser) {
      alert("Please login to follow users");
      return;
    }

    try {
      setFollowingLoading(userId);
      const user = users.find((u) => u.id === userId);

      if (!user) return;

      console.log(`👤 [Explore] Toggling follow for user ${userId}`);
      console.log(`🔍 [Explore] Current user state:`, user);

      // Simpan state sebelumnya
      const previousIsFollowing = user.is_following;
      const previousFollowersCount = user.followersCount || 0;

      // ✅ OPTIMISTIC UPDATE
      const optimisticIsFollowing = !previousIsFollowing;
      const optimisticFollowersCount = optimisticIsFollowing
        ? previousFollowersCount + 1
        : Math.max(0, previousFollowersCount - 1);

      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId
            ? {
                ...u,
                is_following: optimisticIsFollowing,
                followersCount: optimisticFollowersCount,
              }
            : u
        )
      );

      // ✅ PANGGIL API
      const response = await userAPI.toggleFollow(userId);

      console.log("📡 [Explore] Toggle response:", response);

      if (response.ok && response.data) {
        const serverData = response.data;
        const newIsFollowing = serverData.following;

        console.log(
          `🔍 [Explore] Server response - following: ${newIsFollowing}`
        );

        // ✅ VERIFIKASI: Check follow status lagi untuk memastikan
        try {
          console.log(
            `🔍 [Explore] Verifying follow status for user ${userId}...`
          );
          const verifyResponse = await userAPI.checkFollowStatus(userId);
          if (verifyResponse.ok && verifyResponse.data) {
            const verifiedFollowing = verifyResponse.data.following;
            console.log(
              `✅ [Explore] Verified follow status: ${verifiedFollowing}`
            );

            // Update dengan verified status
            setUsers((prev) =>
              prev.map((u) =>
                u.id === userId
                  ? {
                      ...u,
                      is_following: verifiedFollowing,
                      followersCount: verifiedFollowing
                        ? previousFollowersCount + 1
                        : Math.max(0, previousFollowersCount - 1),
                    }
                  : u
              )
            );
          }
        } catch {
          console.log(
            "⚠️ [Explore] Verification failed, using server response"
          );
          // Fallback ke server response
          setUsers((prev) =>
            prev.map((u) =>
              u.id === userId
                ? {
                    ...u,
                    is_following: newIsFollowing,
                    followersCount: newIsFollowing
                      ? previousFollowersCount + 1
                      : Math.max(0, previousFollowersCount - 1),
                  }
                : u
            )
          );
        }

        console.log(
          `✅ [Explore] Successfully ${
            newIsFollowing ? "followed" : "unfollowed"
          } user ${userId}`
        );
      } else {
        // ❌ ROLLBACK
        setUsers((prev) =>
          prev.map((u) =>
            u.id === userId
              ? {
                  ...u,
                  is_following: previousIsFollowing,
                  followersCount: previousFollowersCount,
                }
              : u
          )
        );
        throw new Error(response.message || "Toggle follow failed");
      }
    } catch (error) {
      console.error("❌ [Explore] Toggle follow error:", error);
      alert("Failed to toggle follow. Please try again.");
    } finally {
      setFollowingLoading(null);
    }
  };

  // ============================================================================
  // FORMAT DATE HELPER
  // ============================================================================
  const formatJoinDate = (dateString?: string) => {
    if (!dateString) return "Joined Recently";

    try {
      const date = new Date(dateString);
      return `Joined ${date.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })}`;
    } catch {
      return "Joined Recently";
    }
  };

  // ============================================================================
  // INITIAL DATA FETCH
  // ============================================================================
  useEffect(() => {
    fetchAllUsers();
  }, [currentUser]);

  // ============================================================================
  // RENDER LOADING STATE
  // ============================================================================
  if (loading) {
    return (
      <CircleLayout
        left={<CircleSidebar />}
        center={
          <div className="space-y-6">
            {/* Search Bar Skeleton */}
            <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl animate-pulse">
              <div className="h-10 bg-neutral-700 rounded-lg"></div>
            </div>

            {/* Tabs Skeleton */}
            <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl animate-pulse">
              <div className="flex space-x-4">
                <div className="h-8 bg-neutral-700 rounded w-20"></div>
                <div className="h-8 bg-neutral-700 rounded w-20"></div>
                <div className="h-8 bg-neutral-700 rounded w-20"></div>
              </div>
            </div>

            {/* Users Skeleton */}
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl animate-pulse"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-neutral-700 rounded-full"></div>
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-neutral-700 rounded w-1/4"></div>
                      <div className="h-3 bg-neutral-700 rounded w-1/6"></div>
                    </div>
                    <div className="h-8 bg-neutral-700 rounded w-20"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        }
        right={<CircleRightSidebar />}
      />
    );
  }

  const displayedUsers = getFilteredUsersByTab();

  return (
    <CircleLayout
      left={<CircleSidebar />}
      center={
        <div className="space-y-6">
          {/* ✅ HEADER DENGAN REFRESH BUTTON */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-white mb-2">
                  Explore Users
                </h1>
                <p className="text-gray-400">
                  Discover and connect with other users in your community
                </p>
              </div>
              <button
                onClick={fetchAllUsers}
                disabled={loading}
                className="px-4 py-2 bg-neutral-800 border border-neutral-700 text-white rounded-lg hover:bg-neutral-700 disabled:opacity-50 transition-colors"
              >
                {loading ? "Refreshing..." : "Refresh"}
              </button>
            </div>
          </motion.div>

          {/* Search Bar */}
          <motion.div
            className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="relative">
              <input
                type="text"
                placeholder="Search by name, username, or bio..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full p-3 bg-neutral-800 border border-neutral-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-green-500"
              />
              <div className="absolute right-3 top-3 text-gray-400">🔍</div>
            </div>
          </motion.div>

          {/* Tabs */}
          <motion.div
            className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="flex space-x-4">
              <button
                onClick={() => setActiveTab("all")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === "all"
                    ? "bg-green-500 text-white"
                    : "bg-neutral-800 text-gray-300 hover:bg-neutral-700"
                }`}
              >
                All Users
              </button>
              <button
                onClick={() => setActiveTab("following")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === "following"
                    ? "bg-green-500 text-white"
                    : "bg-neutral-800 text-gray-300 hover:bg-neutral-700"
                }`}
              >
                Following
              </button>
              <button
                onClick={() => setActiveTab("followers")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === "followers"
                    ? "bg-green-500 text-white"
                    : "bg-neutral-800 text-gray-300 hover:bg-neutral-700"
                }`}
              >
                Popular
              </button>
            </div>
          </motion.div>

          {/* Users List */}
          <motion.div
            className="space-y-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            {displayedUsers.length === 0 ? (
              <div className="text-center p-8 bg-neutral-900 border border-neutral-800 rounded-xl">
                <div className="text-4xl mb-2">
                  {activeTab === "following"
                    ? "👥"
                    : activeTab === "followers"
                    ? "🔥"
                    : "🔍"}
                </div>
                <h3 className="text-lg font-semibold text-gray-300 mb-1">
                  {searchQuery
                    ? "No users found"
                    : activeTab === "following"
                    ? "Not following anyone yet"
                    : activeTab === "followers"
                    ? "No popular users yet"
                    : "No other users found in database"}
                </h3>
                <p className="text-gray-400 text-sm">
                  {searchQuery
                    ? "Try different search terms"
                    : activeTab === "following"
                    ? "Start following users to see them here"
                    : "Other users will appear here as they register"}
                </p>
              </div>
            ) : (
              displayedUsers.map((user) => (
                <div
                  key={user.id}
                  className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl hover:border-neutral-600 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 flex-1">
                      {/* Avatar */}
                      <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white font-bold overflow-hidden">
                        {user.avatar ? (
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="w-full h-full rounded-full object-cover"
                            onError={(e) => {
                              console.error(
                                "❌ Avatar image failed to load:",
                                user.avatar
                              );
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          user.name?.charAt(0).toUpperCase() || "U"
                        )}
                      </div>

                      {/* User Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline space-x-2">
                          <h3 className="font-semibold text-white truncate">
                            {user.name}
                          </h3>
                          <span className="text-gray-400 text-sm truncate">
                            @{user.username}
                          </span>
                          {/* Debug Info */}
                          <span className="text-gray-500 text-xs">
                            (ID: {user.id})
                          </span>
                        </div>

                        {user.bio && (
                          <p className="text-gray-300 text-sm mt-1 line-clamp-2">
                            {user.bio}
                          </p>
                        )}

                        {/* Stats */}
                        <div className="flex space-x-4 mt-2 text-xs text-gray-400">
                          <span>{user.followersCount || 0} followers</span>
                          <span>{user.followingCount || 0} following</span>
                        </div>

                        {/* Join Date */}
                        {user.createdAt && (
                          <p className="text-gray-500 text-xs mt-1">
                            {formatJoinDate(user.createdAt)}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Follow Button - Hide for current user */}
                    {currentUser && currentUser.id.toString() !== user.id && (
                      <button
                        onClick={() => handleFollow(user.id)}
                        disabled={followingLoading === user.id}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors min-w-20 ${
                          user.is_following
                            ? "bg-neutral-700 text-white hover:bg-neutral-600"
                            : "bg-green-500 text-white hover:bg-green-600"
                        } ${
                          followingLoading === user.id
                            ? "opacity-50 cursor-not-allowed"
                            : ""
                        }`}
                      >
                        {followingLoading === user.id ? (
                          <div className="flex items-center justify-center">
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          </div>
                        ) : user.is_following ? (
                          "✓ Following"
                        ) : (
                          "Follow"
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </motion.div>

          {/* Results Count */}
          {displayedUsers.length > 0 && (
            <motion.div
              className="text-center text-gray-400 text-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              Showing {displayedUsers.length}{" "}
              {displayedUsers.length === 1 ? "user" : "users"}
              {searchQuery && ` for "${searchQuery}"`}
            </motion.div>
          )}
        </div>
      }
      right={<CircleRightSidebar />}
    />
  );
}
