import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export const createPost = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id; // from JWT middleware
    const { content } = req.body;

    const image = req.file ? req.file.filename : null;

    const post = await prisma.post.create({
      data: {
        content,
        image,
        user_id: userId,
      },
      include: {
        user: true,
      },
    });

    res.json(post);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating post" });
  }
};

export const getPosts = async (req: Request, res: Response) => {
  try {
    const posts = await prisma.post.findMany({
      orderBy: { created_at: "desc" },
      include: { user: true },
    });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: "Error fetching posts" });
  }
};
