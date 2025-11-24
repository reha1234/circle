import prisma from "../config/prisma";
import { AppError } from "../utils/AppError";
import { SocketService } from "../websocket/events";

export class LikeService {
  // LIKE/UNLIKE THREAD
  static async toggleLikeThread(userId: number, threadId: number) {
    // Cek jika thread exists
    const thread = await prisma.threads.findUnique({
      where: { id: threadId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    if (!thread) {
      throw new AppError("Thread not found", 404);
    }

    // Cek jika sudah like
    const existingLike = await prisma.likes.findUnique({
      where: {
        user_id_thread_id: {
          user_id: userId,
          thread_id: threadId,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            full_name: true,
          },
        },
      },
    });

    if (existingLike) {
      // UNLIKE - hapus like
      await prisma.likes.delete({
        where: {
          user_id_thread_id: {
            user_id: userId,
            thread_id: threadId,
          },
        },
      });

      // Get updated likes count
      const likesCount = await prisma.likes.count({
        where: { thread_id: threadId },
      });

      // ✅ Emit WebSocket event untuk unlike
      SocketService.emitThreadUnliked(threadId, userId, likesCount);

      return { liked: false, message: "Thread unliked" };
    } else {
      // LIKE - buat like baru
      const like = await prisma.likes.create({
        data: {
          user_id: userId,
          thread_id: threadId,
          created_by: userId,
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              full_name: true,
            },
          },
          thread: {
            select: {
              id: true,
              content: true,
              created_by: true,
              user: {
                select: {
                  id: true,
                  username: true,
                },
              },
            },
          },
        },
      });

      // Get updated likes count
      const likesCount = await prisma.likes.count({
        where: { thread_id: threadId },
      });

      // ✅ Emit WebSocket event untuk like
      SocketService.emitThreadLiked(threadId, {
        ...like,
        likesCount, // Include likes count dalam payload
      });

      return { liked: true, message: "Thread liked" };
    }
  }

  // CHECK IF USER LIKED THREAD
  static async checkUserLike(userId: number, threadId: number) {
    const like = await prisma.likes.findUnique({
      where: {
        user_id_thread_id: {
          user_id: userId,
          thread_id: threadId,
        },
      },
    });

    return { liked: !!like };
  }

  // GET LIKES COUNT FOR THREAD
  static async getLikesCount(threadId: number) {
    const count = await prisma.likes.count({
      where: { thread_id: threadId },
    });

    return { likesCount: count };
  }

  // GET USERS WHO LIKED THREAD
  static async getThreadLikes(
    threadId: number,
    page: number = 1,
    limit: number = 10
  ) {
    const skip = (page - 1) * limit;

    const likes = await prisma.likes.findMany({
      where: { thread_id: threadId },
      skip,
      take: limit,
      orderBy: { created_at: "desc" },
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

    const total = await prisma.likes.count({
      where: { thread_id: threadId },
    });

    return {
      likes,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalLikes: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };
  }

  // GET USER'S LIKED THREADS
  static async getUserLikedThreads(
    userId: number,
    page: number = 1,
    limit: number = 10
  ) {
    const skip = (page - 1) * limit;

    const likes = await prisma.likes.findMany({
      where: { user_id: userId },
      skip,
      take: limit,
      orderBy: { created_at: "desc" },
      include: {
        thread: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                full_name: true,
                photo_profile: true,
              },
            },
            _count: {
              select: {
                replies: true,
                likes: true,
              },
            },
          },
        },
      },
    });

    const total = await prisma.likes.count({
      where: { user_id: userId },
    });

    // Extract threads dari likes
    const threads = likes.map((like) => like.thread);

    return {
      threads,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalLikes: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };
  }
}
