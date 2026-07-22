import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { aiChat } from "../controllers/ai.controller.js";

const router = express.Router();

router.post("/chat", protectRoute, aiChat);

export default router;