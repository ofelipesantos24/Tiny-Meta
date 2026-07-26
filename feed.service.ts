import { db } from "../../config/db";

export interface PostRow {
  id: number;
  author_id: number;
  content: string;
  created_at: string;
  author_name: string;
  like_count: number;
  liked_by_me: number;
}

export class FeedService {
  static createPost(authorId: number, content: string) {
    const result = db
      .prepare("INSERT INTO posts (author_id, content) VALUES (?, ?)")
      .run(authorId, content);

    return this.getPostById(result.lastInsertRowid as number, authorId);
  }

  static getPostById(postId: number, requesterId: number) {
    const row = db
      .prepare(
        `SELECT
           p.id, p.author_id, p.content, p.created_at,
           u.name AS author_name,
           (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS like_count,
           (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id AND l.user_id = ?) AS liked_by_me
         FROM posts p
         JOIN users u ON u.id = p.author_id
         WHERE p.id = ?`
      )
      .get(requesterId, postId) as PostRow | undefined;

    return row ? this.toPublicPost(row) : undefined;
  }

  /**
   * MVP: timeline global ordenada por recência (sem grafo social ainda).
   * Quando o Social Graph Service existir, este método passa a filtrar
   * por autores seguidos pelo usuário.
   */
  static getTimeline(requesterId: number, limit = 20, offset = 0) {
    const rows = db
      .prepare(
        `SELECT
           p.id, p.author_id, p.content, p.created_at,
           u.name AS author_name,
           (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS like_count,
           (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id AND l.user_id = ?) AS liked_by_me
         FROM posts p
         JOIN users u ON u.id = p.author_id
         ORDER BY p.created_at DESC
         LIMIT ? OFFSET ?`
      )
      .all(requesterId, limit, offset) as PostRow[];

    return rows.map(this.toPublicPost);
  }

  static toggleLike(postId: number, userId: number) {
    const existing = db
      .prepare("SELECT id FROM likes WHERE post_id = ? AND user_id = ?")
      .get(postId, userId);

    if (existing) {
      db.prepare("DELETE FROM likes WHERE post_id = ? AND user_id = ?").run(
        postId,
        userId
      );
      return { liked: false };
    }

    db.prepare("INSERT INTO likes (post_id, user_id) VALUES (?, ?)").run(
      postId,
      userId
    );
    return { liked: true };
  }

  static postExists(postId: number): boolean {
    const row = db.prepare("SELECT id FROM posts WHERE id = ?").get(postId);
    return !!row;
  }

  static toPublicPost(row: PostRow) {
    return {
      id: row.id,
      content: row.content,
      createdAt: row.created_at,
      author: {
        id: row.author_id,
        name: row.author_name,
      },
      likeCount: row.like_count,
      likedByMe: !!row.liked_by_me,
    };
  }
}
