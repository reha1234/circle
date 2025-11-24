import { Request, Response } from "express";
import fs from "fs/promises";
import path from "path";
import { FileUtils } from "../utils/file.utils";
import { AppError } from "../utils/AppError";

export class UploadController {
  // UPLOAD SINGLE FILE
  static async uploadSingle(req: Request, res: Response) {
    try {
      if (!req.file) {
        throw new AppError("No file uploaded", 400);
      }

      const fileUrl = FileUtils.getFileUrl(req.file.filename);

      res.json({
        ok: true,
        data: {
          filename: req.file.filename,
          originalName: req.file.originalname,
          size: req.file.size,
          mimetype: req.file.mimetype,
          url: fileUrl,
        },
        message: "File uploaded successfully",
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to upload file";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // UPLOAD MULTIPLE FILES
  static async uploadMultiple(req: Request, res: Response) {
    try {
      if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
        throw new AppError("No files uploaded", 400);
      }

      const files = (req.files as Express.Multer.File[]).map((file) => ({
        filename: file.filename,
        originalName: file.originalname,
        size: file.size,
        mimetype: file.mimetype,
        url: FileUtils.getFileUrl(file.filename),
      }));

      res.json({
        ok: true,
        data: files,
        message: `${files.length} files uploaded successfully`,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to upload files";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // DELETE FILE
  static async deleteFile(req: Request, res: Response) {
    try {
      const { filename } = req.params;

      if (!filename) {
        throw new AppError("Filename is required", 400);
      }

      const deleted = await FileUtils.deleteFileByFilename(filename);

      if (!deleted) {
        throw new AppError("File not found", 404);
      }

      res.json({
        ok: true,
        message: "File deleted successfully",
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to delete file";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }

  // GET FILE INFO - FIX IMPORT ERRORS
  static async getFileInfo(req: Request, res: Response) {
    try {
      const { filename } = req.params;

      if (!filename) {
        throw new AppError("Filename is required", 400);
      }

      // FIX: Gunakan process.cwd() untuk dapat root directory
      const filePath = path.join(process.cwd(), "uploads", filename);
      const exists = await FileUtils.fileExists(filePath);

      if (!exists) {
        throw new AppError("File not found", 404);
      }

      const stats = await fs.stat(filePath);

      res.json({
        ok: true,
        data: {
          filename,
          url: FileUtils.getFileUrl(filename),
          size: stats.size,
          createdAt: stats.birthtime,
          modifiedAt: stats.mtime,
        },
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message = err.message || "Failed to get file info";

      res.status(statusCode).json({
        ok: false,
        message,
        status: err.status || "error",
      });
    }
  }
}
