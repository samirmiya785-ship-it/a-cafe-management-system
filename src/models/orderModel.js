import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    menuItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MenuItem",
      required: [true, "Menu item is required"],
    },
    name: {
      type: String,
      required: [true, "Menu item name is required"],
      trim: true,
    },
    pricePaisa: {
      type: Number,
      required: [true, "Price in paisa is required"],
      min: [0, "Price cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Price in paisa must be an integer",
      },
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [1, "Quantity must be at least 1"],
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be an integer",
      },
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    cafeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Cafe",
      required: [true, "Cafe is required"],
      index: true,
    },
    orderNumber: {
      type: Number,
      required: [true, "Order number is required"],
      min: [1, "Order number must be at least 1"],
      validate: {
        validator: Number.isInteger,
        message: "Order number must be an integer",
      },
    },
    tableLabel: {
      type: String,
      required: [true, "Table label is required"],
      trim: true,
    },
    note: {
      type: String,
      trim: true,
      default: "",
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator(items) {
          return Array.isArray(items) && items.length > 0;
        },
        message: "Order must contain at least one item",
      },
    },
    totalPaisa: {
      type: Number,
      required: [true, "Total in paisa is required"],
      min: [0, "Total cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Total in paisa must be an integer",
      },
    },
    status: {
      type: String,
      enum: ["pending", "preparing", "served", "cancelled"],
      default: "pending",
      index: true,
    },
  },
  { timestamps: true }
);

orderSchema.index({ cafeId: 1, orderNumber: 1 }, { unique: true });
orderSchema.index({ cafeId: 1, status: 1, createdAt: -1 });

const OrderModel = mongoose.model("Order", orderSchema);

export default OrderModel;
