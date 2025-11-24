import { Router } from "express";
import { ReplyController } from "../controllers/reply.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

// PUBLIC ROUTES
router.get("/thread/:threadId", ReplyController.getRepliesByThread); // GET /replies/thread/1

// PROTECTED ROUTES
router.post("/thread/:threadId", authenticate, ReplyController.createReply); // POST /replies/thread/1
router.put("/:replyId", authenticate, ReplyController.updateReply); // PUT /replies/1
router.delete("/:replyId", authenticate, ReplyController.deleteReply); // DELETE /replies/1

export default router;
