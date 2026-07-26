import { Response } from "express";
import { z } from "zod";
import { FeedService } from "./feed.service";
import { AuthenticatedRequest } from "../../middleware/auth";

const createPostSchema = z.object({
  content: z
    .string()
    .min(1, "O post não pode estar vazio.")
    .max(2000, "O post pode ter no máximo 2000 caracteres."),
});

export class FeedController {
  static createPost(req: AuthenticatedRequest, res: Response) {
    const parsed = createPostSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0].message });
    }

    const post = FeedService.createPost(
      req.userId as number,
      parsed.data.content
    );
    return res.status(201).json({ post });
  }

  static getTimeline(req: AuthenticatedRequest, res: Response) {
    const limit = Math.min(Number(req.query.limit) || 20, 50);
    const offset = Number(req.query.offset) || 0;

    const posts = FeedService.getTimeline(req.userId as number, limit, offset);
    return res.json({ posts, limit, offset });
  }

  static getPost(req: AuthenticatedRequest, res: Response) {
    const postId = Number(req.params.id);
    const post = FeedService.getPostById(postId, req.userId as number);

    if (!post) {
      return res.status(404).json({ error: "Post não encontrado." });
    }
    return res.json({ post });
  }

  static toggleLike(req: AuthenticatedRequest, res: Response) {
    const postId = Number(req.params.id);

    if (!FeedService.postExists(postId)) {
      return res.status(404).json({ error: "Post não encontrado." });
    }

    const result = FeedService.toggleLike(postId, req.userId as number);
    return res.json(result);
  }
}
