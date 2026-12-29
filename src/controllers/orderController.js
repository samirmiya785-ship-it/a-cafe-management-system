import Cafe from "../models/Cafemodel.js";
import MenuItem from "../models/MenuItemModel.js";
import Order from "../models/orderModel.js";

export async function createPublicOrder(req, res, next) {
  try {
    const cafe = await Cafe.findOne({ slug: req.params.slug })
      .select("_id name slug")
      .lean();

    if (!cafe) {
      return res.status(404).json({
        success: false,
        message: "Cafe menu not found.",
      });
    }

    const quantitiesByMenuItemId = new Map();
    for (const item of req.body.items) {
      const key = String(item.menuItemId);
      quantitiesByMenuItemId.set(
        key,
        (quantitiesByMenuItemId.get(key) ?? 0) + item.quantity
      );
    }

    const menuItemIds = [...quantitiesByMenuItemId.keys()];
    const menuItems = await MenuItem.find({
      _id: { $in: menuItemIds },
      cafeId: cafe._id,
    }).lean();

    const menuItemsById = new Map(
      menuItems.map((menuItem) => [String(menuItem._id), menuItem])
    );

    const missingOrSoldOut = menuItemIds.find((menuItemId) => {
      const menuItem = menuItemsById.get(menuItemId);
      return !menuItem || menuItem.isAvailable === false;
    });

    if (missingOrSoldOut) {
      return res.status(409).json({
        success: false,
        message: "One or more menu items are unavailable.",
      });
    }

    const snapshots = menuItemIds.map((menuItemId) => {
      const menuItem = menuItemsById.get(menuItemId);
      return {
        menuItemId: menuItem._id,
        name: menuItem.name,
        pricePaisa: menuItem.pricePaisa,
        quantity: quantitiesByMenuItemId.get(menuItemId),
      };
    });

    const totalPaisa = snapshots.reduce(
      (total, item) => total + item.pricePaisa * item.quantity,
      0
    );

    if (!Number.isSafeInteger(totalPaisa)) {
      return res.status(400).json({
        success: false,
        message: "Order total is outside the supported range.",
      });
    }

    const cafeWithCounter = await Cafe.findOneAndUpdate(
      { _id: cafe._id },
      { $inc: { orderCounter: 1 } },
      { new: true, select: "orderCounter" }
    ).lean();

    if (!cafeWithCounter) {
      return res.status(404).json({
        success: false,
        message: "Cafe menu not found.",
      });
    }

    const order = await Order.create({
      cafeId: cafe._id,
      orderNumber: cafeWithCounter.orderCounter,
      tableLabel: req.body.tableLabel,
      note: req.body.note ?? "",
      items: snapshots,
      totalPaisa,
    });

    return res.status(201).json({
      success: true,
      data: order,
    });
  } catch (error) {
    return next(error);
  }
}

export async function listOrders(req, res, next) {
  try {
    const filter = { cafeId: req.cafe._id };

    if (
      req.query.status &&
      ["pending", "preparing", "served", "cancelled"].includes(req.query.status)
    ) {
      filter.status = req.query.status;
    }

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, cafeId: req.cafe._id },
      { $set: { status: req.body.status } },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    return next(error);
  }
}
