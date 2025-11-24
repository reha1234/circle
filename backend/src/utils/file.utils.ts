import fs from "fs/promises";
import path from "path";
import { AppError } from "./AppError";

export class FileUtils {
  // Delete file dari server
  static async deleteFile(filePath: string): Promise<boolean> {
    try {
      await fs.access(filePath);
      await fs.unlink(filePath);
      return true;
    } catch (error) {
      console.warn(`File not found or cannot be deleted: ${filePath}`);
      return false;
    }
  }

  // Delete file by filename (relative path)
  static async deleteFileByFilename(filename: string): Promise<boolean> {
    const filePath = path.join(process.cwd(), "uploads", filename);
    return await this.deleteFile(filePath);
  }

  // Check if file exists
  static async fileExists(filePath: string): Promise<boolean> {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  // Get file URL untuk response - FIX TYPE ERROR
  static getFileUrl(filename: string): string | null {
    if (!filename) return null;
    return `${
      process.env.BASE_URL || "http://localhost:5000"
    }/uploads/${filename}`;
  }

  // Extract filename dari URL - FIX TYPE ERROR
  static getFilenameFromUrl(url: string): string | null {
    if (!url) return null;
    return url.split("/").pop() || null;
  }

  // Validate file type
  static isValidImageType(mimetype: string): boolean {
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/gif",
      "image/webp",
    ];
    return allowedTypes.includes(mimetype);
  }

  // Get file extension
  static getFileExtension(filename: string): string {
    return path.extname(filename).toLowerCase();
  }
}
