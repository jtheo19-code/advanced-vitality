import { eq, sql } from "drizzle-orm";
import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { communityPostsTable, communityRepliesTable } from "@workspace/db";

const router = Router();

router.get("/community/posts", async (req: Request, res: Response) => {
  try {
    const { category, limit = "20", offset = "0" } = req.query as Record<string, string>;
    let posts;
    if (category) {
      posts = await db.select().from(communityPostsTable)
        .where(eq(communityPostsTable.category, category))
        .limit(parseInt(limit))
        .offset(parseInt(offset));
    } else {
      posts = await db.select().from(communityPostsTable)
        .limit(parseInt(limit))
        .offset(parseInt(offset));
    }
    return res.json(posts.map(p => ({ ...p, id: String(p.id) })));
  } catch (err: any) {
    req.log?.error({ err }, "Failed to get community posts");
    return res.status(500).json({ error: "Failed to get posts" });
  }
});

router.post("/community/posts", async (req: Request, res: Response) => {
  try {
    const [post] = await db.insert(communityPostsTable).values(req.body).returning();
    return res.status(201).json({ ...post, id: String(post.id) });
  } catch (err: any) {
    req.log?.error({ err }, "Failed to create post");
    return res.status(500).json({ error: "Failed to create post" });
  }
});

router.get("/community/posts/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params['id'] as string);
    const [post] = await db.select().from(communityPostsTable).where(eq(communityPostsTable.id, id)).limit(1);
    if (!post) return res.status(404).json({ error: "Post not found" });

    const replies = await db.select().from(communityRepliesTable)
      .where(eq(communityRepliesTable.postId, String(id)));

    return res.json({
      post: { ...post, id: String(post.id) },
      replies: replies.map(r => ({ ...r, id: String(r.id), postId: String(r.postId) })),
    });
  } catch (err: any) {
    req.log?.error({ err }, "Failed to get post");
    return res.status(500).json({ error: "Failed to get post" });
  }
});

router.post("/community/posts/:id/replies", async (req: Request, res: Response) => {
  try {
    const postId = parseInt(req.params['id'] as string);
    const [reply] = await db.insert(communityRepliesTable).values({
      ...req.body,
      postId: String(postId),
    }).returning();

    await db.update(communityPostsTable)
      .set({ repliesCount: sql`replies_count + 1` })
      .where(eq(communityPostsTable.id, postId));

    return res.status(201).json({ ...reply, id: String(reply.id), postId: String(reply.postId) });
  } catch (err: any) {
    req.log?.error({ err }, "Failed to create reply");
    return res.status(500).json({ error: "Failed to create reply" });
  }
});

export default router;
