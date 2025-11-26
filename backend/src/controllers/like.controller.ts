// controllers/like.controller.ts - FIXED VERSION
import { Request, Response } from "express";
import { LikeService } from "../services/like.service";
import { AppError } from "../utils/AppError";
import { emitToThread, emitToFeed } from "../websocket/socket";

export class LikeController {
  // TOGGLE LIKE/UNLIKE - DIPERBAIKI DENGAN SOCKET ID EXCLUSION
  static async toggleLike(req: Request, res: Response) {
    try {
      const threadId = parseInt(req.params.threadId);
      const userId = req.user!.id;

      if (isNaN(threadId)) {
        throw new AppError("Invalid thread ID", 400);
      }

      console.log(
        `🔄 [LikeController] Toggle like for thread ${threadId} by user ${userId}`
      );

      const result = await LikeService.toggleLikeThread(userId, threadId);

      // ⭐ GET UPDATED LIKES COUNT untuk socket events
      const likesCountData = await LikeService.getLikesCount(threadId);
      const likesCount = likesCountData.likesCount;

      // User data untuk socket events
      const userData = {
        id: req.user!.id,
        username: req.user!.username,
        full_name: (req.user as any).full_name,
        photo_profile: (req.user as any).photo_profile,
      };

      // ⭐ GET CLIENT SOCKET ID dari header
      const clientSocketId = req.headers["socket-id"] as string;

      console.log(`🔌 [LikeController] Client Socket ID: ${clientSocketId}`);

      if (result.liked) {
        // Like created
        console.log(
          `❤️ [LikeController] User ${userId} liked thread ${threadId}, emitting events...`
        );

        // Kirim event ke thread room (EXCLUDE user yang trigger)
        emitToThread(
          threadId,
          "thread_liked",
          {
            threadId,
            user: userData,
            likesCount: likesCount,
          },
          clientSocketId
        ); // ⭐ EXCLUDE SOCKET ID

        // Kirim event ke feed room (EXCLUDE user yang trigger)
        emitToFeed(
          "thread_liked",
          {
            threadId,
            user: userData,
            likesCount: likesCount,
          },
          clientSocketId
        ); // ⭐ EXCLUDE SOCKET ID
      } else {
        // Like removed
        console.log(
          `💔 [LikeController] User ${userId} unliked thread ${threadId}, emitting events...`
        );

        // Kirim event ke thread room (EXCLUDE user yang trigger)
        emitToThread(
          threadId,
          "thread_unliked",
          {
            threadId,
            user: userData,
            likesCount: likesCount,
          },
          clientSocketId
        ); // ⭐ EXCLUDE SOCKET ID

        // Kirim event ke feed room (EXCLUDE user yang trigger)
        emitToFeed(
          "thread_unliked",
          {
            threadId,
            user: userData,
            likesCount: likesCount,
          },
          clientSocketId
        ); // ⭐ EXCLUDE SOCKET ID
      }

      res.json({
        ok: true,
        data: result,
      });
    } catch (err: any) {
      console.error("❌ [LikeController] Error:", err);
      const statusCode = err.statusCode || 400;
      const message = err.message || "Failed to toggle like";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // CHECK USER LIKE STATUS
  static async checkLike(req: Request, res: Response) {
    try {
      const threadId = parseInt(req.params.threadId);
      const userId = req.user!.id;

      if (isNaN(threadId)) {
        throw new AppError("Invalid thread ID", 400);
      }

      const result = await LikeService.checkUserLike(userId, threadId);

      res.json({
        ok: true,
        data: result,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to check like status";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // GET LIKES COUNT
  static async getLikesCount(req: Request, res: Response) {
    try {
      const threadId = parseInt(req.params.threadId);

      if (isNaN(threadId)) {
        throw new AppError("Invalid thread ID", 400);
      }

      const result = await LikeService.getLikesCount(threadId);

      res.json({
        ok: true,
        data: result,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to get likes count";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // GET THREAD LIKES (Users who liked)
  static async getThreadLikes(req: Request, res: Response) {
    try {
      const threadId = parseInt(req.params.threadId);
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      if (isNaN(threadId)) {
        throw new AppError("Invalid thread ID", 400);
      }

      const result = await LikeService.getThreadLikes(threadId, page, limit);

      res.json({
        ok: true,
        data: result.likes,
        pagination: result.pagination,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to get thread likes";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // GET USER'S LIKED THREADS
  static async getUserLikedThreads(req: Request, res: Response) {
    try {
      const userId = parseInt(req.params.userId) || req.user!.id;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await LikeService.getUserLikedThreads(userId, page, limit);

      res.json({
        ok: true,
        data: result.threads,
        pagination: result.pagination,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to get liked threads";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }
}
