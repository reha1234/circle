import { Router } from "express";
import { UserController } from "../controllers/user.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

// PUBLIC ROUTES
router.get("/profile/user/:userId", UserController.getUserProfile); // GET /users/profile/user/1
router.get(
  "/profile/username/:username",
  UserController.getUserProfileByUsername
); // GET /users/profile/username/johndoe
router.get("/search", UserController.searchUsers); // GET /users/search?q=john&page=1
router.get("/activity/user/:userId", UserController.getUserActivity); // GET /users/activity/user/1
router.get("/check/username", UserController.checkUsernameAvailability); // GET /users/check/username?username=johndoe
router.get("/check/email", UserController.checkEmailAvailability); // GET /users/check/email?email=test@example.com

// PROTECTED ROUTES
router.get("/profile/me", authenticate, UserController.getMyProfile); // GET /users/profile/me
router.put("/profile/me", authenticate, UserController.updateMyProfile); // PUT /users/profile/me
router.patch("/password/change", authenticate, UserController.changePassword); // PATCH /users/password/change
router.get("/activity/me", authenticate, UserController.getMyActivity); // GET /users/activity/me

export default router;
