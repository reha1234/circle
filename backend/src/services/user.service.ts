import prisma from "../config/prisma";
import { AppError } from "../utils/AppError";
import { hashPassword, comparePassword } from "../utils/bcrypt";
import { FileUtils } from "../utils/file.utils";

export class UserService {
  // GET USER PROFILE BY ID
  static async getUserProfile(userId: number) {
    const user = await prisma.users.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        full_name: true,
        email: true,
        photo_profile: true,
        bio: true,
        created_at: true,
        updated_at: true,
        _count: {
          select: {
            threads: true,
            followers: true,
            following: true,
          },
        },
      },
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    return user;
  }

  // GET USER PROFILE BY USERNAME
  static async getUserProfileByUsername(username: string) {
    const user = await prisma.users.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        full_name: true,
        email: true,
        photo_profile: true,
        bio: true,
        created_at: true,
        updated_at: true,
        _count: {
          select: {
            threads: true,
            followers: true,
            following: true,
          },
        },
      },
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    return user;
  }

  // UPDATE USER PROFILE dengan file handling
  static async updateUserProfile(
    userId: number,
    updateData: {
      full_name?: string;
      bio?: string;
      photo_profile?: string | null;
    }
  ) {
    const { full_name, bio, photo_profile } = updateData;

    // Cek jika user exists
    const existingUser = await prisma.users.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      throw new AppError("User not found", 404);
    }

    console.log("🔄 [SERVICE] Updating profile:", {
      userId,
      full_name,
      bio,
      photo_profile,
      hasExistingPhoto: !!existingUser.photo_profile,
    });

    // Jika ada photo_profile baru dan ada photo_profile lama, delete yang lama
    if (photo_profile && existingUser.photo_profile) {
      const oldFilename = FileUtils.getFilenameFromUrl(
        existingUser.photo_profile
      );
      if (oldFilename) {
        console.log("🗑️ [SERVICE] Deleting old photo:", oldFilename);
        await FileUtils.deleteFileByFilename(oldFilename);
      }
    }

    // Jika photo_profile adalah null (remove photo) dan ada photo lama
    if (photo_profile === null && existingUser.photo_profile) {
      const oldFilename = FileUtils.getFilenameFromUrl(
        existingUser.photo_profile
      );
      if (oldFilename) {
        console.log("🗑️ [SERVICE] Removing photo, deleting:", oldFilename);
        await FileUtils.deleteFileByFilename(oldFilename);
      }
    }

    const updatedUser = await prisma.users.update({
      where: { id: userId },
      data: {
        ...(full_name !== undefined && { full_name: full_name.trim() }),
        ...(bio !== undefined && { bio: bio.trim() }),
        ...(photo_profile !== undefined && { photo_profile }),
        updated_by: userId,
      },
      select: {
        id: true,
        username: true,
        full_name: true,
        email: true,
        photo_profile: true,
        bio: true,
        created_at: true,
        updated_at: true,
        _count: {
          select: {
            threads: true,
            followers: true,
            following: true,
          },
        },
      },
    });

    console.log("✅ [SERVICE] Profile updated successfully");
    return updatedUser;
  }

  // CHANGE PASSWORD
  static async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string
  ) {
    // Validasi new password
    if (newPassword.length < 6) {
      throw new AppError("New password must be at least 6 characters", 400);
    }

    // Get user dengan password
    const user = await prisma.users.findUnique({
      where: { id: userId },
      select: {
        id: true,
        password: true,
      },
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    // Verify current password
    const isCurrentPasswordValid = await comparePassword(
      currentPassword,
      user.password
    );
    if (!isCurrentPasswordValid) {
      throw new AppError("Current password is incorrect", 400);
    }

    // Hash new password
    const hashedNewPassword = await hashPassword(newPassword);

    // Update password
    await prisma.users.update({
      where: { id: userId },
      data: {
        password: hashedNewPassword,
        updated_by: userId,
      },
    });

    return { message: "Password changed successfully" };
  }

  // SEARCH USERS
  static async searchUsers(
    query: string,
    page: number = 1,
    limit: number = 10
  ) {
    const skip = (page - 1) * limit;

    const users = await prisma.users.findMany({
      where: {
        OR: [
          { username: { contains: query, mode: "insensitive" } },
          { full_name: { contains: query, mode: "insensitive" } },
          { email: { contains: query, mode: "insensitive" } },
        ],
      },
      skip,
      take: limit,
      select: {
        id: true,
        username: true,
        full_name: true,
        email: true,
        photo_profile: true,
        bio: true,
        created_at: true,
        _count: {
          select: {
            followers: true,
            threads: true,
          },
        },
      },
      orderBy: {
        followers: {
          _count: "desc",
        },
      },
    });

    const total = await prisma.users.count({
      where: {
        OR: [
          { username: { contains: query, mode: "insensitive" } },
          { full_name: { contains: query, mode: "insensitive" } },
          { email: { contains: query, mode: "insensitive" } },
        ],
      },
    });

    return {
      users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalUsers: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };
  }

  // GET USER ACTIVITY (threads + replies)
  static async getUserActivity(
    userId: number,
    page: number = 1,
    limit: number = 10
  ) {
    const skip = (page - 1) * limit;

    // Get threads
    const threads = await prisma.threads.findMany({
      where: { created_by: userId },
      skip: Math.floor(skip / 2), // Split antara threads dan replies
      take: Math.floor(limit / 2),
      orderBy: { created_at: "desc" },
      include: {
        _count: {
          select: {
            replies: true,
            likes: true,
          },
        },
      },
    });

    // Get replies
    const replies = await prisma.replies.findMany({
      where: { user_id: userId },
      skip: Math.floor(skip / 2),
      take: Math.floor(limit / 2),
      orderBy: { created_at: "desc" },
      include: {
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

    // Combine dan sort by date
    const activities = [
      ...threads.map((thread) => ({
        type: "thread" as const,
        id: thread.id,
        content: thread.content,
        image: thread.image,
        created_at: thread.created_at,
        data: thread,
      })),
      ...replies.map((reply) => ({
        type: "reply" as const,
        id: reply.id,
        content: reply.content,
        image: reply.image,
        created_at: reply.created_at,
        data: reply,
      })),
    ]
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      .slice(0, limit);

    const totalThreads = await prisma.threads.count({
      where: { created_by: userId },
    });
    const totalReplies = await prisma.replies.count({
      where: { user_id: userId },
    });
    const totalActivities = totalThreads + totalReplies;

    return {
      activities,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalActivities / limit),
        totalActivities,
        hasNext: page < Math.ceil(totalActivities / limit),
        hasPrev: page > 1,
      },
    };
  }

  // CHECK USERNAME AVAILABILITY
  static async checkUsernameAvailability(
    username: string,
    currentUserId?: number
  ) {
    const existingUser = await prisma.users.findFirst({
      where: {
        username,
        ...(currentUserId && { id: { not: currentUserId } }), // Exclude current user jika ada
      },
    });

    return { available: !existingUser };
  }

  // CHECK EMAIL AVAILABILITY
  static async checkEmailAvailability(email: string, currentUserId?: number) {
    const existingUser = await prisma.users.findFirst({
      where: {
        email,
        ...(currentUserId && { id: { not: currentUserId } }), // Exclude current user jika ada
      },
    });

    return { available: !existingUser };
  }
}
