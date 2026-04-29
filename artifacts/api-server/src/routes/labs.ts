import { createRequire } from "node:module";
import { eq } from "drizzle-orm";
import { Router, type Request, type Response } from "express";
import multer from "multer";
import { db } from "@workspace/db";
import { labResultsTable } from "@workspace/db";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

const _require = createRequire(import.meta.url);

router.post("/labs/parse-pdf", upload.single("pdf"), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }
    const pdfParse: (buf: Buffer) => Promise<{ text: string; numpages: number }> =
      _require("pdf-parse/lib/pdf-parse.js");
    const parsed = await pdfParse(req.file.buffer);
    const text = parsed.text?.trim();
    if (!text || text.length < 20) {
      return res.status(422).json({ error: "Could not extract text from this PDF. Try pasting the results manually." });
    }
    return res.json({ text, pages: parsed.numpages });
  } catch (err: any) {
    req.log?.error({ err }, "PDF parse failed");
    return res.status(500).json({ error: "Failed to parse PDF. The file may be scanned/image-based — please paste the text manually." });
  }
});

router.get("/labs", async (req: Request, res: Response) => {
  try {
    const { userId } = req.query as { userId: string };
    const results = await db.select().from(labResultsTable).where(eq(labResultsTable.userId, userId));
    return res.json(results.map(r => ({ ...r, id: String(r.id) })));
  } catch (err: any) {
    req.log?.error({ err }, "Failed to get lab results");
    return res.status(500).json({ error: "Failed to get lab results" });
  }
});

router.post("/labs", async (req: Request, res: Response) => {
  try {
    const [result] = await db.insert(labResultsTable).values(req.body).returning();
    return res.status(201).json({ ...result, id: String(result.id) });
  } catch (err: any) {
    req.log?.error({ err }, "Failed to save lab result");
    return res.status(500).json({ error: "Failed to save lab result" });
  }
});

export default router;
