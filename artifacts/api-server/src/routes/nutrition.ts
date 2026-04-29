import { and, eq } from "drizzle-orm";
import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { foodLogsTable } from "@workspace/db";

const router = Router();

router.get("/nutrition/barcode/:barcode", async (req: Request, res: Response) => {
  try {
    const { barcode } = req.params;
    const response = await fetch(
      `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`
    );
    const data = await response.json() as any;

    if (data.status === 0 || !data.product) {
      return res.status(404).json({ error: "Product not found" });
    }

    const p = data.product;
    const n = p.nutriments || {};

    return res.json({
      barcode,
      name: p.product_name || p.product_name_en || "Unknown Product",
      brand: p.brands || "",
      servingSize: p.serving_size || "100g",
      calories: Math.round(n["energy-kcal_serving"] || n["energy-kcal_100g"] || 0),
      protein: Math.round((n.proteins_serving || n.proteins_100g || 0) * 10) / 10,
      carbs: Math.round((n.carbohydrates_serving || n.carbohydrates_100g || 0) * 10) / 10,
      fat: Math.round((n.fat_serving || n.fat_100g || 0) * 10) / 10,
      fiber: Math.round((n.fiber_serving || n.fiber_100g || 0) * 10) / 10,
      sugar: Math.round((n["sugars_serving"] || n["sugars_100g"] || 0) * 10) / 10,
      sodium: Math.round((n.sodium_serving || n.sodium_100g || 0) * 1000) / 1000,
    });
  } catch (err: any) {
    req.log?.error({ err }, "Barcode lookup failed");
    return res.status(500).json({ error: "Failed to lookup barcode" });
  }
});

router.get("/nutrition/logs", async (req: Request, res: Response) => {
  try {
    const { userId, date } = req.query as { userId: string; date?: string };
    let query = db.select().from(foodLogsTable).where(eq(foodLogsTable.userId, userId));
    if (date) {
      query = db.select().from(foodLogsTable).where(
        and(eq(foodLogsTable.userId, userId), eq(foodLogsTable.date, date as string))
      ) as any;
    }
    const logs = await query;
    return res.json(logs);
  } catch (err: any) {
    req.log?.error({ err }, "Failed to get food logs");
    return res.status(500).json({ error: "Failed to get food logs" });
  }
});

router.post("/nutrition/logs", async (req: Request, res: Response) => {
  try {
    const [log] = await db.insert(foodLogsTable).values(req.body).returning();
    return res.status(201).json(log);
  } catch (err: any) {
    req.log?.error({ err }, "Failed to create food log");
    return res.status(500).json({ error: "Failed to save food log" });
  }
});

router.delete("/nutrition/logs/:id", async (req: Request, res: Response) => {
  try {
    await db.delete(foodLogsTable).where(eq(foodLogsTable.id, parseInt(req.params['id'] as string)));
    return res.json({ success: true });
  } catch (err: any) {
    req.log?.error({ err }, "Failed to delete food log");
    return res.status(500).json({ error: "Failed to delete food log" });
  }
});

export default router;
