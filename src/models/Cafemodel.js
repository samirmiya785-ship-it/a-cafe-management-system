import mongoose from "mongoose";

const cafeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Cafe name is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Cafe slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    tagline: {
      type: String,
      trim: true,
      default: "",
    },
    address: {
      type: String,
      trim: true,
      default: "",
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    currency: {
      type: String,
      trim: true,
      uppercase: true,
      default: "NPR",
    },
    isOpen: {
      type: Boolean,
      default: true,
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Cafe admin is required"],
      unique: true,
    },
  },
  { timestamps: true }
);

const CafeModel = mongoose.model("Cafe", cafeSchema);

export default CafeModel;
