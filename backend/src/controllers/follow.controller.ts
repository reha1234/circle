import { Request, Response } from "express";
import { FollowService } from "../services/follow.service";
import { AppError } from "../utils/AppError";

export class FollowController {
  // TOGGLE FOLLOW/UNFOLLOW
  static async toggleFollow(req: Request, res: Response) {
    try {
      const followerId = req.user!.id;
      const followingId = parseInt(req.params.userId);

      if (isNaN(followingId)) {
        throw new AppError("Invalid user ID", 400);
      }

      const result = await FollowService.toggleFollow(followerId, followingId);

      res.json({
        ok: true,
        data: result,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 400;
      const message = err.message || "Failed to toggle follow";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // CHECK FOLLOW STATUS
  static async checkFollowStatus(req: Request, res: Response) {
    try {
      const followerId = req.user!.id;
      const followingId = parseInt(req.params.userId);

      if (isNaN(followingId)) {
        throw new AppError("Invalid user ID", 400);
      }

      const result = await FollowService.checkFollowStatus(
        followerId,
        followingId
      );

      res.json({
        ok: true,
        data: result,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to check follow status";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // GET FOLLOWERS
  static async getFollowers(req: Request, res: Response) {
    try {
      const userId = parseInt(req.params.userId);
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      if (isNaN(userId)) {
        throw new AppError("Invalid user ID", 400);
      }

      const result = await FollowService.getFollowers(userId, page, limit);

      res.json({
        ok: true,
        data: result.followers,
        pagination: result.pagination,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to get followers";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // GET FOLLOWING
  static async getFollowing(req: Request, res: Response) {
    try {
      const userId = parseInt(req.params.userId);
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      if (isNaN(userId)) {
        throw new AppError("Invalid user ID", 400);
      }

      const result = await FollowService.getFollowing(userId, page, limit);

      res.json({
        ok: true,
        data: result.following,
        pagination: result.pagination,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to get following";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // GET FOLLOWERS COUNT
  static async getFollowersCount(req: Request, res: Response) {
    try {
      const userId = parseInt(req.params.userId);

      if (isNaN(userId)) {
        throw new AppError("Invalid user ID", 400);
      }

      const result = await FollowService.getFollowersCount(userId);

      res.json({
        ok: true,
        data: result,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to get followers count";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // GET FOLLOWING COUNT
  static async getFollowingCount(req: Request, res: Response) {
    try {
      const userId = parseInt(req.params.userId);

      if (isNaN(userId)) {
        throw new AppError("Invalid user ID", 400);
      }

      const result = await FollowService.getFollowingCount(userId);

      res.json({
        ok: true,
        data: result,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to get following count";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // GET USER STATS
  static async getUserStats(req: Request, res: Response) {
    try {
      const userId = parseInt(req.params.userId) || req.user!.id;

      const result = await FollowService.getUserStats(userId);

      res.json({
        ok: true,
        data: result,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to get user stats";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // GET SUGGESTED USERS
  static async getSuggestedUsers(req: Request, res: Response) {
    try {
      const currentUserId = req.user!.id;
      const limit = parseInt(req.query.limit as string) || 5;

      const suggestedUsers = await FollowService.getSuggestedUsers(
        currentUserId,
        limit
      );

      res.json({
        ok: true,
        data: suggestedUsers,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to get suggested users";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // GET MY FOLLOWERS (current user)
  static async getMyFollowers(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await FollowService.getFollowers(userId, page, limit);

      res.json({
        ok: true,
        data: result.followers,
        pagination: result.pagination,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to get your followers";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // GET MY FOLLOWING (current user)
  static async getMyFollowing(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await FollowService.getFollowing(userId, page, limit);

      res.json({
        ok: true,
        data: result.following,
        pagination: result.pagination,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to get your following";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }
}
