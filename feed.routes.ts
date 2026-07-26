import { Router } from "express";
import { FeedController } from "./feed.controller";
import { requireAuth } from "../../middleware/auth";

export const feedRouter = Router();

feedRouter.use(requireAuth as any);

feedRouter.post("/posts", FeedController.createPost as any);
feedRouter.get("/timeline", FeedController.getTimeline as any);
feedRouter.get("/posts/:id", FeedController.getPost as any);
feedRouter.post("/posts/:id/like", FeedController.toggleLike as any);
