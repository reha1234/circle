// hooks/useThreadSocket.ts
import { useEffect, useRef } from "react";
import { socketService } from "../services/socket.service";
import type { ThreadLikedEvent, ThreadUnlikedEvent } from "../types/Like";
import type { NewReplyEvent, ReplyDeletedEvent } from "../types/ReplyEvents";

export const useThreadSocket = (
  threadId: number | null,
  onThreadLiked?: (data: ThreadLikedEvent) => void,
  onThreadUnliked?: (data: ThreadUnlikedEvent) => void,
  onNewReply?: (data: NewReplyEvent) => void,
  onReplyDeleted?: (data: ReplyDeletedEvent) => void
) => {
  // ⭐ FIX: Gunakan ref untuk stable handlers
  const handlersRef = useRef({
    onThreadLiked,
    onThreadUnliked,
    onNewReply,
    onReplyDeleted,
  });

  // Update refs ketika handler berubah
  useEffect(() => {
    handlersRef.current = {
      onThreadLiked,
      onThreadUnliked,
      onNewReply,
      onReplyDeleted,
    };
  }, [onThreadLiked, onThreadUnliked, onNewReply, onReplyDeleted]);

  useEffect(() => {
    if (!threadId) {
      console.log("❌ [useThreadSocket] No threadId provided");
      return;
    }

    console.log("🔌 [useThreadSocket] Setting up for thread:", threadId);

    // Join room
    socketService.joinThreadRoom(threadId);

    // Setup event listeners dengan ref
    const handleThreadLiked = (data: ThreadLikedEvent) => {
      console.log("🎉 [useThreadSocket] THREAD_LIKED event received!", data);
      handlersRef.current.onThreadLiked?.(data);
    };

    const handleThreadUnliked = (data: ThreadUnlikedEvent) => {
      console.log("🎉 [useThreadSocket] THREAD_UNLIKED event received!", data);
      handlersRef.current.onThreadUnliked?.(data);
    };

    const handleNewReply = (data: NewReplyEvent) => {
      console.log("🎉 [useThreadSocket] NEW_REPLY event received!", data);
      handlersRef.current.onNewReply?.(data);
    };

    const handleReplyDeleted = (data: ReplyDeletedEvent) => {
      console.log("🎉 [useThreadSocket] REPLY_DELETED event received!", data);
      handlersRef.current.onReplyDeleted?.(data);
    };

    // Register listeners
    socketService.onThreadLiked(handleThreadLiked);
    socketService.onThreadUnliked(handleThreadUnliked);
    socketService.onNewReply(handleNewReply);
    socketService.onReplyDeleted(handleReplyDeleted);

    // Cleanup function
    return () => {
      console.log("🧹 [useThreadSocket] Cleaning up for thread:", threadId);

      // Remove listeners
      socketService.offThreadLiked(handleThreadLiked);
      socketService.offThreadUnliked(handleThreadUnliked);
      socketService.offNewReply(handleNewReply);
      socketService.offReplyDeleted(handleReplyDeleted);

      socketService.leaveThreadRoom(threadId);
    };
  }, [threadId]); // ⭐ FIX: Hanya depend on threadId
};
