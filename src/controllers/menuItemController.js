import Category from "../models/Categorymodel.js";
import MenuItem from "../models/MenuItemModel.js";

export async function getMenuItems(req, res, next) {
  try {
    const filter = { cafeId: req.cafe._id };

    if (
      req.query.categoryId &&
      /^[0-9a-fA-F]{24}$/.test(req.query.categoryId)
    ) {
      filter.categoryId = req.query.categoryId;
    }

    const items = await MenuItem.find(filter).sort({
      sortOrder: 1,
      createdAt: 1,
    });

    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    return next(error);
  }
}

export async function createMenuItem(req, res, next) {
  try {
    const categoryExists = await Category.exists({
      _id: req.body.categoryId,
      cafeId: req.cafe._id,
    });

    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const item = await MenuItem.create({
      cafeId: req.cafe._id,
      categoryId: req.body.categoryId,
      name: req.body.name,
      description: req.body.description,
      pricePaisa: req.body.pricePaisa,
      imageUrl: req.body.imageUrl,
      isAvailable: req.body.isAvailable,
      tags: req.body.tags,
      sortOrder: req.body.sortOrder,
    });

    return res.status(201).json({ success: true, data: item });
  } catch (error) {
    return next(error);
  }
}

export async function updateMenuItem(req, res, next) {
  try {
    if (Object.prototype.hasOwnProperty.call(req.body, "categoryId")) {
      const categoryExists = await Category.exists({
        _id: req.body.categoryId,
        cafeId: req.cafe._id,
      });

      if (!categoryExists) {
        return res.status(404).json({
          success: false,
          message: "Category not found.",
        });
      }
    }

    const updates = {};
    const allowedFields = [
      "categoryId",
      "name",
      "description",
      "pricePaisa",
      "imageUrl",
      "isAvailable",
      "tags",
      "sortOrder",
    ];

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    const item = await MenuItem.findOneAndUpdate(
      { _id: req.params.id, cafeId: req.cafe._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Menu item not found.",
      });
    }

    return res.status(200).json({ success: true, data: item });
  } catch (error) {
    return next(error);
  }
}

export async function toggleItemAvailability(req, res, next) {
  try {
    const item = await MenuItem.findOneAndUpdate(
      { _id: req.params.id, cafeId: req.cafe._id },
      { $set: { isAvailable: req.body.isAvailable } },
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Menu item not found.",
      });
    }

    return res.status(200).json({ success: true, data: item });
  } catch (error) {
    return next(error);
  }
}

export async function deleteMenuItem(req, res, next) {
  try {
    const item = await MenuItem.findOneAndDelete({
      _id: req.params.id,
      cafeId: req.cafe._id,
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Menu item not found.",
      });
    }

    return res.status(200).json({ success: true, data: item });
  } catch (error) {
    return next(error);
  }
}
