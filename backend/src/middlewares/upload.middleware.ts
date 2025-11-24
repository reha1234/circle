// BE/src/middlewares/upload.middleware.ts - SUDAH BAGUS, TETAP PAKAI
import multer from "multer";
import path from "path";
import { Request } from "express";
import { AppError } from "../utils/AppError";

// Konfigurasi storage - FIX path untuk uploads di root
const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb) => {
    cb(null, "uploads/"); // Folder di root project
  },
  filename: (req: Request, file: Express.Multer.File, cb) => {
    // Format: timestamp-randomNumber-originalName
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const filename = file.fieldname + "-" + uniqueSuffix + ext;
    cb(null, filename);
  },
});

// Filter file type
const fileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase()
  );
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(
      new AppError(
        "Only image files are allowed (JPEG, JPG, PNG, GIF, WEBP)",
        400
      )
    );
  }
};

// Multer configuration
export const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size
  },
  fileFilter: fileFilter,
});

// Middleware khusus untuk single file
export const uploadSingle = (fieldName: string) => {
  return upload.single(fieldName);
};

// Middleware khusus untuk multiple files
export const uploadMultiple = (fieldName: string, maxCount: number = 5) => {
  return upload.array(fieldName, maxCount);
};

// Export instance multer untuk custom usage
export { multer };
