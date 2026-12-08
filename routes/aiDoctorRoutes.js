import express from "express";
import { askAIDoctor } from "../controllers/aiDoctorController.js";
import optionalAuth from "../middleware/optionalAuth.js";

const router = express.Router();

router.post("/ask", optionalAuth, askAIDoctor);

export default router;