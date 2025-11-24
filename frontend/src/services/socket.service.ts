// FE/src/services/socket.service.ts - BUAT FILE BARU
import { io, Socket } from "socket.io-client";
import type { Thread } from "../types/Thread";
import type { ThreadLikedEvent, ThreadUnlikedEvent } from "../types/Like";
import type { Reply } from "../types/Reply";

// ✅ TAMBAH: Reply event types
export interface NewReplyEvent {
  threadId: number;
  reply: Reply;
}

export interface ReplyDeletedEvent {
  threadId: number;
  replyId: number;
}

class SocketService {
  private socket: Socket | null = null;
  private isConnected = false;

  connect(token: string) {
    if (this.socket) return;

    this.socket = io("http://localhost:5000", {
      transports: ["websocket"],
      auth: {
        token: token,
      },
      timeout: 10000,
    });

    this.socket.on("connect", () => {
      console.log("🔌 [FE] Connected to WebSocket server");
      this.isConnected = true;
    });

    this.socket.on("disconnect", () => {
      console.log("🔌 [FE] Disconnected from WebSocket server");
      this.isConnected = false;
    });

    this.socket.on("connect_error", (error) => {
      console.error("🔌 [FE] WebSocket connection error:", error);
      this.isConnected = false;
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  // Listen for new threads
  onNewThread(callback: (thread: Thread) => void) {
    this.socket?.on("new_thread", callback);
  }

  // Listen for thread liked
  onThreadLiked(callback: (data: ThreadLikedEvent) => void) {
    this.socket?.on("thread_liked", callback);
  }

  // Listen for thread unliked
  onThreadUnliked(callback: (data: ThreadUnlikedEvent) => void) {
    this.socket?.on("thread_unliked", callback);
  }

  // Remove listeners
  offNewThread(callback: (thread: Thread) => void) {
    this.socket?.off("new_thread", callback);
  }

  offThreadLiked(callback: (data: ThreadLikedEvent) => void) {
    this.socket?.off("thread_liked", callback);
  }

  offThreadUnliked(callback: (data: ThreadUnlikedEvent) => void) {
    this.socket?.off("thread_unliked", callback);
  }

  getConnectionStatus() {
    return this.isConnected;
  }
  // ✅ TAMBAH: Listen for new replies
  onNewReply(callback: (data: NewReplyEvent) => void) {
    this.socket?.on("new_reply", callback);
  }

  // ✅ TAMBAH: Listen for deleted replies
  onReplyDeleted(callback: (data: ReplyDeletedEvent) => void) {
    this.socket?.on("reply_deleted", callback);
  }

  // ✅ TAMBAH: Remove reply listeners
  offNewReply(callback: (data: NewReplyEvent) => void) {
    this.socket?.off("new_reply", callback);
  }

  offReplyDeleted(callback: (data: ReplyDeletedEvent) => void) {
    this.socket?.off("reply_deleted", callback);
  }

  // ✅ TAMBAH: Join thread room untuk real-time replies
  joinThreadRoom(threadId: number) {
    this.socket?.emit("join_thread", threadId);
  }

  leaveThreadRoom(threadId: number) {
    this.socket?.emit("leave_thread", threadId);
  }
}

export const socketService = new SocketService();
