import { z } from "zod";

const objectId = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId");

const description = z
  .string()
  .trim()
  .max(400, "Description must be at most 400 characters")
  .optional();

const imageUrl = z
  .union([
    z.literal(""),
    z.string().url("Image URL must be a valid URL"),
  ])
  .optional();

const tags = z
  .array(
    z
      .string()
      .trim()
      .toLowerCase()
      .min(1, "Tag cannot be empty")
  )
  .max(10, "Tags must contain at most 10 items")
  .optional();

const sortOrder = z
  .number()
  .int("Sort order must be an integer")
  .min(0, "Sort order cannot be negative")
  .optional();

export const createMenuItemSchema = z.object({
  categoryId: objectId,
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(120, "Name must be at most 120 characters"),
  description,
  pricePaisa: z
    .number()
    .int("Price in paisa must be an integer")
    .min(0, "Price cannot be negative"),
  imageUrl,
  isAvailable: z.boolean().optional(),
  tags,
  sortOrder,
});

export const updateMenuItemSchema = z
  .object({
    categoryId: objectId.optional(),
    name: z
      .string()
      .trim()
      .min(1, "Name is required")
      .max(120, "Name must be at most 120 characters")
      .optional(),
    description,
    pricePaisa: z
      .number()
      .int("Price in paisa must be an integer")
      .min(0, "Price cannot be negative")
      .optional(),
    imageUrl,
    isAvailable: z.boolean().optional(),
    tags,
    sortOrder,
  })
  .refine(
    (value) => Object.keys(value).length > 0,
    "At least one field is required"
  );

export const toggleAvailabilitySchema = z.object({
  isAvailable: z.boolean(),
});

export const menuItemIdParamSchema = z.object({
  id: objectId,
});
