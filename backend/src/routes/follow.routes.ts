import { Router } from "express";
import { FollowController } from "../controllers/follow.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

// PUBLIC ROUTES
router.get("/user/:userId/followers", FollowController.getFollowers); // GET /follow/user/1/followers
router.get("/user/:userId/following", FollowController.getFollowing); // GET /follow/user/1/following
router.get("/user/:userId/followers/count", FollowController.getFollowersCount); // GET /follow/user/1/followers/count
router.get("/user/:userId/following/count", FollowController.getFollowingCount); // GET /follow/user/1/following/count
router.get("/user/:userId/stats", FollowController.getUserStats); // GET /follow/user/1/stats

// PROTECTED ROUTES
router.post(
  "/user/:userId/toggle",
  authenticate,
  FollowController.toggleFollow
); // POST /follow/user/1/toggle
router.get(
  "/user/:userId/check",
  authenticate,
  FollowController.checkFollowStatus
); // GET /follow/user/1/check
router.get(
  "/profile/suggested",
  authenticate,
  FollowController.getSuggestedUsers
); // GET /follow/profile/suggested
router.get(
  "/profile/my-followers",
  authenticate,
  FollowController.getMyFollowers
); // GET /follow/profile/my-followers
router.get(
  "/profile/my-following",
  authenticate,
  FollowController.getMyFollowing
); // GET /follow/profile/my-following
router.get("/profile/my-stats", authenticate, FollowController.getUserStats); // GET /follow/profile/my-stats

export default router;
