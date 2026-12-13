import { z } from "zod";

const trimmedName = z
  .string()
  .trim()
  .min(1, "Name is required")
  .max(120, "Name must be at most 120 characters");

const optionalTagline = z
  .string()
  .trim()
  .max(160, "Tagline must be at most 160 characters")
  .optional();

const optionalAddress = z
  .string()
  .trim()
  .max(240, "Address must be at most 240 characters")
  .optional();

const optionalPhone = z
  .string()
  .trim()
  .max(30, "Phone must be at most 30 characters")
  .optional();

const optionalCurrency = z
  .string()
  .trim()
  .transform((value) => value.toUpperCase())
  .pipe(z.string().regex(/^[A-Z]{3}$/, "Currency must be a 3-letter code"))
  .optional();

export const createCafeSchema = z.object({
  name: trimmedName,
  slug: z
    .string()
    .trim()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must contain only lowercase letters, numbers, and hyphens"
    )
    .optional(),
  tagline: optionalTagline,
  address: optionalAddress,
  phone: optionalPhone,
  currency: z
    .string()
    .trim()
    .transform((value) => value.toUpperCase())
    .pipe(z.string().regex(/^[A-Z]{3}$/, "Currency must be a 3-letter code"))
    .default("NPR"),
  isOpen: z.boolean().optional(),
});

export const updateCafeSchema = z
  .object({
    name: trimmedName.optional(),
    tagline: optionalTagline,
    address: optionalAddress,
    phone: optionalPhone,
    currency: optionalCurrency,
    isOpen: z.boolean().optional(),
  })
  .strict();
