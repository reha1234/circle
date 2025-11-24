// BE/src/services/thread.service.ts - UPDATE CREATE THREAD
import prisma from "../config/prisma";
import { AppError } from "../utils/AppError";
import { FileUtils } from "../utils/file.utils";
import { SocketService } from "../websocket/events";

export class ThreadService {
  /**
   * CREATE THREAD - Buat thread baru + WebSocket emit
   */
  static async createThread(userId: number, content: string, image?: string) {
    if (!content.trim()) {
      throw new AppError("Content cannot be empty", 400);
    }

    console.log("🖼️ [BE Service] Creating thread with image:", {
      hasImage: !!image,
      imagePath: image,
      fullImageUrl: image ? `http://localhost:5000${image}` : "No image",
    });

    const thread = await prisma.threads.create({
      data: {
        content: content.trim(),
        image,
        created_by: userId,
        number_of_replies: 0,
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
        _count: {
          select: {
            replies: true,
            likes: true,
          },
        },
      },
    });

    console.log("🖼️ [BE Service] Thread created with image data:", {
      threadId: thread.id,
      hasImage: !!thread.image,
      imagePath: thread.image,
      fullImageUrl: thread.image
        ? `http://localhost:5000${thread.image}`
        : "No image",
    });

    // ✅ WEBSOCKET EMIT UNTUK REAL-TIME THREADS
    console.log("📢 [BE] Emitting new_thread event for thread:", thread.id);
    SocketService.emitNewThread(thread);

    return thread;
  }

  // ... (other methods remain exactly the same as your version)
  /**
   * GET ALL THREADS - Ambil semua thread untuk feed
   */
  static async getThreads(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const threads = await prisma.threads.findMany({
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
        _count: {
          select: {
            replies: true,
            likes: true,
          },
        },
      },
    });

    const total = await prisma.threads.count();

    return {
      threads,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalThreads: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };
  }

  /**
   * GET THREAD BY ID - Ambil detail thread berdasarkan ID
   */
  static async getThreadById(threadId: number) {
    const thread = await prisma.threads.findUnique({
      where: { id: threadId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            full_name: true,
            photo_profile: true,
            bio: true,
          },
        },
        replies: {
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
          orderBy: { created_at: "asc" },
        },
        likes: {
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
        _count: {
          select: {
            replies: true,
            likes: true,
          },
        },
      },
    });

    if (!thread) {
      throw new AppError("Thread not found", 404);
    }

    return thread;
  }

  /**
   * GET THREADS BY USER ID - Ambil thread berdasarkan user ID
   */
  static async getThreadsByUserId(
    userId: number,
    page: number = 1,
    limit: number = 10
  ) {
    const skip = (page - 1) * limit;

    const threads = await prisma.threads.findMany({
      where: { created_by: userId },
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
        _count: {
          select: {
            replies: true,
            likes: true,
          },
        },
      },
    });

    const total = await prisma.threads.count({
      where: { created_by: userId },
    });

    return {
      threads,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalThreads: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };
  }

  /**
   * UPDATE THREAD - Update thread (hanya pemilik yang bisa)
   */
  static async updateThread(
    threadId: number,
    userId: number,
    content: string,
    image?: string
  ) {
    // Cek ownership
    const existingThread = await prisma.threads.findFirst({
      where: { id: threadId, created_by: userId },
    });

    if (!existingThread) {
      throw new AppError("Thread not found or you don't have permission", 404);
    }

    // Jika ada image baru dan ada image lama, delete image lama
    if (image && existingThread.image) {
      const oldFilename = FileUtils.getFilenameFromUrl(existingThread.image);
      if (oldFilename) {
        await FileUtils.deleteFileByFilename(oldFilename);
      }
    }

    // Jika image adalah null (delete image) dan ada image lama
    if (image === null && existingThread.image) {
      const oldFilename = FileUtils.getFilenameFromUrl(existingThread.image);
      if (oldFilename) {
        await FileUtils.deleteFileByFilename(oldFilename);
      }
    }

    const updatedThread = await prisma.threads.update({
      where: { id: threadId },
      data: {
        content: content.trim(),
        image: image !== undefined ? image : existingThread.image,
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
        _count: {
          select: {
            replies: true,
            likes: true,
          },
        },
      },
    });

    return updatedThread;
  }

  /**
   * DELETE THREAD - Hapus thread (hanya pemilik yang bisa)
   */
  static async deleteThread(threadId: number, userId: number) {
    // Cek ownership
    const existingThread = await prisma.threads.findFirst({
      where: { id: threadId, created_by: userId },
    });

    if (!existingThread) {
      throw new AppError("Thread not found or you don't have permission", 404);
    }

    // Delete associated image jika ada
    if (existingThread.image) {
      const filename = FileUtils.getFilenameFromUrl(existingThread.image);
      if (filename) {
        await FileUtils.deleteFileByFilename(filename);
      }
    }

    await prisma.threads.delete({
      where: { id: threadId },
    });

    return { message: "Thread deleted successfully" };
  }
}
