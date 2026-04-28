import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import usersRouter from "./users.js";
import aiRouter from "./ai.js";
import nutritionRouter from "./nutrition.js";
import workoutsRouter from "./workouts.js";
import progressRouter from "./progress.js";
import labsRouter from "./labs.js";
import communityRouter from "./community.js";
import stripeRouter from "./stripe.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(aiRouter);
router.use(nutritionRouter);
router.use(workoutsRouter);
router.use(progressRouter);
router.use(labsRouter);
router.use(communityRouter);
router.use(stripeRouter);

export default router;
