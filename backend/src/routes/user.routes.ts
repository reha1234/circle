import { Router } from "express";
import { UserController } from "../controllers/user.controller";
import { authenticate } from "../middlewares/auth.middleware";
import multer from "multer";
import path from "path";

// Configure multer untuk file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "avatar-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    // Check if file is an image
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

const router = Router();

// PUBLIC ROUTES
router.get("/profile/user/:userId", UserController.getUserProfile);
router.get(
  "/profile/username/:username",
  UserController.getUserProfileByUsername
);
router.get("/search", UserController.searchUsers);
router.get("/activity/user/:userId", UserController.getUserActivity);
router.get("/check/username", UserController.checkUsernameAvailability);
router.get("/check/email", UserController.checkEmailAvailability);

// PROTECTED ROUTES
router.get("/profile/me", authenticate, UserController.getMyProfile);
router.put(
  "/profile/me",
  authenticate,
  upload.single("avatar"), // Field name 'avatar' harus match dengan frontend
  UserController.updateMyProfile
);
router.patch("/password/change", authenticate, UserController.changePassword);
router.get("/activity/me", authenticate, UserController.getMyActivity);

export default router;
