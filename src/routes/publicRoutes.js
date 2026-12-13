import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { validate } from "../middlewares/validate.js";
import { publicMenuParamSchema } from "../validators/publicMenuValidator.js";
import { getPublicMenuBySlug } from "../controllers/publicMenuController.js";

const router = Router();

export const publicMenuRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many public menu requests. Please try again later.",
  },
});

router.get(
  "/menu/:slug",
  publicMenuRateLimiter,
  validate({ params: publicMenuParamSchema }),
  getPublicMenuBySlug
);

export default router;
