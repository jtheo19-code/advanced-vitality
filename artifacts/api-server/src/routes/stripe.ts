import { eq, sql } from "drizzle-orm";
import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { getUncachableStripeClient } from "../stripeClient.js";

const router = Router();

router.get("/stripe/products-with-prices", async (_req: Request, res: Response) => {
  try {
    const result = await db.execute(sql`
      WITH paginated_products AS (
        SELECT id, name, description, metadata, active
        FROM stripe.products WHERE active = true
        ORDER BY id LIMIT 20
      )
      SELECT 
        p.id as product_id, p.name as product_name, p.description as product_description,
        p.active as product_active, p.metadata as product_metadata,
        pr.id as price_id, pr.unit_amount, pr.currency, pr.recurring, pr.active as price_active
      FROM paginated_products p
      LEFT JOIN stripe.prices pr ON pr.product = p.id AND pr.active = true
      ORDER BY p.id, pr.unit_amount
    `);

    const productsMap = new Map<string, any>();
    for (const row of result.rows as any[]) {
      if (!productsMap.has(row.product_id)) {
        productsMap.set(row.product_id, {
          id: row.product_id, name: row.product_name,
          description: row.product_description, active: row.product_active, prices: [],
        });
      }
      if (row.price_id) {
        productsMap.get(row.product_id).prices.push({
          id: row.price_id, unit_amount: row.unit_amount, currency: row.currency,
          recurring: row.recurring, active: row.price_active,
        });
      }
    }

    return res.json({ data: Array.from(productsMap.values()) });
  } catch (err: any) {
    req.log?.error?.({ err }, "Failed to get products");
    return res.json({ data: [] });
  }
});

router.post("/stripe/checkout", async (req: Request, res: Response) => {
  try {
    const { userId, email, priceId } = req.body;
    const stripe = await getUncachableStripeClient();

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
    let customerId = user?.stripeCustomerId;

    if (!customerId) {
      const customer = await stripe.customers.create({ email, metadata: { userId } });
      customerId = customer.id;
      await db.update(usersTable).set({ stripeCustomerId: customerId }).where(eq(usersTable.id, userId));
    }

    const domain = process.env.REPLIT_DOMAINS?.split(',')[0] || 'localhost';
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: `https://${domain}/?checkout=success`,
      cancel_url: `https://${domain}/?checkout=cancel`,
    });

    return res.json({ url: session.url });
  } catch (err: any) {
    req.log?.error?.({ err }, "Failed to create checkout");
    return res.status(500).json({ error: "Failed to create checkout session" });
  }
});

router.get("/stripe/subscription", async (req: Request, res: Response) => {
  try {
    const { userId } = req.query as { userId: string };
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);

    if (!user?.stripeCustomerId) {
      return res.json({ isActive: false, status: "none" });
    }

    const result = await db.execute(sql`
      SELECT id, status, current_period_end, cancel_at_period_end, items
      FROM stripe.subscriptions
      WHERE customer = ${user.stripeCustomerId}
      ORDER BY created DESC LIMIT 1
    `);

    const sub = (result.rows as any[])[0];
    if (!sub) return res.json({ isActive: false, status: "none" });

    const isActive = sub.status === 'active' || sub.status === 'trialing';

    if (isActive && !user.isPremium) {
      await db.update(usersTable).set({ isPremium: true, stripeSubscriptionId: sub.id }).where(eq(usersTable.id, userId));
    }

    return res.json({
      isActive,
      status: sub.status,
      currentPeriodEnd: sub.current_period_end ? new Date(Number(sub.current_period_end) * 1000).toISOString() : undefined,
      cancelAtPeriodEnd: sub.cancel_at_period_end,
    });
  } catch (err: any) {
    req.log?.error?.({ err }, "Failed to get subscription");
    return res.status(500).json({ error: "Failed to get subscription status" });
  }
});

export default router;
