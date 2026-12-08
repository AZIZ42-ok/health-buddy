import express from "express";
import requireAuth from "../middleware/requireAuth.js";

import {
  getConversations,
  createConversation,
  updateConversation,
  appendConversationMessages,
  deleteConversation,
} from "../controllers/conversationController.js";

const router = express.Router();

router.use(requireAuth);

router.get("/", getConversations);
router.post("/", createConversation);
router.post("/:id/messages", appendConversationMessages);
router.put("/:id", updateConversation);
router.delete("/:id", deleteConversation);

export default router;