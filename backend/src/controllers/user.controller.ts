import { Request, Response } from "express";
import { UserService } from "../services/user.service";
import { AppError } from "../utils/AppError";
import { FileUtils } from "../utils/file.utils";

export class UserController {
  // GET USER PROFILE BY ID
  static async getUserProfile(req: Request, res: Response) {
    try {
      const userId = parseInt(req.params.userId);

      if (isNaN(userId)) {
        throw new AppError("Invalid user ID", 400);
      }

      const user = await UserService.getUserProfile(userId);

      res.json({
        ok: true,
        data: user,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to get user profile";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // GET USER PROFILE BY USERNAME
  static async getUserProfileByUsername(req: Request, res: Response) {
    try {
      const { username } = req.params;

      if (!username) {
        throw new AppError("Username is required", 400);
      }

      const user = await UserService.getUserProfileByUsername(username);

      res.json({
        ok: true,
        data: user,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to get user profile";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // GET MY PROFILE (current user)
  static async getMyProfile(req: Request, res: Response) {
    try {
      const userId = req.user!.id;

      const user = await UserService.getUserProfile(userId);

      res.json({
        ok: true,
        data: user,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to get your profile";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // UPDATE MY PROFILE dengan file upload support
  static async updateMyProfile(req: Request, res: Response) {
    try {
      const userId = req.user!.id;

      console.log("📦 [BACKEND] Received FormData:", req.body);
      console.log("📁 [BACKEND] Received file:", req.file);

      // Handle FormData fields
      const { full_name, bio } = req.body;
      let photo_profile = null;

      // Handle uploaded file
      if (req.file) {
        // Generate URL untuk file yang diupload
        photo_profile = `/uploads/${req.file.filename}`;
        console.log("🖼️ [BACKEND] New photo profile:", photo_profile);
      }

      // Validasi input
      if (full_name && full_name.trim().length === 0) {
        throw new AppError("Full name cannot be empty", 400);
      }

      const updatedUser = await UserService.updateUserProfile(userId, {
        full_name: full_name?.trim(),
        bio: bio?.trim(),
        photo_profile,
      });

      res.json({
        ok: true,
        data: updatedUser,
        message: "Profile updated successfully",
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 400;
      const message = err.message || "Failed to update profile";

      // Delete file jika upload gagal
      if (req.file) {
        await FileUtils.deleteFileByFilename(req.file.filename);
      }

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // CHANGE PASSWORD
  static async changePassword(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        throw new AppError(
          "Current password and new password are required",
          400
        );
      }

      const result = await UserService.changePassword(
        userId,
        currentPassword,
        newPassword
      );

      res.json({
        ok: true,
        data: result,
        message: "Password changed successfully",
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 400;
      const message = err.message || "Failed to change password";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // SEARCH USERS
  static async searchUsers(req: Request, res: Response) {
    try {
      const { q: query } = req.query;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      if (!query || typeof query !== "string") {
        throw new AppError("Search query is required", 400);
      }

      const result = await UserService.searchUsers(query, page, limit);

      res.json({
        ok: true,
        data: result.users,
        pagination: result.pagination,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to search users";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // GET USER ACTIVITY
  static async getUserActivity(req: Request, res: Response) {
    try {
      const userId = parseInt(req.params.userId) || req.user!.id;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      if (isNaN(userId)) {
        throw new AppError("Invalid user ID", 400);
      }

      const result = await UserService.getUserActivity(userId, page, limit);

      res.json({
        ok: true,
        data: result.activities,
        pagination: result.pagination,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to get user activity";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // GET MY ACTIVITY
  static async getMyActivity(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await UserService.getUserActivity(userId, page, limit);

      res.json({
        ok: true,
        data: result.activities,
        pagination: result.pagination,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to get your activity";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // CHECK USERNAME AVAILABILITY
  static async checkUsernameAvailability(req: Request, res: Response) {
    try {
      const { username } = req.query;
      const currentUserId = req.user?.id;

      if (!username || typeof username !== "string") {
        throw new AppError("Username is required", 400);
      }

      const result = await UserService.checkUsernameAvailability(
        username,
        currentUserId
      );

      res.json({
        ok: true,
        data: result,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to check username availability";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // CHECK EMAIL AVAILABILITY
  static async checkEmailAvailability(req: Request, res: Response) {
    try {
      const { email } = req.query;
      const currentUserId = req.user?.id;

      if (!email || typeof email !== "string") {
        throw new AppError("Email is required", 400);
      }

      const result = await UserService.checkEmailAvailability(
        email,
        currentUserId
      );

      res.json({
        ok: true,
        data: result,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to check email availability";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }
}
