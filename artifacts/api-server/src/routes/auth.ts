import { eq } from "drizzle-orm";
import { Router, type Request, type Response } from "express";
import bcrypt from "bcrypt";
import { db } from "@workspace/db";
import { usersTable, weightEntriesTable } from "@workspace/db";

import brand from "../brand.config.js";

const router = Router();
const ACCESS_CODE = brand.accessCode;
const SALT_ROUNDS = 10;

declare module "express-session" {
  interface SessionData {
    userId: string;
  }
}

router.post("/auth/validate-code", (req: Request, res: Response) => {
  const { code } = req.body;
  if (!code || code.trim().toLowerCase() !== ACCESS_CODE) {
    return res.status(400).json({ error: "Invalid access code" });
  }
  return res.json({ valid: true });
});

router.post("/auth/register", async (req: Request, res: Response) => {
  try {
    const { username, password, profile } = req.body;

    if (!username || username.trim().length < 3) {
      return res.status(400).json({ error: "Username must be at least 3 characters" });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }
    if (!profile) {
      return res.status(400).json({ error: "Profile data required" });
    }

    const existing = await db.select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.username, username.trim().toLowerCase()))
      .limit(1);

    if (existing.length > 0) {
      return res.status(400).json({ error: "Username already taken" });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const userId = `user_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

    const [user] = await db.insert(usersTable).values({
      id: userId,
      username: username.trim().toLowerCase(),
      passwordHash,
      name: profile.name,
      age: Number(profile.age),
      sex: profile.sex,
      weightLbs: String(profile.weightLbs),
      heightFt: Number(profile.heightFt),
      heightIn: Number(profile.heightIn),
      bodyFatPercent: String(profile.bodyFatPercent),
      goal: profile.goal,
      activityLevel: profile.activityLevel,
      equipment: profile.equipment,
      isPremium: true,
    }).returning();

    req.session.userId = user.id;
    const { passwordHash: _ph, ...safe } = user;
    return res.json({ user: safe, weightEntries: [] });
  } catch (err: any) {
    req.log?.error({ err }, "Registration failed");
    return res.status(500).json({ error: "Registration failed" });
  }
});

router.post("/auth/login", async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password required" });
    }

    const [user] = await db.select()
      .from(usersTable)
      .where(eq(usersTable.username, username.trim().toLowerCase()))
      .limit(1);

    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    req.session.userId = user.id;

    const weightEntries = await db.select()
      .from(weightEntriesTable)
      .where(eq(weightEntriesTable.userId, user.id))
      .orderBy(weightEntriesTable.createdAt);

    const { passwordHash: _ph, ...safe } = user;
    return res.json({ user: safe, weightEntries });
  } catch (err: any) {
    req.log?.error({ err }, "Login failed");
    return res.status(500).json({ error: "Login failed" });
  }
});

router.post("/auth/logout", (req: Request, res: Response) => {
  req.session.destroy(() => {
    res.clearCookie("av.sid");
    res.json({ ok: true });
  });
});

router.get("/auth/me", async (req: Request, res: Response) => {
  try {
    const userId = req.session.userId;
    if (!userId) return res.status(401).json({ error: "Not authenticated" });

    const [user] = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);

    if (!user) return res.status(401).json({ error: "User not found" });

    const weightEntries = await db.select()
      .from(weightEntriesTable)
      .where(eq(weightEntriesTable.userId, userId))
      .orderBy(weightEntriesTable.createdAt);

    const { passwordHash: _ph, ...safe } = user;
    return res.json({ user: safe, weightEntries });
  } catch (err: any) {
    req.log?.error({ err }, "Session check failed");
    return res.status(500).json({ error: "Session check failed" });
  }
});

export default router;
