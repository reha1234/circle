import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { AuthService } from "../services/auth.service";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export class AuthController {
  static async register(req: Request, res: Response) {
    try {
      const { username, email, password } = req.body;
      const user = await AuthService.register(username, email, password);
      res.json({ ok: true, user });
    } catch (err: any) {
      res.status(400).json({ ok: false, message: err.message });
    }
  }

  static async login(req: Request, res: Response) {
    try {
      const { username, password } = req.body;
      const result = await AuthService.login(username, password);
      res.json({ ok: true, ...result });
    } catch (err: any) {
      res.status(400).json({ ok: false, message: err.message });
    }
  }
}
