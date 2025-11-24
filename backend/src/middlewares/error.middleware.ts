import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";

export const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Default error jika tidak didefinisikan
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  // Log error ke console server (agar developer tahu)
  console.error("🔥 ERROR:", err);

  // Kirim respon rapi ke Frontend (React)
  res.status(err.statusCode).json({
    ok: false,
    status: err.status,
    message: err.message,
    // Tampilkan stack trace hanya jika sedang mode development
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
};
