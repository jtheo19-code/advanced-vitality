import { eq } from "drizzle-orm";
import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { progressPhotosTable } from "@workspace/db";

const router = Router();

router.get("/progress/photos", async (req: Request, res: Response) => {
  try {
    const { userId } = req.query as { userId: string };
    const photos = await db.select().from(progressPhotosTable).where(eq(progressPhotosTable.userId, userId));
    return res.json(photos.map(p => ({ ...p, id: String(p.id) })));
  } catch (err: any) {
    req.log?.error({ err }, "Failed to get progress photos");
    return res.status(500).json({ error: "Failed to get photos" });
  }
});

router.post("/progress/photos", async (req: Request, res: Response) => {
  try {
    const [photo] = await db.insert(progressPhotosTable).values(req.body).returning();
    return res.status(201).json({ ...photo, id: String(photo.id) });
  } catch (err: any) {
    req.log?.error({ err }, "Failed to save progress photo");
    return res.status(500).json({ error: "Failed to save photo" });
  }
});

router.delete("/progress/photos/:id", async (req: Request, res: Response) => {
  try {
    await db.delete(progressPhotosTable).where(eq(progressPhotosTable.id, parseInt(req.params['id'] as string)));
    return res.json({ success: true });
  } catch (err: any) {
    req.log?.error({ err }, "Failed to delete progress photo");
    return res.status(500).json({ error: "Failed to delete photo" });
  }
});

export default router;
