// features/posts/Feed.tsx - COMPLETELY FIXED VERSION
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import PostCard from "../../components/post";
import CreatePost from "../../components/CreatePost";
import type { Post } from "../../types/Post";
import type { Thread } from "../../types/Thread";
import { threadAPI } from "../../api/thread";
import { useAuth } from "../../hooks/useAuth";
import { socketService } from "../../services/socket.service";
import type { ThreadLikedEvent, ThreadUnlikedEvent } from "../../types/Like";

// Type untuk handle API response
interface ApiError {
  message?: string;
  error?: string;
}

export default function Feed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const { user: currentUser } = useAuth();

  console.log("🏠 [Feed] Component mounted - Posts count:", posts.length);

  // ============================================================================
  // 🔥 SOCKET LISTENERS UNTUK FEED-LEVEL UPDATES
  // ============================================================================
  useEffect(() => {
    console.log("🏠 [Feed] Setting up socket listeners");

    const handleThreadLiked = (data: ThreadLikedEvent) => {
      console.log(
        `❤️ [Feed] Received like event for thread ${data.threadId}`,
        data
      );
      updatePostLikes(data.threadId.toString(), data.likesCount);
    };

    const handleThreadUnliked = (data: ThreadUnlikedEvent) => {
      console.log(
        `💔 [Feed] Received unlike event for thread ${data.threadId}`,
        data
      );
      updatePostLikes(data.threadId.toString(), data.likesCount);
    };

    // Register socket listeners
    socketService.onThreadLiked(handleThreadLiked);
    socketService.onThreadUnliked(handleThreadUnliked);

    // Join feed room untuk receive broadcast events
    socketService.joinFeedRoom();
    console.log("🔌 [Feed] Joined feed room");

    return () => {
      console.log("🏠 [Feed] Cleaning up socket listeners");
      socketService.offThreadLiked(handleThreadLiked);
      socketService.offThreadUnliked(handleThreadUnliked);
      socketService.leaveFeedRoom();
    };
  }, []);

  const updatePostLikes = (postId: string, newLikeCount: number) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId ? { ...post, likes: newLikeCount } : post
      )
    );
    console.log(`🔄 [Feed] Updated post ${postId} likes to ${newLikeCount}`);
  };

  const mapThreadToPost = (thread: Thread): Post => {
    const threadUser = thread.user || {
      id: 0,
      username: "unknown",
      full_name: "Unknown User",
      photo_profile: null,
      bio: null,
    };

    // ✅ FIX: Gunakan avatar dari backend dengan URL yang benar
    const getAvatarUrl = (photoProfile: string | null | undefined): string => {
      if (!photoProfile) {
        // Fallback ke initial avatar jika tidak ada photo_profile
        const initial =
          threadUser.full_name?.charAt(0) ||
          threadUser.username?.charAt(0) ||
          "U";
        return `https://ui-avatars.com/api/?name=${initial}&background=10b981&color=fff&size=40`;
      }

      if (photoProfile.startsWith("http")) {
        return photoProfile; // Sudah full URL
      }

      // Jika relative path, construct full URL
      return `http://localhost:5000${
        photoProfile.startsWith("/") ? "" : "/"
      }${photoProfile}`;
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
        avatar: getAvatarUrl(threadUser.photo_profile), // ✅ Gunakan function ini
      },
    };
  };

  const fetchThreads = async () => {
    try {
      setError(null);
      setLoading(true);
      const response = await threadAPI.getThreads(1, 20);

      console.log("📡 [Feed] API Response:", response);

      // ✅ FIX: Handle response dengan type yang benar
      if (response.ok && response.data) {
        const mapped: Post[] = response.data.map(mapThreadToPost);
        setPosts(mapped);
        console.log("✅ [Feed] Loaded posts:", mapped.length);
      } else {
        // ✅ FIX: Gunakan type assertion untuk error
        const errorResponse = response as unknown as ApiError;
        const errorMessage =
          errorResponse.message ||
          errorResponse.error ||
          "Failed to load threads";
        setError(errorMessage);
        console.error("❌ [Feed] API error:", errorMessage);
      }
    } catch (err) {
      console.error("❌ [Feed] Failed to fetch threads:", err);
      // ✅ FIX: Handle error tanpa 'any' type
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Error loading posts. Please try again.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handlePostLikeUpdate = (postId: string, newLikeCount: number) => {
    console.log(
      `🔄 [Feed] Manual update for post ${postId} to ${newLikeCount}`
    );
    updatePostLikes(postId, newLikeCount);
  };

  // Initial data fetch
  useEffect(() => {
    fetchThreads();
  }, []);

  const handlePostCreated = async (content: string, image: File | null) => {
    try {
      console.log("🎯 [Feed] handlePostCreated called with:", {
        content,
        hasImage: !!image,
      });

      const response = await threadAPI.createThread(
        content,
        image || undefined
      );

      console.log("✅ [Feed] API Response:", response);

      if (response.ok) {
        setIsCreatePostOpen(false);
        console.log("✅ [Feed] Post created successfully");
        // Refresh feed
        await fetchThreads();
      } else {
        // ✅ FIX: Handle error response dengan type assertion
        const errorResponse = response as unknown as ApiError;
        const errorMessage =
          errorResponse.message ||
          errorResponse.error ||
          "Failed to create post";
        console.error("❌ [Feed] API returned error:", errorMessage);
        alert(errorMessage);
      }
    } catch (err) {
      console.error("❌ [Feed] Failed to create post:", err);
      // ✅ FIX: Handle error tanpa 'any' type
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to create post. Please try again.";
      alert(errorMessage);
    }
  };

  const handleCreatePostClose = () => {
    setIsCreatePostOpen(false);
  };

  // ✅ currentUser digunakan di sini
  const handleOpenCreatePost = () => {
    if (!currentUser) {
      alert("Please login to create a post");
      return;
    }
    setIsCreatePostOpen(true);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl animate-pulse"
          >
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 bg-neutral-700 rounded-full"></div>
              <div className="space-y-2 flex-1">
                <div className="h-4 bg-neutral-700 rounded w-1/4"></div>
                <div className="h-3 bg-neutral-700 rounded w-1/6"></div>
              </div>
            </div>
            <div className="h-4 bg-neutral-700 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-neutral-700 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-900/20 border border-red-800 rounded-xl text-red-300 text-center">
        {error}
        <button
          onClick={fetchThreads}
          className="ml-2 text-green-400 hover:text-green-300 underline"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -40 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Feed</h2>
        {currentUser && (
          <div className="text-sm text-gray-400">
            Welcome, {currentUser.username}!
          </div>
        )}
      </div>

      {/* Create Post Button */}
      <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl">
        <button
          onClick={handleOpenCreatePost}
          className="w-full text-left p-3 bg-neutral-800 rounded-xl text-gray-300 hover:bg-neutral-700 transition duration-200"
        >
          ✏️ What's on your mind?
        </button>
      </div>

      {/* Create Post Modal */}
      {isCreatePostOpen && (
        <CreatePost
          onPostCreated={handlePostCreated}
          onClose={handleCreatePostClose}
        />
      )}

      {posts.length === 0 && !loading && (
        <div className="text-center p-8 bg-neutral-900 border border-neutral-800 rounded-xl">
          <div className="text-4xl mb-2">📝</div>
          <h3 className="text-lg font-semibold text-gray-300 mb-1">
            No posts yet
          </h3>
          <p className="text-gray-400 text-sm">
            {currentUser
              ? "Be the first to share something!"
              : "Please login to see posts"}
          </p>
          {currentUser && (
            <button
              onClick={handleOpenCreatePost}
              className="mt-3 bg-green-600 hover:bg-green-500 px-4 py-2 rounded-lg text-sm transition-colors"
            >
              Create First Post
            </button>
          )}
        </div>
      )}

      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onLikeUpdate={handlePostLikeUpdate}
        />
      ))}
    </motion.div>
  );
}
