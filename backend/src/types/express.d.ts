import { Request } from "express";

declare global {
  namespace Express {
    interface Request {
      // Kita definisikan bahwa req.user berisi data dari token JWT
      user?: {
        id: number; // Sesuai schema kamu (Int)
        username: string;
      };
    }
  }
}
