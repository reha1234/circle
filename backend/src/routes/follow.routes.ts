import { Router } from "express";
import { auth } from "../middlewares/auth";
import {
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
} from "../controllers/follow.controller";

const router = Router();

router.post("/:userId", auth, followUser);
router.delete("/:userId", auth, unfollowUser);

router.get("/:userId/followers", auth, getFollowers);
router.get("/:userId/following", auth, getFollowing);

export default router;
