import Cafe from "../models/Cafemodel.js";

const toUrlSafeSlug = (value) =>
  String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export async function createCafe(req, res, next) {
  try {
    const adminId = req.user?.userId || req.user?.id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (await Cafe.exists({ adminId })) {
      return res.status(409).json({
        success: false,
        message: "An admin can create only one cafe.",
      });
    }

    const baseSlug = toUrlSafeSlug(req.body.slug || req.body.name);

    if (!baseSlug) {
      return res.status(400).json({
        success: false,
        message: "A valid URL-safe slug could not be generated.",
      });
    }

    let slug = baseSlug;
    let suffix = 1;

    while (await Cafe.exists({ slug })) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const cafe = await Cafe.create({
      name: req.body.name,
      slug,
      tagline: req.body.tagline,
      address: req.body.address,
      phone: req.body.phone,
      currency: req.body.currency,
      isOpen: req.body.isOpen,
      adminId,
    });

    return res.status(201).json({ success: true, data: cafe });
  } catch (error) {
    return next(error);
  }
}

export async function getMyCafe(req, res, next) {
  try {
    return res.status(200).json({ success: true, data: req.cafe });
  } catch (error) {
    return next(error);
  }
}

export async function updateMyCafe(req, res, next) {
  try {
    const allowedFields = [
      "name",
      "tagline",
      "address",
      "phone",
      "currency",
      "isOpen",
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    const cafe = await Cafe.findByIdAndUpdate(
      req.cafe._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!cafe) {
      return res.status(404).json({
        success: false,
        message: "Cafe profile not found for this admin.",
      });
    }

    return res.status(200).json({ success: true, data: cafe });
  } catch (error) {
    return next(error);
  }
}
