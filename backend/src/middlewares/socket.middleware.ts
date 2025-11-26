// middlewares/socket.middleware.ts - BUAT FILE BARU
import { Request, Response, NextFunction } from "express";

export const captureSocketId = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Capture socket ID dari header
  const socketId = req.headers["socket-id"] as string;
  if (socketId) {
    (req as any).socketId = socketId;
    console.log(`🔌 [captureSocketId] Captured socket ID: ${socketId}`);
  } else {
    console.log(`⚠️ [captureSocketId] No socket ID found in headers`);
  }
  next();
};
