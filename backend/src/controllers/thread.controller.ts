// BE/src/controllers/thread.controller.ts - UPDATE CREATE THREAD
import { Request, Response } from "express";
import { ThreadService } from "../services/thread.service";
import { AppError } from "../utils/AppError";

export class ThreadController {
  /**
   * CREATE THREAD - Controller untuk buat thread baru (DENGAN MULTER)
   */
  static async createThread(req: Request, res: Response) {
    try {
      console.log("📥 [BE] CreateThread called");
      console.log("📦 [BE] Request body:", req.body);
      console.log("🖼️ [BE] Request file:", req.file);

      // ✅ HANDLE MULTER UPLOAD - DATA DARI MULTER
      const content = req.body.content;
      const image = req.file ? `/uploads/${req.file.filename}` : undefined;
      const userId = req.user!.id;

      console.log("🎯 [BE] Extracted data:", {
        userId,
        content,
        hasImage: !!req.file,
        imagePath: image,
        fullImageUrl: image ? `http://localhost:5000${image}` : "No image",
      });

      // Validasi content
      if (!content || !content.trim()) {
        return res.status(400).json({
          ok: false,
          message: "Content cannot be empty",
        });
      }

      // Panggil service
      const thread = await ThreadService.createThread(userId, content, image);

      console.log("✅ [BE] Thread created successfully:", thread.id);
      console.log("🖼️ [BE] Thread image data:", {
        hasImage: !!thread.image,
        imagePath: thread.image,
        fullImageUrl: thread.image
          ? `http://localhost:5000${thread.image}`
          : "No image",
      });

      res.status(201).json({
        ok: true,
        data: thread,
        message: "Thread created successfully",
      });
    } catch (err: any) {
      console.error("❌ [BE] Thread creation error:", err.message);

      const statusCode = err.statusCode || 400;
      const message = err.message || "Failed to create thread";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // ... (other methods remain the same as your previous version)
  /**
   * GET ALL THREADS - Controller untuk ambil semua thread (feed)
   */
  static async getThreads(req: Request, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await ThreadService.getThreads(page, limit);

      res.json({
        ok: true,
        data: result.threads,
        pagination: result.pagination,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to fetch threads";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  /**
   * GET THREAD BY ID - Controller untuk ambil detail thread
   */
  static async getThreadById(req: Request, res: Response) {
    try {
      const threadId = parseInt(req.params.id);

      if (isNaN(threadId)) {
        throw new AppError("Invalid thread ID", 400);
      }

      const thread = await ThreadService.getThreadById(threadId);

      res.json({
        ok: true,
        data: thread,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to fetch thread";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  /**
   * GET USER'S THREADS - Controller untuk ambil thread user tertentu
   */
  static async getUserThreads(req: Request, res: Response) {
    try {
      const userId = parseInt(req.params.userId);
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      if (isNaN(userId)) {
        throw new AppError("Invalid user ID", 400);
      }

      const result = await ThreadService.getThreadsByUserId(
        userId,
        page,
        limit
      );

      res.json({
        ok: true,
        data: result.threads,
        pagination: result.pagination,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to fetch user threads";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  /**
   * GET MY THREADS - Controller untuk ambil thread user yang login
   */
  static async getMyThreads(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await ThreadService.getThreadsByUserId(
        userId,
        page,
        limit
      );

      res.json({
        ok: true,
        data: result.threads,
        pagination: result.pagination,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to fetch your threads";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  /**
   * UPDATE THREAD - Controller untuk update thread
   */
  static async updateThread(req: Request, res: Response) {
    try {
      const threadId = parseInt(req.params.id);
      const userId = req.user!.id;
      const { content, image } = req.body;

      if (isNaN(threadId)) {
        throw new AppError("Invalid thread ID", 400);
      }

      const updatedThread = await ThreadService.updateThread(
        threadId,
        userId,
        content,
        image
      );

      res.json({
        ok: true,
        data: updatedThread,
        message: "Thread updated successfully",
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 400;
      const message = err.message || "Failed to update thread";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  /**
   * DELETE THREAD - Controller untuk hapus thread
   */
  static async deleteThread(req: Request, res: Response) {
    try {
      const threadId = parseInt(req.params.id);
      const userId = req.user!.id;

      if (isNaN(threadId)) {
        throw new AppError("Invalid thread ID", 400);
      }

      const result = await ThreadService.deleteThread(threadId, userId);

      res.json({
        ok: true,
        data: result,
        message: "Thread deleted successfully",
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 400;
      const message = err.message || "Failed to delete thread";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }
}
