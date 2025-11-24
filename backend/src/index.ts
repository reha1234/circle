import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import fs from "fs/promises";
import path from "path";

// --- Import Routes ---
import authRoutes from "./routes/auth.routes";
import threadRoutes from "./routes/thread.routes";
import replyRoutes from "./routes/reply.routes";
import likeRoutes from "./routes/like.routes";
import followRoutes from "./routes/follow.routes";
import userRoutes from "./routes/user.routes";
import uploadRoutes from "./routes/upload.routes";
import { createServer } from "http";
import { setupWebSocket } from "./websocket/socket";

// --- Import Error Handling & Utils ---
import { globalErrorHandler } from "./middlewares/error.middleware";
import { AppError } from "./utils/AppError";

const app = express();
const server = createServer(app); // ✅ Create HTTP server untuk WebSocket
const PORT = process.env.PORT || 5000;

// ==========================
// 1. MIDDLEWARES
// ==========================

// CORS agar Frontend (React/Vite) bisa akses Backend
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// Parse JSON body dari request
app.use(express.json());

// Static file untuk upload gambar
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// ==========================
// 2. ROUTES
// ==========================

// Root route
app.get("/", (req: Request, res: Response) => {
  res.json({
    message: "Backend Facebook Clone berjalan! 🚀",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

// Test route (optional)
app.get("/products", (req: Request, res: Response) => {
  res.json([
    { id: 1, name: "Laptop Gaming", price: 15000000 },
    { id: 2, name: "Mouse Wireless", price: 250000 },
  ]);
});

// All feature routes
app.use("/auth", authRoutes);
app.use("/threads", threadRoutes);
app.use("/replies", replyRoutes);
app.use("/likes", likeRoutes);
app.use("/follow", followRoutes);
app.use("/users", userRoutes);
app.use("/upload", uploadRoutes);

// ==========================
// 3. ERROR HANDLING
// ==========================

// 404 Handler
app.use((req: Request, res: Response, next: NextFunction) => {
  next(
    new AppError(`Route ${req.method} ${req.originalUrl} tidak ditemukan!`, 404)
  );
});

// Global Error Handler
app.use(globalErrorHandler);

// ==========================
// 4. WEBSOCKET SETUP
// ==========================

// Setup WebSocket server
const io = setupWebSocket(server);
console.log("🔌 WebSocket server initialized");

// ==========================
// 5. SERVER INITIALIZATION & STARTUP
// ==========================

/**
 * Function untuk membuat folder uploads otomatis
 */
const initializeUploadsDir = async (): Promise<void> => {
  try {
    const uploadsDir = path.join(process.cwd(), "uploads");

    // Cek jika folder sudah ada
    await fs.access(uploadsDir);
    console.log(`📁 Uploads directory already exists: ${uploadsDir}`);
  } catch (error: any) {
    // Folder tidak ada, buat baru
    if (error.code === "ENOENT") {
      try {
        const uploadsDir = path.join(process.cwd(), "uploads");
        await fs.mkdir(uploadsDir, { recursive: true });
        console.log(`📁 Created uploads directory: ${uploadsDir}`);
      } catch (mkdirError: any) {
        console.error(
          "❌ Failed to create uploads directory:",
          mkdirError.message
        );
        throw mkdirError;
      }
    } else {
      console.error(
        "❌ Unexpected error checking uploads directory:",
        error.message
      );
      throw error;
    }
  }
};

/**
 * Function utama untuk start server
 */
const startServer = async (): Promise<void> => {
  try {
    // Initialize uploads directory
    await initializeUploadsDir();

    // ✅ GANTI: Gunakan server.listen() bukan app.listen()
    server.listen(PORT, () => {
      console.log(`\n🎉 Server successfully started!`);
      console.log(`✅ Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(`✅ Server URL: http://localhost:${PORT}`);
      console.log(`✅ WebSocket URL: ws://localhost:${PORT}`);
      console.log(`✅ Uploads URL: http://localhost:${PORT}/uploads/`);
      console.log(`\n📋 Available Endpoints:`);
      console.log(`   🔐 Auth: http://localhost:${PORT}/auth`);
      console.log(`   💬 Threads: http://localhost:${PORT}/threads`);
      console.log(`   💬 Replies: http://localhost:${PORT}/replies`);
      console.log(`   ❤️  Likes: http://localhost:${PORT}/likes`);
      console.log(`   👥 Follow: http://localhost:${PORT}/follow`);
      console.log(`   👤 Users: http://localhost:${PORT}/users`);
      console.log(`   📁 Upload: http://localhost:${PORT}/upload`);
      console.log(`   📝 Test: http://localhost:${PORT}/products`);
      console.log(`\n🔌 Real-time features enabled:`);
      console.log(`   📢 Live threads updates`);
      console.log(`   ❤️  Real-time likes`);
      console.log(`   💬 Instant notifications`);
      console.log(`\n🚀 Facebook Clone Backend Ready!`);
    });
  } catch (error: any) {
    console.error("❌ Failed to start server:", error.message);
    process.exit(1);
  }
};

// ==========================
// 6. SAFETY NETS
// ==========================

// Handle uncaught exceptions
process.on("uncaughtException", (error: Error) => {
  console.error("💥 UNCAUGHT EXCEPTION! Shutting down...");
  console.error(error.name, error.message);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason: any, promise: Promise<any>) => {
  console.error("💥 UNHANDLED REJECTION! Shutting down...");
  console.error("Promise:", promise);
  console.error("Reason:", reason);
  process.exit(1);
});

// ==========================
// 7. START THE SERVER
// ==========================

startServer();

export default app;
