import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import { AuthService } from "../services/auth.service";

const router = Router();

// Register URL: localhost:5000/auth/register
router.post("/register", AuthController.register);

// Login URL: localhost:5000/auth/login
router.post("/login", AuthController.login);

// Validate Token URL: localhost:5000/auth/validate-token
router.get("/validate-token", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    // ✅ Better token extraction (consistency dengan middleware)
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.json({ valid: false });
    }

    const token = authHeader.split(" ")[1];
    const valid = await AuthService.validate(token);

    // ✅ Consistent response format
    res.json({
      ok: true,
      valid,
    });
  } catch {
    // ✅ Consistent error format
    res.json({
      ok: false,
      valid: false,
    });
  }
});

export default router.get("/validate-token", AuthController.validateToken);
