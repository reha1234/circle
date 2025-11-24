import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma";
import { signToken, verifyToken } from "../utils/jwt";

export class AuthService {
  static async register(
    username: string,
    email: string,
    password: string,
    fullName: string
  ) {
    // Cek jika user sudah ada
    const existing = await prisma.users.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existing) {
      throw new Error("Email or Username already used");
    }

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    // Buat user baru - SESUAI SCHEMA DATABASE
    const user = await prisma.users.create({
      data: {
        username,
        full_name: fullName, // sesuai field di schema: full_name
        email,
        password: hashed,
        photo_profile: null, // explicit set ke null sesuai schema optional
        bio: null, // explicit set ke null sesuai schema optional
        // created_at otomatis by default
        // created_by tidak diisi (optional)
      },
      // Jangan return password & field sensitive
      select: {
        id: true,
        username: true,
        full_name: true,
        email: true,
        photo_profile: true,
        bio: true,
        created_at: true,
      },
    });

    // Generate token - SESUAI DATA YANG DIBUTUHKAN
    const token = signToken({
      id: user.id,
      username: user.username,
    });

    return {
      user,
      token,
      message: "Registration successful",
    };
  }

  static async login(identifier: string, password: string) {
    // Cari user by email atau username
    const user = await prisma.users.findFirst({
      where: {
        OR: [{ email: identifier }, { username: identifier }],
      },
    });

    if (!user) {
      throw new Error("User not found");
    }

    // Verifikasi password
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      throw new Error("Incorrect password");
    }

    // Generate token - SESUAI DATA YANG DIBUTUHKAN
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
      }, // Sesuai dengan authenticate middleware
      process.env.JWT_SECRET!,
      { expiresIn: "7d" }
    );

    // Return user data tanpa password
    const userWithoutPassword = {
      id: user.id,
      username: user.username,
      full_name: user.full_name,
      email: user.email,
      photo_profile: user.photo_profile,
      bio: user.bio,
      created_at: user.created_at,
    };

    return {
      user: userWithoutPassword,
      token,
      message: "Login successful",
    };
  }

  static async validate(token: string) {
    try {
      const decoded = verifyToken(token); // Sekarang type safe
      const user = await prisma.users.findUnique({
        where: { id: decoded.id },
        select: { id: true },
      });
      return !!user;
    } catch {
      return false;
    }
  }

  // Bonus: Get current user profile
  static async getProfile(userId: number) {
    return await prisma.users.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        full_name: true,
        email: true,
        photo_profile: true,
        bio: true,
        created_at: true,
        // Include counts untuk stats
        _count: {
          select: {
            threads: true,
            followers: true,
            following: true,
          },
        },
      },
    });
  }
}
