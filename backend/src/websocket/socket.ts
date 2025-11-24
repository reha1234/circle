// src/websocket/socket.ts
import { Server, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import { verifyToken } from "../utils/jwt";

// Extend Socket interface dengan user property
interface AuthenticatedSocket extends Socket {
  user?: {
    id: number;
    username: string;
  };
}

// Extend Express Request untuk type safety
declare module "express" {
  interface Request {
    user?: {
      id: number;
      username: string;
    };
  }
}

export function setupWebSocket(server: HttpServer) {
  const io = new Server(server, {
    cors: {
      origin: "http://localhost:5173", // Frontend URL
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // Authentication middleware
  io.use((socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error("Authentication error: No token provided"));
      }

      const decoded = verifyToken(token) as { id: number; username: string };
      socket.user = {
        id: decoded.id,
        username: decoded.username,
      };
      next();
    } catch (error) {
      next(new Error("Authentication error: Invalid token"));
    }
  });

  io.on("connection", (socket: AuthenticatedSocket) => {
    console.log(`🔌 User ${socket.user?.username} connected`);

    // Join user to their personal room
    if (socket.user) {
      socket.join(`user:${socket.user.id}`);
      console.log(
        `📍 User ${socket.user.username} joined room: user:${socket.user.id}`
      );
    }

    // Join public rooms
    socket.join("feed");
    socket.join("notifications");

    // Handle join thread room
    socket.on("join_thread", (threadId: number) => {
      socket.join(`thread:${threadId}`);
      console.log(`📍 User ${socket.user?.username} joined thread:${threadId}`);
    });

    // Handle leave thread room
    socket.on("leave_thread", (threadId: number) => {
      socket.leave(`thread:${threadId}`);
      console.log(`📍 User ${socket.user?.username} left thread:${threadId}`);
    });

    // Handle custom events dari client
    socket.on("ping", (data) => {
      socket.emit("pong", { message: "pong", data });
    });

    // Handle disconnect
    socket.on("disconnect", (reason) => {
      console.log(`🔌 User ${socket.user?.username} disconnected: ${reason}`);
    });

    // Handle errors
    socket.on("error", (error) => {
      console.error(
        `❌ Socket error for user ${socket.user?.username}:`,
        error
      );
    });
  });

  // Store io instance globally untuk access dari service lain
  (global as any).io = io;

  return io;
}

// Export function untuk emit events dari service lain
export function getWebSocket(): Server | null {
  return (global as any).io || null;
}
