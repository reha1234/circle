// src/websocket/events.ts
import { Server } from "socket.io";
import { getWebSocket } from "./socket";

export enum SocketEvents {
  NEW_THREAD = "new_thread",
  THREAD_UPDATED = "thread_updated",
  THREAD_DELETED = "thread_deleted",
  NEW_REPLY = "new_reply",
  REPLY_DELETED = "reply_deleted",
  THREAD_LIKED = "thread_liked",
  THREAD_UNLIKED = "thread_unliked",
  USER_FOLLOWED = "user_followed",
  USER_UNFOLLOWED = "user_unfollowed",
  NEW_NOTIFICATION = "new_notification",
}

export class SocketService {
  private static getIO(): Server | null {
    return getWebSocket();
  }

  // ───────── THREAD EVENTS ─────────

  static emitNewThread(thread: any) {
    const io = this.getIO();
    if (!io) return;

    io.to("feed").emit(SocketEvents.NEW_THREAD, thread);
    console.log(`📢 Emitted new_thread for thread ${thread.id}`);
  }

  static emitThreadUpdated(threadId: number, updates: any) {
    const io = this.getIO();
    if (!io) return;

    io.to(`thread:${threadId}`).emit(SocketEvents.THREAD_UPDATED, {
      threadId,
      ...updates,
    });

    console.log(`📢 Emitted thread_updated for thread ${threadId}`);
  }

  static emitThreadDeleted(threadId: number) {
    const io = this.getIO();
    if (!io) return;

    io.to("feed").emit(SocketEvents.THREAD_DELETED, threadId);
    io.to(`thread:${threadId}`).emit(SocketEvents.THREAD_DELETED, threadId);

    console.log(`📢 Emitted thread_deleted for thread ${threadId}`);
  }

  // ───────── REPLY EVENTS ─────────

  static emitNewReply(threadId: number, reply: any) {
    const io = this.getIO();
    if (!io) return;

    console.log(`🎯 Emitting new_reply for thread ${threadId}`);

    io.to(`thread:${threadId}`).emit(SocketEvents.NEW_REPLY, {
      threadId,
      reply,
    });

    // Notify owner jika reply bukan oleh pemilik thread
    if (reply.user_id !== reply.thread?.created_by) {
      io.to(`user:${reply.thread?.created_by}`).emit(
        SocketEvents.NEW_NOTIFICATION,
        {
          type: "new_reply",
          threadId,
          reply,
          message: `${reply.user?.username} replied to your thread`,
        }
      );
    }
  }

  static emitReplyDeleted(threadId: number, replyId: number) {
    const io = this.getIO();
    if (!io) return;

    console.log(`🎯 Emitting reply_deleted for reply ${replyId}`);

    io.to(`thread:${threadId}`).emit(SocketEvents.REPLY_DELETED, {
      threadId,
      replyId,
    });
  }

  // ───────── LIKE EVENTS ─────────

  static emitThreadLiked(threadId: number, likeData: any) {
    const io = this.getIO();
    if (!io) return;

    io.to(`thread:${threadId}`).emit(SocketEvents.THREAD_LIKED, {
      threadId,
      like: likeData,
      likesCount: likeData.likesCount,
    });

    if (likeData.user_id !== likeData.thread?.created_by) {
      io.to(`user:${likeData.thread?.created_by}`).emit(
        SocketEvents.NEW_NOTIFICATION,
        {
          type: "thread_liked",
          threadId,
          like: likeData,
          message: `${likeData.user?.username} liked your thread`,
        }
      );
    }

    console.log(`📢 Emitted thread_liked for thread ${threadId}`);
  }

  static emitThreadUnliked(
    threadId: number,
    userId: number,
    likesCount: number
  ) {
    const io = this.getIO();
    if (!io) return;

    io.to(`thread:${threadId}`).emit(SocketEvents.THREAD_UNLIKED, {
      threadId,
      userId,
      likesCount,
    });

    console.log(`📢 Emitted thread_unliked for thread ${threadId}`);
  }

  // ───────── FOLLOW EVENTS ─────────

  static emitUserFollowed(
    followerId: number,
    followingId: number,
    followData: any
  ) {
    const io = this.getIO();
    if (!io) return;

    io.to(`user:${followingId}`).emit(SocketEvents.USER_FOLLOWED, {
      followerId,
      followingId,
      follower: followData.follower,
    });

    io.to(`user:${followingId}`).emit(SocketEvents.NEW_NOTIFICATION, {
      type: "user_followed",
      follower: followData.follower,
      message: `${followData.follower.username} started following you`,
    });

    console.log(`📢 Emitted user_followed for user ${followingId}`);
  }

  static emitUserUnfollowed(followerId: number, followingId: number) {
    const io = this.getIO();
    if (!io) return;

    io.to(`user:${followingId}`).emit(SocketEvents.USER_UNFOLLOWED, {
      followerId,
      followingId,
    });

    console.log(`📢 Emitted user_unfollowed for user ${followingId}`);
  }
}
