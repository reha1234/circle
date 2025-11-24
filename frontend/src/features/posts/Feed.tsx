// src/features/posts/Feed.tsx
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import PostCard from "../../components/post";
import CreatePost from "../../components/CreatePost";
import type { Post } from "../../types/Post";
import type { Thread } from "../../types/Thread";
import { threadAPI } from "../../api/thread";
// import { useAuth } from "../../hooks/useAuth";
import { socketService } from "../../services/socket.service"; // Import socket service
import type { ThreadLikedEvent, ThreadUnlikedEvent } from "../../types/Like";

export default function Feed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  // const { user } = useAuth(); // dihapus karena tidak digunakan

  // Map thread to post - dipisahkan agar bisa dipakai ulang
  const mapThreadToPost = (thread: Thread): Post => {
    console.log("🖼️ [Feed] Mapping thread to post:", {
      threadId: thread.id,
      hasImage: !!thread.image,
      imagePath: thread.image,
      fullImageUrl: thread.image
        ? `http://localhost:5000${thread.image}`
        : "No image",
    });

    return {
      id: thread.id.toString(),
      content: thread.content,
      createdAt: thread.created_at,
      likes: thread._count?.likes || thread.likes?.length || 0,
      comments: thread._count?.replies || thread.replies?.length || 0,
      image: thread.image ? `http://localhost:5000${thread.image}` : null, // ✅ FULL URL
      author: {
        id: thread.user?.id.toString() || "0",
        username: thread.user?.username || "unknown",
        name: thread.user?.full_name || "Unknown User",
        avatar:
          thread.user?.photo_profile ||
          `https://i.pravatar.cc/40?u=${thread.user?.username}`,
      },
    };
  };

  const fetchThreads = async () => {
    try {
      setError(null);
      const response = await threadAPI.getThreads(1, 20);

      if (response.ok && response.data) {
        const mapped: Post[] = response.data.map(mapThreadToPost);
        setPosts(mapped);
      } else {
        setError("Failed to load threads");
      }
    } catch (err) {
      console.error("Failed to fetch threads:", err);
      setError("Error loading posts. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // WebSocket effects
  useEffect(() => {
    // Listen for new threads from WebSocket
    const handleNewThread = (thread: Thread) => {
      console.log("📢 New thread received via WebSocket:", thread);

      const newPost = mapThreadToPost(thread);

      setPosts((prev) => {
        // Avoid duplicates
        if (prev.find((p) => p.id === newPost.id)) {
          console.log("Thread already exists, skipping...");
          return prev;
        }
        console.log("Adding new thread to feed:", newPost);
        return [newPost, ...prev];
      });
    };

    // Listen for thread liked - DENGAN TYPE YANG BENAR
    const handleThreadLiked = (data: ThreadLikedEvent) => {
      console.log("❤️ Thread liked:", data);
      setPosts((prev) =>
        prev.map((post) => {
          if (post.id === data.threadId.toString()) {
            return { ...post, likes: data.likesCount };
          }
          return post;
        })
      );
    };

    // Listen for thread unliked - DENGAN TYPE YANG BENAR
    const handleThreadUnliked = (data: ThreadUnlikedEvent) => {
      console.log("💔 Thread unliked:", data);
      setPosts((prev) =>
        prev.map((post) => {
          if (post.id === data.threadId.toString()) {
            return { ...post, likes: data.likesCount };
          }
          return post;
        })
      );
    };

    // Register WebSocket listeners
    socketService.onNewThread(handleNewThread);
    socketService.onThreadLiked(handleThreadLiked);
    socketService.onThreadUnliked(handleThreadUnliked);

    // Cleanup listeners on unmount
    return () => {
      socketService.offNewThread(handleNewThread);
      socketService.offThreadLiked(handleThreadLiked);
      socketService.offThreadUnliked(handleThreadUnliked);
    };
  }, []);
  // Initial data fetch
  useEffect(() => {
    fetchThreads();
  }, []);

  const handlePostCreated = async (content: string, image: File | null) => {
    try {
      console.log("🎯 [Feed] handlePostCreated called with:", {
        content,
        hasImage: !!image,
        imageName: image?.name,
        imageSize: image?.size,
      });

      const response = await threadAPI.createThread(
        content,
        image || undefined
      );

      console.log("✅ [Feed] Thread created via API:", response.data);
      console.log("🖼️ [Feed] API Response image data:", {
        hasImage: !!response.data.image,
        imagePath: response.data.image,
        fullImageUrl: response.data.image
          ? `http://localhost:5000${response.data.image}`
          : "No image",
      });

      if (response.ok && response.data) {
        setIsCreatePostOpen(false);
        console.log("✅ [Feed] Post created, waiting for real-time update...");
      } else {
        console.error("❌ [Feed] API returned error:", response.message);
        alert(
          "Failed to create post: " + (response.message || "Unknown error")
        );
      }
    } catch (err) {
      console.error("❌ [Feed] Failed to create post:", err);
      alert("Failed to create post. Please try again.");
    }
  };

  const handleCreatePostClose = () => {
    setIsCreatePostOpen(false);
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
      {/* WebSocket Connection Status */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Feed</h2>
        <div className="flex items-center gap-2 text-xs">
          <div
            className={`flex items-center gap-1 px-2 py-1 rounded-full ${
              socketService.getConnectionStatus()
                ? "bg-green-900/20 text-green-400 border border-green-800"
                : "bg-yellow-900/20 text-yellow-400 border border-yellow-800"
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full ${
                socketService.getConnectionStatus()
                  ? "bg-green-400 animate-pulse"
                  : "bg-yellow-400"
              }`}
            ></div>
            {socketService.getConnectionStatus() ? "Live" : "Connecting..."}
          </div>
        </div>
      </div>

      {/* Create Post Button */}
      <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl">
        <button
          onClick={() => setIsCreatePostOpen(true)}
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

      {posts.length === 0 && (
        <div className="text-center p-8 bg-neutral-900 border border-neutral-800 rounded-xl">
          <div className="text-4xl mb-2">📝</div>
          <h3 className="text-lg font-semibold text-gray-300 mb-1">
            No posts yet
          </h3>
          <p className="text-gray-400 text-sm">
            Be the first to share something!
          </p>
        </div>
      )}

      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </motion.div>
  );
}
