import { Router } from "express";
import { auth } from "../middlewares/auth";
import {
  createComment,
  getPostComments,
} from "../controllers/comment.controller";

const router = Router();

// GET comments for a post
router.get("/:postId", auth, getPostComments);

// CREATE comment
router.post("/", auth, createComment);

export default router;
