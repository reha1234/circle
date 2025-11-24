// BE/src/routes/thread.routes.ts - UPDATE INI
import { Router } from "express";
import { ThreadController } from "../controllers/thread.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { upload } from "../middlewares/upload.middleware"; // ✅ IMPORT UPLOAD

const router = Router();

// ✅ CREATE THREAD DENGAN UPLOAD MIDDLEWARE
router.post(
  "/",
  authenticate,
  upload.single("image"), // ✅ TAMBAH INI - PENTING!
  ThreadController.createThread
);

// Routes lainnya TETAP SAMA
router.get("/", ThreadController.getThreads);
router.get("/my", authenticate, ThreadController.getMyThreads);
router.get("/user/:userId", ThreadController.getUserThreads);
router.get("/:id", ThreadController.getThreadById);
router.put("/:id", authenticate, ThreadController.updateThread);
router.delete("/:id", authenticate, ThreadController.deleteThread);

export default router;
