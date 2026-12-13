import Category from "../models/Categorymodel.js";
import MenuItem from "../models/MenuItemModel.js";

export async function getCategories(req, res, next) {
  try {
    const categories = await Category.find({ cafeId: req.cafe._id }).sort({
      sortOrder: 1,
      createdAt: 1,
    });

    return res.status(200).json({ success: true, data: categories });
  } catch (error) {
    return next(error);
  }
}

export async function createCategory(req, res, next) {
  try {
    const category = await Category.create({
      cafeId: req.cafe._id,
      name: req.body.name,
      sortOrder: req.body.sortOrder,
      isActive: req.body.isActive,
    });

    return res.status(201).json({ success: true, data: category });
  } catch (error) {
    return next(error);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const allowedFields = ["name", "sortOrder", "isActive"];
    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    const category = await Category.findOneAndUpdate(
      { _id: req.params.id, cafeId: req.cafe._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({ success: true, data: category });
  } catch (error) {
    return next(error);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const itemExists = await MenuItem.exists({
      categoryId: req.params.id,
      cafeId: req.cafe._id,
    });

    if (itemExists) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete category that still contains menu items.",
      });
    }

    const category = await Category.findOneAndDelete({
      _id: req.params.id,
      cafeId: req.cafe._id,
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    return next(error);
  }
}
