// features/posts/ThreadDetail.tsx - VERSION DIPERBAIKI
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import type { Thread } from "../../types/Thread";
import type { Reply } from "../../types/Reply";
import type { Like } from "../../types/Like";
import { threadAPI } from "../../api/thread";
import { replyAPI } from "../../api/reply";
import { likeAPI } from "../../api/like";
import { useAuth } from "../../hooks/useAuth";
import { ThreadHeader } from "../../components/ThreadHeader";
import { ThreadContent } from "../../components/ThreadContent";
import { ThreadStats } from "../../components/ThreadStats";
import { ReplyForm } from "../../components/ReplyForm";
import { ReplyList } from "../../components/ReplyList";
import { socketService } from "../../services/socket.service";
import type { ThreadLikedEvent, ThreadUnlikedEvent } from "../../types/Like";

export default function ThreadDetail() {
  const { threadId } = useParams<{ threadId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const numericThreadId = threadId ? parseInt(threadId) : null;
  const [thread, setThread] = useState<Thread | null>(null);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLiking, setIsLiking] = useState(false);

  // Helper function untuk image URL
  const getImageUrl = (imagePath: string | null | undefined): string | null => {
    if (!imagePath) return null;
    if (imagePath.startsWith("http")) return imagePath;

    let cleanPath = imagePath;
    if (imagePath.startsWith("/uploads/")) {
      cleanPath = imagePath.replace("/uploads/", "");
    }
    if (imagePath.startsWith("uploads/")) {
      cleanPath = imagePath.replace("uploads/", "");
    }

    return `http://localhost:5000/uploads/${cleanPath}`;
  };

  // ============================================================================
  // 🔥 SOCKET LISTENERS UNTUK THREAD DETAIL
  // ============================================================================
  useEffect(() => {
    if (!numericThreadId) return;

    console.log(
      `🧵 [ThreadDetail] Setting up socket listeners for thread ${numericThreadId}`
    );

    // Join thread room
    socketService.joinThreadRoom(numericThreadId);
    console.log(`🔌 [ThreadDetail] Joined thread room: ${numericThreadId}`);

    const handleThreadLiked = (data: ThreadLikedEvent) => {
      if (data.threadId === numericThreadId) {
        console.log(
          `❤️ [ThreadDetail] Received like event from other user`,
          data
        );
        setThread((prev) =>
          prev
            ? {
                ...prev,
                _count: {
                  ...prev._count,
                  likes: data.likesCount,
                },
                // Update likes array jika perlu
                likes: prev.likes.filter(
                  (like) => like.user_id !== data.user.id
                ),
              }
            : null
        );
      }
    };

    const handleThreadUnliked = (data: ThreadUnlikedEvent) => {
      if (data.threadId === numericThreadId) {
        console.log(
          `💔 [ThreadDetail] Received unlike event from other user`,
          data
        );
        setThread((prev) =>
          prev
            ? {
                ...prev,
                _count: {
                  ...prev._count,
                  likes: data.likesCount,
                },
              }
            : null
        );
      }
    };

    // Register socket listeners
    socketService.onThreadLiked(handleThreadLiked);
    socketService.onThreadUnliked(handleThreadUnliked);

    return () => {
      console.log(
        `🧵 [ThreadDetail] Cleaning up socket listeners for thread ${numericThreadId}`
      );
      socketService.offThreadLiked(handleThreadLiked);
      socketService.offThreadUnliked(handleThreadUnliked);
      socketService.leaveThreadRoom(numericThreadId);
    };
  }, [numericThreadId]);

  // ============================================================================
  // LOAD THREAD DATA
  // ============================================================================
  const loadThreadDetail = async () => {
    if (!numericThreadId) {
      setError("Invalid thread ID");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const threadResponse = await threadAPI.getThreadById(numericThreadId);
      const repliesResponse = await replyAPI.getRepliesByThread(
        numericThreadId
      );

      if (threadResponse.ok && threadResponse.data) {
        setThread(threadResponse.data);
        console.log("✅ [ThreadDetail] Loaded thread:", threadResponse.data.id);
      } else {
        setError("Thread not found");
      }

      if (repliesResponse.ok && repliesResponse.data) {
        setReplies(repliesResponse.data);
        console.log(
          "✅ [ThreadDetail] Loaded replies:",
          repliesResponse.data.length
        );
      }
    } catch (error) {
      console.error("❌ [ThreadDetail] Error loading thread:", error);
      setError("Failed to load thread");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadThreadDetail();
  }, [numericThreadId]);

  // ============================================================================
  // LIKE HANDLER - CONSISTENT WITH POSTCARD APPROACH
  // ============================================================================
  const handleToggleLike = async () => {
    if (!thread || !user || isLiking) return;

    try {
      setIsLiking(true);

      // 1. Get current state
      const wasLiked = thread.likes.some((like) => like.user_id === user.id);
      console.log(`🔄 [ThreadDetail] Like action - wasLiked: ${wasLiked}`);

      // 2. Update UI immediately (optimistic update)
      setThread((prev) => {
        if (!prev) return null;

        if (wasLiked) {
          // Unlike - remove user's like
          return {
            ...prev,
            likes: prev.likes.filter((like) => like.user_id !== user.id),
            _count: {
              ...prev._count,
              likes: Math.max(0, (prev._count?.likes || 0) - 1),
            },
          };
        } else {
          // Like - add user's like
          const newLike: Like = {
            id: Date.now(), // temporary ID
            user_id: user.id,
            thread_id: thread.id,
            created_at: new Date().toISOString(),
            user: user,
          };
          return {
            ...prev,
            likes: [...prev.likes, newLike],
            _count: {
              ...prev._count,
              likes: (prev._count?.likes || 0) + 1,
            },
          };
        }
      });

      // 3. Send API request to server
      console.log("📡 [ThreadDetail] Sending like request to server...");
      const response = await likeAPI.toggleLike(thread.id);

      if (!response.ok) {
        // 4. Jika API gagal, refresh data dari server (rollback)
        console.log("❌ [ThreadDetail] API failed, refreshing data...");
        loadThreadDetail();
        alert("Failed to toggle like");
      } else {
        console.log("✅ [ThreadDetail] Like action completed successfully");
        // Tidak perlu refresh data karena optimistic update sudah benar
        // Socket events akan handle update dari browser lain
      }
    } catch (error) {
      console.error("❌ [ThreadDetail] Like error:", error);
      // Refresh data on error untuk pastikan sync
      loadThreadDetail();
      alert("Failed to toggle like");
    } finally {
      setIsLiking(false);
    }
  };

  // ============================================================================
  // REPLY HANDLER - FIXED VERSION
  // ============================================================================
  const handleSubmitReply = async (content: string) => {
    if (!numericThreadId || !user) return;

    try {
      console.log("💬 [ThreadDetail] Submitting reply...");
      const response = await replyAPI.createReplyText(numericThreadId, content);

      if (response.ok) {
        console.log("✅ [ThreadDetail] Reply posted successfully");

        // Refresh data dari server untuk pastikan consistency
        await loadThreadDetail();
      } else {
        alert("Failed to post reply");
      }
    } catch (error) {
      console.error("❌ [ThreadDetail] Reply error:", error);
      alert("Failed to post reply");
    }
  };

  // ============================================================================
  // RENDER STATES
  // ============================================================================
  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center text-white">
        <div className="animate-pulse">Loading thread...</div>
      </div>
    );
  }

  if (error || !thread) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
        <div className="text-white text-center">
          <h2 className="text-xl font-semibold">Thread Not Found</h2>
          <p className="text-gray-400">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 bg-green-600 px-6 py-2 rounded-lg hover:bg-green-500 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  console.log("🎨 [ThreadDetail] RENDER - Thread:", {
    id: thread.id,
    likes: thread.likes.length,
    likes_count: thread._count?.likes,
    replies_count: thread._count?.replies,
  });

  return (
    <motion.div
      className="min-h-screen bg-neutral-950 text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="container mx-auto max-w-2xl py-6 px-4">
        <ThreadHeader onBack={() => navigate(-1)} />
        <ThreadContent thread={thread} getImageUrl={getImageUrl} />
        <ThreadStats
          thread={thread}
          isLiking={isLiking}
          onToggleLike={handleToggleLike}
        />
        <ReplyForm onSubmit={handleSubmitReply} />
        <ReplyList replies={replies} />
      </div>
    </motion.div>
  );
}
