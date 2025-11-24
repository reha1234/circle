import { Request, Response } from "express";
import { ReplyService } from "../services/reply.service";
import { AppError } from "../utils/AppError";

export class ReplyController {
  // CREATE REPLY
  static async createReply(req: Request, res: Response) {
    try {
      console.log("📥 [BE] CreateReply called");
      console.log("📦 [BE] Request body:", req.body);
      console.log("👤 [BE] User ID:", req.user!.id);
      console.log("🧵 [BE] Thread ID from params:", req.params.threadId);

      const { content, image } = req.body;
      const threadId = parseInt(req.params.threadId);
      const userId = req.user!.id;

      if (isNaN(threadId)) {
        throw new AppError("Invalid thread ID", 400);
      }

      console.log("🎯 [BE] Creating reply with:", {
        userId,
        threadId,
        content,
        hasImage: !!image,
      });

      const reply = await ReplyService.createReply(
        userId,
        threadId,
        content,
        image
      );

      console.log("✅ [BE] Reply created successfully:", reply.id);

      res.status(201).json({
        ok: true,
        data: reply,
        message: "Reply created successfully",
      });
    } catch (err: any) {
      console.error("❌ [BE] Reply creation error:", err.message);

      const statusCode = err.statusCode || 400;
      const message = err.message || "Failed to create reply";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // GET REPLIES BY THREAD
  static async getRepliesByThread(req: Request, res: Response) {
    try {
      const threadId = parseInt(req.params.threadId);
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      if (isNaN(threadId)) {
        throw new AppError("Invalid thread ID", 400);
      }

      const result = await ReplyService.getRepliesByThreadId(
        threadId,
        page,
        limit
      );

      res.json({
        ok: true,
        data: result.replies,
        pagination: result.pagination,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to fetch replies";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // UPDATE REPLY
  static async updateReply(req: Request, res: Response) {
    try {
      const replyId = parseInt(req.params.replyId);
      const userId = req.user!.id;
      const { content, image } = req.body;

      if (isNaN(replyId)) {
        throw new AppError("Invalid reply ID", 400);
      }

      const updatedReply = await ReplyService.updateReply(
        replyId,
        userId,
        content,
        image
      );

      res.json({
        ok: true,
        data: updatedReply,
        message: "Reply updated successfully",
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 400;
      const message = err.message || "Failed to update reply";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // DELETE REPLY
  static async deleteReply(req: Request, res: Response) {
    try {
      const replyId = parseInt(req.params.replyId);
      const userId = req.user!.id;

      if (isNaN(replyId)) {
        throw new AppError("Invalid reply ID", 400);
      }

      const result = await ReplyService.deleteReply(replyId, userId);

      res.json({
        ok: true,
        data: result,
        message: "Reply deleted successfully",
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 400;
      const message = err.message || "Failed to delete reply";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }
}
