// FE/src/services/socket.service.ts - FIXED VERSION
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
    if (this.socket) {
      console.log("🔌 [FE] Socket already exists, reconnecting...");
      this.disconnect();
    }

    console.log(
      "🔌 [FE] Connecting to WebSocket with token:",
      token ? "YES" : "NO"
    );

    this.socket = io("http://localhost:5000", {
      transports: ["websocket", "polling"],
      auth: {
        token: token,
      },
      timeout: 10000,
    });

    this.socket.on("connect", () => {
      console.log("✅ [FE] WebSocket CONNECTED, Socket ID:", this.socket?.id);
      this.isConnected = true;
    });

    this.socket.on("disconnect", (reason) => {
      console.log("❌ [FE] WebSocket DISCONNECTED:", reason);
      this.isConnected = false;
    });

    this.socket.on("connect_error", (error) => {
      console.error("💥 [FE] WebSocket connection error:", error.message);
      this.isConnected = false;
    });

    // Debug semua events
    this.socket.onAny((eventName, ...args) => {
      console.log(`📨 [FE] Received event: ${eventName}`, args[0]);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  // ✅ TAMBAH: Get Socket ID method
  getSocketId(): string | null {
    return this.socket?.id || null;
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

  // ✅ TAMBAH: Join thread room dengan debug info
  joinThreadRoom(threadId: number) {
    if (this.socket && this.socket.connected) {
      this.socket.emit("join_thread", threadId);
      console.log(
        `🔌 [SocketService] Joined thread room: ${threadId}, Socket ID: ${this.socket.id}`
      );
    } else {
      console.error(
        "❌ [SocketService] Socket not connected, cannot join room"
      );
    }
  }

  leaveThreadRoom(threadId: number) {
    if (this.socket && this.socket.connected) {
      this.socket.emit("leave_thread", threadId);
      console.log(`🔌 [SocketService] Left thread room: ${threadId}`);
    }
  }

  // ✅ TAMBAH: Join feed room dengan debug info
  joinFeedRoom() {
    if (this.socket && this.socket.connected) {
      this.socket.emit("join_feed");
      console.log(
        `🔌 [SocketService] Joined feed room, Socket ID: ${this.socket.id}`
      );
    } else {
      console.error(
        "❌ [SocketService] Socket not connected, cannot join feed room"
      );
    }
  }

  // ✅ TAMBAH: Leave feed room
  leaveFeedRoom() {
    if (this.socket && this.socket.connected) {
      this.socket.emit("leave_feed");
      console.log(`🔌 [SocketService] Left feed room`);
    }
  }
}

export const socketService = new SocketService();
