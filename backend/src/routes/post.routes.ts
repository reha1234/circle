import { Router } from "express";
import { upload } from "../config/multer";
import { createPost, getPosts } from "../controllers/post.controller";
import { auth } from "../middlewares/auth";
import { prisma } from "../lib/prisma";
import { authenticate } from "../middlewares/auth";

const router = Router();

// GET posts
router.get("/", auth, getPosts);

// CREATE post (text + image)
router.post("/", auth, upload.single("image"), createPost);

const router = express.Router();

// GET posts from following
router.get("/following", authenticate, async (req: any, res) => {
  try {
    const userId = req.user.id;

    // Ambil daftar yang di-follow
    const following = await prisma.follow.findMany({
      where: { followerId: userId },
      select: { followingId: true },
    });

    const followingIds = following.map((f) => f.followingId);

    if (followingIds.length === 0) {
      return res.json([]); // tidak follow siapa pun → feed kosong
    }

    // Ambil post dari user-user tersebut
    const posts = await prisma.post.findMany({
      where: {
        userId: { in: followingIds },
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          },
        },
        comments: true,
        _count: { select: { comments: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(posts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to load feed" });
  }
});

export default router;
