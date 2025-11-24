import { Request, Response } from "express";
import { AuthService } from "../services/auth.service";

export class AuthController {
  static async register(req: Request, res: Response) {
    try {
      const { username, email, password, full_name } = req.body;

      // ✅ Validasi input (optional tapi recommended)
      if (!username || !email || !password || !full_name) {
        return res.status(400).json({
          ok: false,
          message: "All fields are required",
        });
      }

      const result = await AuthService.register(
        username,
        email,
        password,
        full_name
      );

      // ✅ Better response format
      res.status(201).json({
        ok: true,
        data: result,
        message: "User registered successfully",
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      res.status(400).json({ ok: false, message });
    }
  }

  static async login(req: Request, res: Response) {
    try {
      const { username, email, password } = req.body;

      // ✅ Validasi input
      if ((!username && !email) || !password) {
        return res.status(400).json({
          ok: false,
          message: "Identifier (email/username) and password are required",
        });
      }

      const identifier = email || username;
      const result = await AuthService.login(identifier, password);

      res.json({
        ok: true,
        user: result.user,
        token: result.token,
        message: result.message,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      res.status(401).json({ ok: false, message }); // ✅ 401 untuk auth failure
    }
  }
  // Di AuthController tambahkan:
  static async validateToken(req: Request, res: Response) {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.json({ ok: true, valid: false });
      }

      const token = authHeader.split(" ")[1];
      const valid = await AuthService.validate(token);

      res.json({ ok: true, valid });
    } catch {
      res.json({ ok: true, valid: false });
    }
  }
}
