// FE/src/components/post.tsx - FINAL FIXED
import React, { useState, useEffect } from "react";
import type { Post } from "../types/Post";
import type { ThreadLikedEvent, ThreadUnlikedEvent } from "../types/Like";
import type { NewReplyEvent, ReplyDeletedEvent } from "../types/ReplyEvents";
import { likeAPI } from "../api/like";
import { useAuth } from "../hooks/useAuth";
import { socketService } from "../services/socket.service";
import ReplySection from "./ReplySection";
import { useNavigate } from "react-router-dom";

interface Props {
  post: Post;
}

export default function PostCard({ post }: Props) {
  const navigate = useNavigate();

  // Local state
  const [isReplySectionOpen, setIsReplySectionOpen] = useState(false);
  const [localReplies, setLocalReplies] = useState(post.comments);
  const [localLikes, setLocalLikes] = useState(post.likes);
  const [isLiked, setIsLiked] = useState(false);
  const [isLiking, setIsLiking] = useState(false);

  const { user } = useAuth();

  // --------------------------------------------------
  // CHECK INITIAL LIKE STATUS
  // --------------------------------------------------
  useEffect(() => {
    const checkLikeStatus = async () => {
      if (!user) return;
      try {
        const res = await likeAPI.checkLike(Number(post.id));
        if (res.ok) setIsLiked(res.data.liked);
      } catch (err) {
        console.error("Error checking like:", err);
      }
    };

    checkLikeStatus();
  }, [post.id, user]);

  // --------------------------------------------------
  // REAL-TIME REPLY UPDATE
  // --------------------------------------------------
  useEffect(() => {
    const handleNewReply = (data: NewReplyEvent) => {
      if (String(data.threadId) === String(post.id)) {
        setLocalReplies((prev) => prev + 1);
      }
    };

    const handleReplyDeleted = (data: ReplyDeletedEvent) => {
      if (String(data.threadId) === String(post.id)) {
        setLocalReplies((prev) => Math.max(0, prev - 1));
      }
    };

    socketService.onNewReply(handleNewReply);
    socketService.onReplyDeleted(handleReplyDeleted);

    return () => {
      socketService.offNewReply(handleNewReply);
      socketService.offReplyDeleted(handleReplyDeleted);
    };
  }, [post.id]);

  // --------------------------------------------------
  // REAL-TIME LIKE UPDATE
  // --------------------------------------------------
  useEffect(() => {
    const handleThreadLiked = (data: ThreadLikedEvent) => {
      if (String(data.threadId) === String(post.id)) {
        setLocalLikes(data.likesCount);
        if (data.like.user_id === user?.id) setIsLiked(true);
      }
    };

    const handleThreadUnliked = (data: ThreadUnlikedEvent) => {
      if (String(data.threadId) === String(post.id)) {
        setLocalLikes(data.likesCount);
        if (data.userId === user?.id) setIsLiked(false);
      }
    };

    socketService.onThreadLiked(handleThreadLiked);
    socketService.onThreadUnliked(handleThreadUnliked);

    return () => {
      socketService.offThreadLiked(handleThreadLiked);
      socketService.offThreadUnliked(handleThreadUnliked);
    };
  }, [post.id, user]);

  // --------------------------------------------------
  // LIKE TOGGLE
  // --------------------------------------------------
  const handleLikeToggle = async () => {
    if (!user) {
      alert("Please login to like posts");
      return;
    }
    if (isLiking) return;

    try {
      setIsLiking(true);

      const prevLiked = isLiked;
      const prevLikes = localLikes;

      // Optimistic UI update
      const newLiked = !isLiked;
      setIsLiked(newLiked);
      setLocalLikes((l) => (newLiked ? l + 1 : Math.max(0, l - 1)));

      const res = await likeAPI.toggleLike(Number(post.id));
      if (!res.ok) {
        // rollback
        setIsLiked(prevLiked);
        setLocalLikes(prevLikes);
      }
    } catch (err) {
      console.error("Like toggle error:", err);
    } finally {
      setIsLiking(false);
    }
  };

  // --------------------------------------------------
  // GO TO THREAD DETAIL
  // --------------------------------------------------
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

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------
  return (
    <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl space-y-3">
      {/* HEADER */}
      <div
        className="flex items-center gap-3 cursor-pointer hover:bg-neutral-800/50 p-2 rounded-lg transition"
        onClick={handleThreadClick}
      >
        <img
          src={
            post.author.avatar || `https://i.pravatar.cc/50?u=${post.author.id}`
          }
          alt={post.author.username}
          className="w-10 h-10 rounded-full"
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
          />
        )}
      </div>

      {/* INTERACTIONS */}
      <div className="flex justify-between text-sm text-gray-400 pt-2 border-t border-neutral-800">
        {/* LIKE */}
        <button
          onClick={handleLikeToggle}
          disabled={isLiking}
          className={`flex items-center gap-1 transition ${
            isLiked ? "text-red-500 hover:text-red-400" : "hover:text-green-300"
          } ${isLiking ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {isLiked ? "❤️" : "🤍"} {localLikes}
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
            {localReplies > 0 ? `${localReplies} replies` : " Reply"}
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
