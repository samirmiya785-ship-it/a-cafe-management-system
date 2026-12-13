import mongoose from "mongoose";

const menuItemSchema = new mongoose.Schema(
  {
    cafeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Cafe",
      required: [true, "Cafe is required"],
      index: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
      index: true,
    },
    name: {
      type: String,
      required: [true, "Menu item name is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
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
    imageUrl: {
      type: String,
      trim: true,
      default: "",
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    tags: {
      type: [{ type: String, lowercase: true, trim: true }],
      default: [],
    },
    sortOrder: {
      type: Number,
      default: 0,
      min: [0, "Sort order cannot be negative"],
    },
  },
  { timestamps: true }
);

menuItemSchema.index({ cafeId: 1, categoryId: 1, sortOrder: 1 });

const MenuItemModel = mongoose.model("MenuItem", menuItemSchema);

export default MenuItemModel;
