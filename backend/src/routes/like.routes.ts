import { Router } from "express";
import { LikeController } from "../controllers/like.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

// PUBLIC ROUTES
router.get("/thread/:threadId/count", LikeController.getLikesCount); // GET /likes/thread/1/count
router.get("/thread/:threadId/users", LikeController.getThreadLikes); // GET /likes/thread/1/users
router.get("/user/:userId/threads", LikeController.getUserLikedThreads); // GET /likes/user/1/threads

// PROTECTED ROUTES
router.post(
  "/thread/:threadId/toggle",
  authenticate,
  LikeController.toggleLike
); // POST /likes/thread/1/toggle
router.get("/thread/:threadId/check", authenticate, LikeController.checkLike); // GET /likes/thread/1/check
router.get(
  "/profile/liked-threads",
  authenticate,
  LikeController.getUserLikedThreads
); // GET /likes/profile/liked-threads

export default router;
