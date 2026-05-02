import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import usersRouter from "./users.js";
import aiRouter from "./ai.js";
import nutritionRouter from "./nutrition.js";
import workoutsRouter from "./workouts.js";
import progressRouter from "./progress.js";
import labsRouter from "./labs.js";
import communityRouter from "./community.js";
import checkInRouter from "./checkIn.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(aiRouter);
router.use(nutritionRouter);
router.use(workoutsRouter);
router.use(progressRouter);
router.use(labsRouter);
router.use(communityRouter);
router.use(checkInRouter);

export default router;
