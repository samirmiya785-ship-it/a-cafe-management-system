import Cafe from "../models/Cafemodel.js";
import Category from "../models/Categorymodel.js";
import MenuItem from "../models/MenuItemModel.js";

export async function getPublicMenuBySlug(req, res, next) {
  try {
    const slug = req.params.slug;

    const cafe = await Cafe.findOne({ slug })
      .select("name slug tagline address phone currency isOpen")
      .lean();

    if (!cafe) {
      return res.status(404).json({
        success: false,
        message: "Cafe menu not found.",
      });
    }

    const activeCategories = await Category.find({
      cafeId: cafe._id,
      isActive: true,
    })
      .select("_id name sortOrder")
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    const activeCategoryIds = activeCategories.map((category) => category._id);

    const menuItems = await MenuItem.find({
      cafeId: cafe._id,
      categoryId: { $in: activeCategoryIds },
    })
      .select(
        "_id categoryId name description pricePaisa imageUrl isAvailable tags sortOrder"
      )
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    const itemsByCategory = new Map(
      activeCategoryIds.map((categoryId) => [String(categoryId), []])
    );

    for (const item of menuItems) {
      const categoryId = String(item.categoryId);
      if (itemsByCategory.has(categoryId)) {
        itemsByCategory.get(categoryId).push({
          _id: item._id,
          name: item.name,
          description: item.description,
          pricePaisa: item.pricePaisa,
          imageUrl: item.imageUrl,
          isAvailable: item.isAvailable,
          tags: item.tags,
          sortOrder: item.sortOrder,
        });
      }
    }

    const categories = activeCategories.map((category) => ({
      _id: category._id,
      name: category.name,
      sortOrder: category.sortOrder,
      items: itemsByCategory.get(String(category._id)) ?? [],
    }));

    return res.status(200).json({
      success: true,
      data: {
        cafe,
        categories,
      },
    });
  } catch (error) {
    return next(error);
  }
}
