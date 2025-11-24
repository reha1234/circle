import prisma from "../config/prisma";
import { AppError } from "../utils/AppError";
import { SocketService } from "../websocket/events";

export class ReplyService {
  // CREATE REPLY
  static async createReply(
    userId: number,
    threadId: number,
    content: string,
    image?: string
  ) {
    if (!content.trim()) {
      throw new AppError("Content cannot be empty", 400);
    }

    // Cek thread exists
    const thread = await prisma.threads.findUnique({
      where: { id: threadId },
    });

    if (!thread) {
      throw new AppError("Thread not found", 404);
    }

    const reply = await prisma.replies.create({
      data: {
        user_id: userId,
        thread_id: threadId,
        content: content.trim(),
        image,
        created_by: userId,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            full_name: true,
            photo_profile: true,
          },
        },
        thread: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                full_name: true,
              },
            },
          },
        },
      },
    });

    // Update jumlah reply
    await prisma.threads.update({
      where: { id: threadId },
      data: {
        number_of_replies: { increment: 1 },
      },
    });

    // Emit websocket
    console.log("📢 [BE] Emitting new_reply event for thread:", threadId);
    SocketService.emitNewReply(threadId, reply);

    return reply;
  }

  // DELETE REPLY (Versi Final, cuma 1)
  static async deleteReply(replyId: number, userId: number) {
    const existingReply = await prisma.replies.findFirst({
      where: { id: replyId, user_id: userId },
    });

    if (!existingReply) {
      throw new AppError("Reply not found or you don't have permission", 404);
    }

    // Kurangi jumlah reply
    await prisma.threads.update({
      where: { id: existingReply.thread_id },
      data: {
        number_of_replies: { decrement: 1 },
      },
    });

    await prisma.replies.delete({
      where: { id: replyId },
    });

    // Emit WebSocket reply deleted
    SocketService.emitReplyDeleted(existingReply.thread_id, replyId);

    return { message: "Reply deleted successfully" };
  }

  // GET REPLIES BY THREAD ID
  static async getRepliesByThreadId(
    threadId: number,
    page: number = 1,
    limit: number = 25
  ) {
    const skip = (page - 1) * limit;

    const thread = await prisma.threads.findUnique({
      where: { id: threadId },
    });

    if (!thread) {
      throw new AppError("Thread not found", 404);
    }

    const replies = await prisma.replies.findMany({
      where: { thread_id: threadId },
      skip,
      take: limit,
      orderBy: { created_at: "asc" },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            full_name: true,
            photo_profile: true,
          },
        },
      },
    });

    const total = await prisma.replies.count({
      where: { thread_id: threadId },
    });

    return {
      replies,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalReplies: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };
  }

  // UPDATE REPLY
  static async updateReply(
    replyId: number,
    userId: number,
    content: string,
    image?: string
  ) {
    const existingReply = await prisma.replies.findFirst({
      where: { id: replyId, user_id: userId },
    });

    if (!existingReply) {
      throw new AppError("Reply not found or you don't have permission", 404);
    }

    if (!content.trim()) {
      throw new AppError("Content cannot be empty", 400);
    }

    const updatedReply = await prisma.replies.update({
      where: { id: replyId },
      data: {
        content: content.trim(),
        image: image !== undefined ? image : existingReply.image,
        updated_by: userId,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            full_name: true,
            photo_profile: true,
          },
        },
      },
    });

    return updatedReply;
  }
}
