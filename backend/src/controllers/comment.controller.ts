import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export const createComment = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { post_id, content } = req.body;

    const comment = await prisma.comment.create({
      data: {
        content,
        post_id,
        user_id: userId,
      },
      include: {
        user: true,
      },
    });

    res.json(comment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error creating comment" });
  }
};

export const getPostComments = async (req: Request, res: Response) => {
  try {
    const postId = Number(req.params.postId);

    const comments = await prisma.comment.findMany({
      where: { post_id: postId },
      orderBy: { created_at: "asc" },
      include: {
        user: true,
      },
    });

    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: "Error fetching comments" });
  }
};
