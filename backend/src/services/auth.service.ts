import prisma from "../config/prisma";
import { hashPassword, comparePassword } from "../utils/bcrypt";
import { signToken } from "../utils/jwt";

export class AuthService {
  static async register(username: string, email: string, password: string) {
    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ username }, { email }] },
    });

    if (existingUser) throw new Error("User already exists");

    const hashed = await hashPassword(password);

    const user = await prisma.user.create({
      data: { username, email, password: hashed },
    });

    return { id: user.id, username: user.username, email: user.email };
  }

  static async login(username: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) throw new Error("User not found");

    const match = await comparePassword(password, user.password);
    if (!match) throw new Error("Wrong password");

    const token = signToken(user.id);

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    };
  }
}
