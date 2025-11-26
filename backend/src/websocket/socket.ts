// src/websocket/socket.ts - FIXED VERSION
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

export function setupWebSocket(server: HttpServer) {
  const io = new Server(server, {
    cors: {
      origin: "http://localhost:5173",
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
    console.log(
      `🔌 User ${socket.user?.username} connected, Socket ID: ${socket.id}`
    );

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
    console.log(
      `📍 User ${socket.user?.username} joined feed and notifications rooms`
    );

    // Handle join thread room
    socket.on("join_thread", (threadId: number) => {
      socket.join(`thread:${threadId}`);
      console.log(`📍 User ${socket.user?.username} joined thread:${threadId}`);

      // Debug room info
      const roomClients = io.sockets.adapter.rooms.get(`thread:${threadId}`);
      const clientCount = roomClients ? roomClients.size : 0;
      console.log(`👥 Thread ${threadId} now has ${clientCount} clients`);
    });

    // Handle leave thread room
    socket.on("leave_thread", (threadId: number) => {
      socket.leave(`thread:${threadId}`);
      console.log(`📍 User ${socket.user?.username} left thread:${threadId}`);
    });

    // Join feed room
    socket.on("join_feed", () => {
      socket.join("feed");
      console.log(`📍 User ${socket.user?.username} joined feed room`);

      // Debug room info
      const roomClients = io.sockets.adapter.rooms.get("feed");
      const clientCount = roomClients ? roomClients.size : 0;
      console.log(`👥 Feed room now has ${clientCount} clients`);
    });

    // Leave feed room
    socket.on("leave_feed", () => {
      socket.leave("feed");
      console.log(`📍 User ${socket.user?.username} left feed room`);
    });

    // Handle custom events
    socket.on("ping", (data) => {
      socket.emit("pong", { message: "pong", data });
    });

    socket.on("disconnect", (reason) => {
      console.log(`🔌 User ${socket.user?.username} disconnected: ${reason}`);
    });

    socket.on("error", (error) => {
      console.error(
        `❌ Socket error for user ${socket.user?.username}:`,
        error
      );
    });
  });

  // Store io instance globally
  (global as any).io = io;

  return io;
}

// Helper functions untuk emit events dengan DEBUG ROOM INFO
export function emitToThread(
  threadId: number,
  event: string,
  data: any,
  excludeSocketId?: string
) {
  const io = (global as any).io as Server;
  if (!io) {
    console.error("❌ WebSocket server not initialized");
    return;
  }

  const room = `thread:${threadId}`;
  const roomClients = io.sockets.adapter.rooms.get(room);
  const clientCount = roomClients ? roomClients.size : 0;

  console.log(
    `📢 [emitToThread] Emitting ${event} to room ${room} (${clientCount} clients)`
  );
  console.log(
    `👥 [emitToThread] Clients in room:`,
    roomClients ? Array.from(roomClients) : "None"
  );

  if (excludeSocketId) {
    io.to(room).except(excludeSocketId).emit(event, data);
    console.log(`📢 [emitToThread] Excluding socket: ${excludeSocketId}`);
  } else {
    io.to(room).emit(event, data);
  }
}

export function emitToFeed(event: string, data: any, excludeSocketId?: string) {
  const io = (global as any).io as Server;
  if (!io) {
    console.error("❌ WebSocket server not initialized");
    return;
  }

  const roomClients = io.sockets.adapter.rooms.get("feed");
  const clientCount = roomClients ? roomClients.size : 0;

  console.log(
    `📢 [emitToFeed] Emitting ${event} to feed room (${clientCount} clients)`
  );
  console.log(
    `👥 [emitToFeed] Clients in feed:`,
    roomClients ? Array.from(roomClients) : "None"
  );

  if (excludeSocketId) {
    io.to("feed").except(excludeSocketId).emit(event, data);
    console.log(`📢 [emitToFeed] Excluding socket: ${excludeSocketId}`);
  } else {
    io.to("feed").emit(event, data);
  }
}

export function emitToUser(userId: number, event: string, data: any) {
  const io = (global as any).io as Server;
  if (!io) {
    console.error("❌ WebSocket server not initialized");
    return;
  }

  io.to(`user:${userId}`).emit(event, data);
  console.log(`📢 Emitted ${event} to user:${userId}`);
}

export function getWebSocket(): Server | null {
  return (global as any).io || null;
}
