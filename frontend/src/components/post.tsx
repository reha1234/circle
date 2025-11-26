// src/components/post.tsx - FIXED AVATAR VERSION
import React, { useState, useEffect } from "react";
import type { Post } from "../types/Post";
import { likeAPI } from "../api/like";
import { useAuth } from "../hooks/useAuth";
import ReplySection from "./ReplySection";
import { useNavigate } from "react-router-dom";
import { socketService } from "../services/socket.service";
import type { ThreadLikedEvent, ThreadUnlikedEvent } from "../types/Like";

interface Props {
  post: Post;
  onLikeUpdate?: (postId: string, newLikeCount: number) => void;
}

export default function PostCard({ post, onLikeUpdate }: Props) {
  const navigate = useNavigate();

  // Local state untuk UI interactions
  const [isReplySectionOpen, setIsReplySectionOpen] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [currentLikes, setCurrentLikes] = useState(post.likes);

  const { user } = useAuth();

  // ============================================================================
  // ✅ FIX: Function untuk get avatar URL yang konsisten
  // ============================================================================
  const getAvatarUrl = (author: Post["author"]): string => {
    if (author.avatar) {
      // Jika avatar sudah ada (dari mapping di parent component)
      return author.avatar;
    }

    // Fallback ke initial-based avatar
    const initial = author.name?.charAt(0) || author.username?.charAt(0) || "U";
    return `https://ui-avatars.com/api/?name=${initial}&background=10b981&color=fff&size=40`;
  };

  // ============================================================================
  // 🔥 SOCKET LISTENERS UNTUK REAL-TIME UPDATES DARI BROWSER LAIN
  // ============================================================================
  useEffect(() => {
    console.log(
      `🎴 [PostCard] Setting up socket listeners for post ${post.id}`
    );

    const handleThreadLiked = (data: ThreadLikedEvent) => {
      if (data.threadId.toString() === post.id) {
        console.log(
          `❤️ [PostCard] Received like event for post ${post.id} from other user`,
          data
        );
        setCurrentLikes(data.likesCount);

        // Update like status jika user yang like adalah current user
        if (data.user.id === user?.id) {
          setIsLiked(true);
        }

        // Notify parent component
        if (onLikeUpdate) {
          onLikeUpdate(post.id, data.likesCount);
        }
      }
    };

    const handleThreadUnliked = (data: ThreadUnlikedEvent) => {
      if (data.threadId.toString() === post.id) {
        console.log(
          `💔 [PostCard] Received unlike event for post ${post.id} from other user`,
          data
        );
        setCurrentLikes(data.likesCount);

        // Update like status jika user yang unlike adalah current user
        if (data.user.id === user?.id) {
          setIsLiked(false);
        }

        // Notify parent component
        if (onLikeUpdate) {
          onLikeUpdate(post.id, data.likesCount);
        }
      }
    };

    // Register socket listeners
    socketService.onThreadLiked(handleThreadLiked);
    socketService.onThreadUnliked(handleThreadUnliked);

    return () => {
      console.log(
        `🎴 [PostCard] Cleaning up socket listeners for post ${post.id}`
      );
      socketService.offThreadLiked(handleThreadLiked);
      socketService.offThreadUnliked(handleThreadUnliked);
    };
  }, [post.id, onLikeUpdate, user?.id]);

  // Check initial like status
  useEffect(() => {
    const checkLikeStatus = async () => {
      if (!user) return;
      try {
        const res = await likeAPI.checkLike(Number(post.id));
        if (res.ok) {
          setIsLiked(res.data.liked);
          console.log(
            `🔍 [PostCard] Initial like status for post ${post.id}:`,
            res.data.liked
          );
        }
      } catch (err) {
        console.error("Error checking like:", err);
      }
    };

    checkLikeStatus();
  }, [post.id, user]);

  // ============================================================================
  // 🔥 LIKE HANDLER - OPTIMISTIC UPDATE + SOCKET
  // ============================================================================
  const handleLikeToggle = async () => {
    if (!user) {
      alert("Please login to like posts");
      return;
    }
    if (isLiking) return;

    try {
      setIsLiking(true);

      console.log("🔄 [PostCard] Starting like toggle...", {
        postId: post.id,
        currentLikes: currentLikes,
        currentIsLiked: isLiked,
      });

      // 🔥 OPTIMISTIC UPDATE
      const newLikedState = !isLiked;
      const newLikeCount = newLikedState
        ? currentLikes + 1
        : Math.max(0, currentLikes - 1);

      setIsLiked(newLikedState);
      setCurrentLikes(newLikeCount);

      console.log("📡 [PostCard] Calling likeAPI.toggleLike...");
      const res = await likeAPI.toggleLike(Number(post.id));

      console.log("✅ [PostCard] likeAPI response:", res);

      if (res.ok) {
        console.log("✅ [PostCard] Like action completed successfully");

        // 🔥 NOTIFY PARENT COMPONENT
        if (onLikeUpdate) {
          onLikeUpdate(post.id, newLikeCount);
        }
      } else {
        // 🔥 ROLLBACK jika gagal
        console.log("❌ [PostCard] API returned error, rolling back...");
        setIsLiked(!newLikedState);
        setCurrentLikes(currentLikes);
        alert("Failed to like post");
      }
    } catch (err) {
      console.error("❌ [PostCard] Like toggle error:", err);
      // 🔥 ROLLBACK jika error
      setIsLiked(!isLiked);
      setCurrentLikes(currentLikes);
      alert("Failed to like post");
    } finally {
      setIsLiking(false);
    }
  };

  // ============================================================================
  // NAVIGATION HANDLERS
  // ============================================================================
  const handleThreadClick = () => {
    navigate(`/thread/${post.id}`);
  };

  const handleRepliesClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/thread/${post.id}`);
  };

  const handleQuickReplyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsReplySectionOpen(true);
  };

  // ============================================================================
  // RENDER
  // ============================================================================
  console.log("🎴 [PostCard] Rendering post:", {
    id: post.id,
    currentLikes: currentLikes,
    isLiked: isLiked,
    author: post.author.username,
    avatar: getAvatarUrl(post.author), // ✅ Debug avatar URL
  });

  return (
    <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl space-y-3">
      {/* HEADER */}
      <div
        className="flex items-center gap-3 cursor-pointer hover:bg-neutral-800/50 p-2 rounded-lg transition"
        onClick={handleThreadClick}
      >
        <img
          src={getAvatarUrl(post.author)} // ✅ Gunakan function yang konsisten
          alt={post.author.username}
          className="w-10 h-10 rounded-full"
          onError={(e) => {
            // Fallback jika image error
            const target = e.target as HTMLImageElement;
            const initial =
              post.author.name?.charAt(0) ||
              post.author.username?.charAt(0) ||
              "U";
            target.src = `https://ui-avatars.com/api/?name=${initial}&background=10b981&color=fff&size=40`;
          }}
        />

        <div className="flex-1">
          <div className="font-semibold">{post.author.name}</div>
          <div className="text-sm text-gray-400">@{post.author.username}</div>
        </div>

        <div className="ml-auto text-xs text-gray-500">
          {new Date(post.createdAt).toLocaleString()}
        </div>
      </div>

      {/* CONTENT */}
      <div
        onClick={handleThreadClick}
        className="cursor-pointer hover:bg-neutral-800/30 p-2 rounded-lg transition"
      >
        <p className="text-gray-200 whitespace-pre-wrap">{post.content}</p>

        {post.image && (
          <img
            src={post.image}
            className="rounded-xl max-h-80 w-full object-cover mt-3"
            alt="Post image"
            onError={(e) => {
              // Hide image jika error loading
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        )}
      </div>

      {/* INTERACTIONS */}
      <div className="flex justify-between text-sm text-gray-400 pt-2 border-t border-neutral-800">
        {/* LIKE BUTTON */}
        <button
          onClick={handleLikeToggle}
          disabled={isLiking}
          className={`flex items-center gap-1 transition ${
            isLiked ? "text-red-500 hover:text-red-400" : "hover:text-green-300"
          } ${isLiking ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {isLiked ? "❤️" : "🤍"} {currentLikes}
        </button>

        {/* REPLY BUTTON GROUP */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleQuickReplyClick}
            className="flex items-center gap-1 hover:text-green-300 transition p-2 rounded-lg hover:bg-neutral-800/50"
            title="Quick Reply"
          >
            💬
          </button>

          <button
            onClick={handleRepliesClick}
            className="flex items-center gap-1 hover:text-blue-300 transition p-2 rounded-lg hover:bg-neutral-800/50"
            title="View Replies"
          >
            {post.comments > 0 ? `${post.comments} replies` : " Reply"}
          </button>
        </div>

        {/* SHARE */}
        <button className="hover:text-green-300 transition p-2 rounded-lg hover:bg-neutral-800/50">
          ↗ Share
        </button>
      </div>

      {/* QUICK REPLY MODAL */}
      {isReplySectionOpen && (
        <ReplySection
          threadId={Number(post.id)}
          isOpen={isReplySectionOpen}
          onClose={() => setIsReplySectionOpen(false)}
        />
      )}
    </div>
  );
}
