// routes/like.routes.ts - UPDATE DENGAN MIDDLEWARE
import { Router } from "express";
import { LikeController } from "../controllers/like.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { captureSocketId } from "../middlewares/socket.middleware";

const router = Router();

// PUBLIC ROUTES
router.get("/thread/:threadId/count", LikeController.getLikesCount);
router.get("/thread/:threadId/users", LikeController.getThreadLikes);
router.get("/user/:userId/threads", LikeController.getUserLikedThreads);

// PROTECTED ROUTES
router.post(
  "/thread/:threadId/toggle",
  authenticate,
  captureSocketId, // ⭐ TAMBAH MIDDLEWARE INI
  LikeController.toggleLike
);
router.get("/thread/:threadId/check", authenticate, LikeController.checkLike);
router.get(
  "/profile/liked-threads",
  authenticate,
  LikeController.getUserLikedThreads
);

export default router;
