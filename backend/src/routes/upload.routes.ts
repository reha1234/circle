import { Router } from "express";
import { UploadController } from "../controllers/upload.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { uploadSingle, uploadMultiple } from "../middlewares/upload.middleware";

const router = Router();

// PUBLIC ROUTES (jika perlu)
router.get("/file/:filename", UploadController.getFileInfo); // GET /upload/file/abc.jpg

// PROTECTED ROUTES
router.post(
  "/single",
  authenticate,
  uploadSingle("file"),
  UploadController.uploadSingle
); // POST /upload/single
router.post(
  "/multiple",
  authenticate,
  uploadMultiple("files", 5),
  UploadController.uploadMultiple
); // POST /upload/multiple
router.delete("/file/:filename", authenticate, UploadController.deleteFile); // DELETE /upload/file/abc.jpg

export default router;
