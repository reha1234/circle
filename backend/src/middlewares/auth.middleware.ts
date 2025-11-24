import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized: No token provided" });
  }

  const token = authHeader.split(" ")[1]; // Ambil tokennya saja

  try {
    const secret = process.env.JWT_SECRET || "secret_key_default";

    // Verifikasi token
    const decoded = jwt.verify(token, secret) as {
      id: number;
      username: string;
    };

    // Masukkan data user ke request (disini guna file express.d.ts tadi!)
    req.user = decoded;

    next(); // Lanjut ke controller berikutnya
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized: Invalid token" });
  }
};
