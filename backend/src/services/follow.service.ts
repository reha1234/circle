import prisma from "../config/prisma";
import { AppError } from "../utils/AppError";

export class FollowService {
  // FOLLOW/UNFOLLOW USER
  static async toggleFollow(followerId: number, followingId: number) {
    // Cek jika user mencoba follow diri sendiri
    if (followerId === followingId) {
      throw new AppError("You cannot follow yourself", 400);
    }

    // Cek jika user yang di-follow exists
    const userToFollow = await prisma.users.findUnique({
      where: { id: followingId },
    });

    if (!userToFollow) {
      throw new AppError("User to follow not found", 404);
    }

    // Cek jika sudah follow
    const existingFollow = await prisma.following.findUnique({
      where: {
        following_id_follower_id: {
          following_id: followingId,
          follower_id: followerId,
        },
      },
    });

    if (existingFollow) {
      // UNFOLLOW - hapus follow relationship
      await prisma.following.delete({
        where: {
          following_id_follower_id: {
            following_id: followingId,
            follower_id: followerId,
          },
        },
      });

      return { following: false, message: "Unfollowed successfully" };
    } else {
      // FOLLOW - buat follow relationship
      await prisma.following.create({
        data: {
          following_id: followingId,
          follower_id: followerId,
        },
      });

      return { following: true, message: "Followed successfully" };
    }
  }

  // CHECK FOLLOW STATUS
  static async checkFollowStatus(followerId: number, followingId: number) {
    if (followerId === followingId) {
      return { following: false, isSelf: true };
    }

    const follow = await prisma.following.findUnique({
      where: {
        following_id_follower_id: {
          following_id: followingId,
          follower_id: followerId,
        },
      },
    });

    return { following: !!follow, isSelf: false };
  }

  // GET FOLLOWERS (users who follow me)
  static async getFollowers(
    userId: number,
    page: number = 1,
    limit: number = 10
  ) {
    const skip = (page - 1) * limit;

    const followers = await prisma.following.findMany({
      where: { following_id: userId }, // User yang di-follow (target user)
      skip,
      take: limit,
      orderBy: { created_at: "desc" },
      include: {
        follower: {
          select: {
            id: true,
            username: true,
            full_name: true,
            photo_profile: true,
            bio: true,
          },
        },
      },
    });

    const total = await prisma.following.count({
      where: { following_id: userId },
    });

    // Extract user data dari followers
    const users = followers.map((follow) => follow.follower);

    return {
      followers: users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalFollowers: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };
  }

  // GET FOLLOWING (users that I follow)
  static async getFollowing(
    userId: number,
    page: number = 1,
    limit: number = 10
  ) {
    const skip = (page - 1) * limit;

    const following = await prisma.following.findMany({
      where: { follower_id: userId }, // User yang melakukan follow (current user)
      skip,
      take: limit,
      orderBy: { created_at: "desc" },
      include: {
        following: {
          select: {
            id: true,
            username: true,
            full_name: true,
            photo_profile: true,
            bio: true,
          },
        },
      },
    });

    const total = await prisma.following.count({
      where: { follower_id: userId },
    });

    // Extract user data dari following
    const users = following.map((follow) => follow.following);

    return {
      following: users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalFollowing: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };
  }

  // GET FOLLOWERS COUNT
  static async getFollowersCount(userId: number) {
    const count = await prisma.following.count({
      where: { following_id: userId },
    });

    return { followersCount: count };
  }

  // GET FOLLOWING COUNT
  static async getFollowingCount(userId: number) {
    const count = await prisma.following.count({
      where: { follower_id: userId },
    });

    return { followingCount: count };
  }

  // GET USER STATS (followers, following, threads count)
  static async getUserStats(userId: number) {
    const [followersCount, followingCount, threadsCount] = await Promise.all([
      prisma.following.count({ where: { following_id: userId } }),
      prisma.following.count({ where: { follower_id: userId } }),
      prisma.threads.count({ where: { created_by: userId } }),
    ]);

    return {
      followersCount,
      followingCount,
      threadsCount,
    };
  }

  // GET SUGGESTED USERS TO FOLLOW (excluding already followed and self)
  static async getSuggestedUsers(currentUserId: number, limit: number = 5) {
    // Get users that current user is NOT following and NOT self
    const suggestedUsers = await prisma.users.findMany({
      where: {
        AND: [
          { id: { not: currentUserId } },
          {
            NOT: {
              followers: {
                some: {
                  follower_id: currentUserId,
                },
              },
            },
          },
        ],
      },
      take: limit,
      select: {
        id: true,
        username: true,
        full_name: true,
        photo_profile: true,
        bio: true,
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

    return suggestedUsers;
  }
}
