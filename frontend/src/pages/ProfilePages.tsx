// src/pages/ProfilePages.tsx - COMPLETE VERSION WITH SOCKET
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import CircleLayout from "../components/CircleLayout";
import CircleSidebar from "../components/CircleSidebar";
import CircleRightSidebar from "../components/CircleRightSidebar";
import type { User } from "../types/User";
import type { Thread } from "../types/Thread";
import { userAPI } from "../api/user";
import { threadAPI } from "../api/thread";
import { useAuth } from "../hooks/useAuth";
import EditProfile from "../components/EditProfile";
import PostCard from "../components/post";
import { motion } from "framer-motion";
import { socketService } from "../services/socket.service";
import type { ThreadLikedEvent, ThreadUnlikedEvent } from "../types/Like";

const ProfilePages: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<User | null>(null);
  const [userThreads, setUserThreads] = useState<Thread[]>([]);
  const [loading, setLoading] = useState(true);
  const [threadsLoading, setThreadsLoading] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const { user: currentUser } = useAuth();

  // ============================================================================
  // 🔥 SOCKET HANDLERS UNTUK PROFILE PAGE
  // ============================================================================
  useEffect(() => {
    console.log("👤 [ProfilePages] Setting up socket listeners");

    const handleThreadLiked = (data: ThreadLikedEvent) => {
      console.log(
        `❤️ [ProfilePages] Received like event for thread ${data.threadId}`,
        data
      );
      updateThreadLikes(data.threadId, data.likesCount);
    };

    const handleThreadUnliked = (data: ThreadUnlikedEvent) => {
      console.log(
        `💔 [ProfilePages] Received unlike event for thread ${data.threadId}`,
        data
      );
      updateThreadLikes(data.threadId, data.likesCount);
    };

    // Register socket listeners
    socketService.onThreadLiked(handleThreadLiked);
    socketService.onThreadUnliked(handleThreadUnliked);

    // Join feed room untuk receive broadcast events
    socketService.joinFeedRoom();
    console.log("🔌 [ProfilePages] Joined feed room");

    return () => {
      console.log("👤 [ProfilePages] Cleaning up socket listeners");
      socketService.offThreadLiked(handleThreadLiked);
      socketService.offThreadUnliked(handleThreadUnliked);
      socketService.leaveFeedRoom();
    };
  }, []);

  const updateThreadLikes = (threadId: number, newLikeCount: number) => {
    setUserThreads((prev) =>
      prev.map((thread) =>
        thread.id === threadId
          ? {
              ...thread,
              _count: {
                ...thread._count,
                likes: newLikeCount,
              },
            }
          : thread
      )
    );
    console.log(
      `🔄 [ProfilePages] Updated thread ${threadId} likes to ${newLikeCount}`
    );
  };

  // ============================================================================
  // FETCH USER PROFILE DATA
  // ============================================================================
  useEffect(() => {
    fetchUserProfile();
  }, [username, currentUser]);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      console.log("🔍 [ProfilePages] Fetching profile data from API...");

      let response;
      if (username && username !== currentUser?.username) {
        // Fetch other user's profile
        response = await userAPI.getUserByUsername(username);
      } else {
        // Fetch current user's profile
        response = await userAPI.getCurrentUser();
      }

      console.log(
        "📦 [ProfilePages] Full API response:",
        JSON.stringify(response, null, 2)
      );

      if (!response.ok) {
        throw new Error(response.error || "Failed to fetch profile");
      }

      const userData = response.data;
      console.log("🎯 [ProfilePages] User ID:", userData.id);
      console.log("🎯 [ProfilePages] Username:", userData.username);
      console.log("🎯 [ProfilePages] Full name:", userData.full_name);
      console.log("🎯 [ProfilePages] Bio:", userData.bio);
      console.log("🎯 [ProfilePages] _count:", userData._count);

      // Map profile data
      const mappedProfile: User = {
        id: String(userData.id),
        name: userData.full_name || "User Name",
        username: userData.username || "username",
        email: userData.email || "",
        avatar: userData.photo_profile
          ? `http://localhost:5000${userData.photo_profile}`
          : "",
        bio: userData.bio || "",
        followersCount: userData._count?.followers || 0,
        followingCount: userData._count?.following || 0,
        postsCount: userData._count?.threads || 0,
        createdAt: userData.created_at,
        updatedAt: userData.updated_at,
        is_following: userData.is_following || false,
      };

      console.log("🎯 [ProfilePages] Final mapped profile:", mappedProfile);
      setProfile(mappedProfile);
      setIsFollowing(userData.is_following || false);

      await fetchUserThreads(mappedProfile.id);
    } catch (error) {
      console.error("❌ [ProfilePages] Fetch profile failed:", error);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserThreads = async (userId: string) => {
    try {
      setThreadsLoading(true);
      console.log("📝 [ProfilePages] Fetching threads for user:", userId);

      // Convert userId to number karena Thread API mengharapkan number
      const userIdNumber = Number(userId);
      if (isNaN(userIdNumber)) {
        console.error("❌ [ProfilePages] Invalid user ID:", userId);
        setUserThreads([]);
        return;
      }

      const response = await threadAPI.getUserThreads(userIdNumber);
      console.log("📝 [ProfilePages] User threads API response:", response);

      // Handle response dengan type yang benar
      if (response.ok && response.data) {
        setUserThreads(response.data);
        console.log(
          "✅ [ProfilePages] User threads set:",
          response.data.length,
          "threads"
        );
      } else {
        console.error(
          "❌ [ProfilePages] Failed to fetch user threads:",
          response.error || "Unknown error"
        );
        setUserThreads([]);
      }
    } catch (error) {
      console.error("❌ [ProfilePages] Error fetching user threads:", error);
      setUserThreads([]);
    } finally {
      setThreadsLoading(false);
    }
  };

  // ============================================================================
  // 🔥 HANDLE LIKE UPDATES DARI POSTCARD
  // ============================================================================
  const handlePostLikeUpdate = (postId: string, newLikeCount: number) => {
    console.log(
      `🔄 [ProfilePages] Manual update for post ${postId} likes to ${newLikeCount}`
    );

    setUserThreads((prev) =>
      prev.map((thread) => {
        if (thread.id.toString() === postId) {
          return {
            ...thread,
            _count: {
              ...thread._count,
              likes: newLikeCount,
            },
          };
        }
        return thread;
      })
    );
  };

  // ============================================================================
  // FOLLOW/UNFOLLOW HANDLERS
  // ============================================================================
  const handleFollow = async () => {
    if (!profile || !currentUser) return;

    try {
      if (isFollowing) {
        console.log(`👤 [ProfilePages] Unfollowing user ${profile.id}`);
        await userAPI.unfollowUser(profile.id);
        setIsFollowing(false);
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                followersCount: Math.max(0, (prev.followersCount || 0) - 1),
                is_following: false,
              }
            : null
        );
      } else {
        console.log(`👤 [ProfilePages] Following user ${profile.id}`);
        await userAPI.followUser(profile.id);
        setIsFollowing(true);
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                followersCount: (prev.followersCount || 0) + 1,
                is_following: true,
              }
            : null
        );
      }
    } catch (error) {
      console.error("❌ [ProfilePages] Error following/unfollowing:", error);
      alert("Failed to follow/unfollow user");
    }
  };

  const handleProfileUpdated = (updatedUser: User) => {
    console.log("🔄 [ProfilePages] Profile updated, refreshing data...");

    // 1. Update local state langsung
    setProfile(updatedUser);

    // 2. Refresh data dari API untuk pastikan sync
    fetchUserProfile();

    // 3. Refresh threads juga
    if (updatedUser.id) {
      fetchUserThreads(updatedUser.id);
    }
  };

  // ============================================================================
  // HELPER FUNCTIONS
  // ============================================================================
  const formatJoinDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return `Joined ${date.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })}`;
    } catch {
      return "Joined Unknown";
    }
  };

  // Map Thread ke Post untuk PostCard
  const mapThreadToPost = (thread: Thread) => {
    const threadUser = thread.user || {
      id: 0,
      username: "unknown",
      full_name: "Unknown User",
      photo_profile: null,
      bio: null,
    };

    // ✅ FIX: Function untuk get avatar URL yang konsisten
    const getAvatarUrl = (user: typeof threadUser): string => {
      if (user.photo_profile) {
        // Jika ada photo_profile dari backend
        return user.photo_profile.startsWith("http")
          ? user.photo_profile
          : `http://localhost:5000${user.photo_profile}`;
      }

      // Fallback ke initial-based avatar (lebih baik dari pravatar random)
      const initial =
        user.full_name?.charAt(0) || user.username?.charAt(0) || "U";
      return `https://ui-avatars.com/api/?name=${initial}&background=10b981&color=fff&size=40`;
    };

    return {
      id: thread.id.toString(),
      content: thread.content,
      createdAt: thread.created_at,
      likes: thread._count?.likes || thread.likes?.length || 0,
      comments: thread._count?.replies || thread.replies?.length || 0,
      image: thread.image ? `http://localhost:5000${thread.image}` : null,
      author: {
        id: threadUser.id.toString(),
        username: threadUser.username,
        name: threadUser.full_name,
        avatar: getAvatarUrl(threadUser), // ✅ Gunakan function yang konsisten
      },
    };
  };

  // Check if current user is viewing their own profile
  const isOwnProfile =
    currentUser && profile && currentUser.id.toString() === profile.id;

  console.log("🔍 [ProfilePages] isOwnProfile check:");
  console.log("🔍 currentUser.id:", currentUser?.id);
  console.log("🔍 profile.id:", profile?.id);
  console.log("🔍 isOwnProfile result:", isOwnProfile);

  // ============================================================================
  // LOADING STATE
  // ============================================================================
  if (loading) {
    return (
      <CircleLayout
        left={<CircleSidebar />}
        center={
          <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-xl">
            <div className="animate-pulse">
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 bg-neutral-700 rounded-full"></div>
                <div className="space-y-2">
                  <div className="h-6 bg-neutral-700 rounded w-32"></div>
                  <div className="h-4 bg-neutral-700 rounded w-24"></div>
                  <div className="flex space-x-4">
                    <div className="h-4 bg-neutral-700 rounded w-16"></div>
                    <div className="h-4 bg-neutral-700 rounded w-16"></div>
                    <div className="h-4 bg-neutral-700 rounded w-16"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        }
        right={<CircleRightSidebar />}
      />
    );
  }

  // ============================================================================
  // ERROR STATE - PROFILE NOT FOUND
  // ============================================================================
  if (!profile) {
    return (
      <CircleLayout
        left={<CircleSidebar />}
        center={
          <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-xl text-center">
            <div className="text-4xl mb-2">😕</div>
            <h3 className="text-lg font-semibold text-gray-300 mb-1">
              User not found
            </h3>
            <p className="text-gray-400 text-sm">
              The user you're looking for doesn't exist.
            </p>
            <button
              onClick={() => navigate("/feed")}
              className="mt-4 bg-green-600 hover:bg-green-500 px-4 py-2 rounded-lg text-sm transition-colors"
            >
              Back to Feed
            </button>
          </div>
        }
        right={<CircleRightSidebar />}
      />
    );
  }

  // ============================================================================
  // MAIN RENDER
  // ============================================================================
  return (
    <>
      <CircleLayout
        left={<CircleSidebar />}
        center={
          <div className="space-y-6">
            {/* Profile Header */}
            <motion.div
              className="p-6 bg-neutral-900 border border-neutral-800 rounded-xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                  <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center text-white text-2xl font-bold overflow-hidden">
                    {profile.avatar ? (
                      <img
                        src={profile.avatar}
                        alt={profile.name}
                        className="w-full h-full rounded-full object-cover"
                        onError={(e) => {
                          console.error(
                            "❌ [ProfilePages] Avatar image failed to load:",
                            profile.avatar
                          );
                          // Fallback ke initial jika image error
                          const target = e.target as HTMLImageElement;
                          target.style.display = "none";
                          // Avatar akan fallback ke initial text karena parent div punya bg-color dan text
                        }}
                      />
                    ) : null}
                    {/* Initial text - akan muncul jika no avatar atau avatar error */}
                    {(!profile.avatar || profile.avatar === "") && (
                      <span>
                        {profile.name?.charAt(0).toUpperCase() || "U"}
                      </span>
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h1 className="text-2xl font-bold text-white">
                          {profile.name || "User Name"}
                        </h1>
                        <p className="text-gray-400">
                          @{profile.username || "username"}
                        </p>

                        {/* Join Date */}
                        {profile.createdAt && (
                          <p className="text-gray-500 text-sm mt-1">
                            {formatJoinDate(profile.createdAt)}
                          </p>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex space-x-2">
                        {isOwnProfile ? (
                          <button
                            onClick={() => setShowEditModal(true)}
                            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
                          >
                            Edit Profile
                          </button>
                        ) : (
                          <button
                            onClick={handleFollow}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                              isFollowing
                                ? "bg-neutral-700 text-white hover:bg-neutral-600"
                                : "bg-green-500 text-white hover:bg-green-600"
                            }`}
                          >
                            {isFollowing ? "Following" : "Follow"}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Bio */}
                    {profile.bio && (
                      <p className="text-gray-300 mt-3 text-sm leading-relaxed">
                        {profile.bio}
                      </p>
                    )}

                    {/* Stats */}
                    <div className="flex space-x-6 mt-4 text-sm">
                      <div className="text-center">
                        <div className="text-white font-bold text-lg">
                          {profile.postsCount || 0}
                        </div>
                        <div className="text-gray-400 text-xs">Posts</div>
                      </div>
                      <button
                        onClick={() =>
                          profile.username &&
                          navigate(`/${profile.username}/followers`)
                        }
                        className="text-center hover:text-green-400 transition-colors"
                      >
                        <div className="text-white font-bold text-lg">
                          {profile.followersCount || 0}
                        </div>
                        <div className="text-gray-400 text-xs">Followers</div>
                      </button>
                      <button
                        onClick={() =>
                          profile.username &&
                          navigate(`/${profile.username}/following`)
                        }
                        className="text-center hover:text-green-400 transition-colors"
                      >
                        <div className="text-white font-bold text-lg">
                          {profile.followingCount || 0}
                        </div>
                        <div className="text-gray-400 text-xs">Following</div>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* User Posts Section */}
            <motion.div
              className="p-6 bg-neutral-900 border border-neutral-800 rounded-xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <h3 className="font-semibold text-white text-lg mb-4">
                Posts ({userThreads.length})
              </h3>

              {threadsLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="p-4 bg-neutral-800 rounded-xl animate-pulse"
                    >
                      <div className="h-4 bg-neutral-700 rounded w-3/4 mb-2"></div>
                      <div className="h-4 bg-neutral-700 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : userThreads.length > 0 ? (
                <div className="space-y-4">
                  {userThreads.map((thread) => (
                    <PostCard
                      key={thread.id}
                      post={mapThreadToPost(thread)}
                      onLikeUpdate={handlePostLikeUpdate}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">📝</div>
                  <h3 className="text-lg font-semibold text-gray-300 mb-1">
                    No posts yet
                  </h3>
                  <p className="text-gray-400 text-sm">
                    {isOwnProfile
                      ? "Share your first post!"
                      : "This user hasn't posted anything yet."}
                  </p>
                  {isOwnProfile && (
                    <button
                      onClick={() => navigate("/feed")}
                      className="mt-3 bg-green-600 hover:bg-green-500 px-4 py-2 rounded-lg text-sm transition-colors"
                    >
                      Create First Post
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        }
        right={<CircleRightSidebar />}
      />

      {/* Edit Profile Modal */}
      {showEditModal && profile && (
        <EditProfile
          user={profile}
          onProfileUpdated={handleProfileUpdated}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </>
  );
};

export default ProfilePages;
