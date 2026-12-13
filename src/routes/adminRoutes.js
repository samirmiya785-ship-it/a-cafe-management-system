import { Router } from "express";
import { requireAuth, requireAdmin } from "../middlewares/authMiddleware.js";
import attachCafe from "../middlewares/attachCafe.js";
import { validate } from "../middlewares/validate.js";
import {
  createCafeSchema,
  updateCafeSchema,
} from "../validators/cafeValidator.js";
import {
  createCategorySchema,
  updateCategorySchema,
  categoryIdParamSchema,
} from "../validators/categoryValidator.js";
import {
  createMenuItemSchema,
  updateMenuItemSchema,
  toggleAvailabilitySchema,
  menuItemIdParamSchema,
} from "../validators/menuItemValidator.js";
import {
  createCafe,
  getMyCafe,
  updateMyCafe,
} from "../controllers/cafeController.js";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";
import {
  getMenuItems,
  createMenuItem,
  updateMenuItem,
  toggleItemAvailability,
  deleteMenuItem,
} from "../controllers/menuItemController.js";

const router = Router();

router.use(requireAuth, requireAdmin);

router.post("/cafe", validate({ body: createCafeSchema }), createCafe);
router.get("/cafe", attachCafe, getMyCafe);
router.patch(
  "/cafe",
  attachCafe,
  validate({ body: updateCafeSchema }),
  updateMyCafe
);

router.get("/categories", attachCafe, getCategories);
router.post(
  "/categories",
  attachCafe,
  validate({ body: createCategorySchema }),
  createCategory
);
router.patch(
  "/categories/:id",
  attachCafe,
  validate({
    params: categoryIdParamSchema,
    body: updateCategorySchema,
  }),
  updateCategory
);
router.delete(
  "/categories/:id",
  attachCafe,
  validate({ params: categoryIdParamSchema }),
  deleteCategory
);

router.get("/items", attachCafe, getMenuItems);
router.post(
  "/items",
  attachCafe,
  validate({ body: createMenuItemSchema }),
  createMenuItem
);
router.patch(
  "/items/:id",
  attachCafe,
  validate({
    params: menuItemIdParamSchema,
    body: updateMenuItemSchema,
  }),
  updateMenuItem
);
router.patch(
  "/items/:id/availability",
  attachCafe,
  validate({
    params: menuItemIdParamSchema,
    body: toggleAvailabilitySchema,
  }),
  toggleItemAvailability
);
router.delete(
  "/items/:id",
  attachCafe,
  validate({ params: menuItemIdParamSchema }),
  deleteMenuItem
);

export default router;
