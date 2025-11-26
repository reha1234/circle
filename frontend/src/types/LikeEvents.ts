import type { Server } from "socket.io";

export interface LikeEventPayload {
  threadId: number;
  userId: number;
  username: string;
  full_name: string;
  photo_profile?: string | null;
}

export class LikeEvents {
  private io: Server;

  constructor(io: Server) {
    this.io = io;
  }

  /**
   * Emit ketika user melakukan LIKE thread
   */
  emitThreadLiked(payload: LikeEventPayload) {
    const eventData = {
      threadId: payload.threadId,
      user: {
        id: payload.userId,
        username: payload.username,
        full_name: payload.full_name,
        photo_profile: payload.photo_profile ?? null,
      },
    };

    console.log("📢 [LikeEvents] Emit: thread_liked ->", eventData);
    this.io.to(`thread:${payload.threadId}`).emit("thread_liked", eventData);
  }

  /**
   * Emit ketika user melakukan UNLIKE thread
   */
  emitThreadUnliked(payload: LikeEventPayload) {
    const eventData = {
      threadId: payload.threadId,
      user: {
        id: payload.userId,
        username: payload.username,
        full_name: payload.full_name,
        photo_profile: payload.photo_profile ?? null,
      },
    };

    console.log("📢 [LikeEvents] Emit: thread_unliked ->", eventData);
    this.io.to(`thread:${payload.threadId}`).emit("thread_unliked", eventData);
  }
}
