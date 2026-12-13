import CafeModel from "./models/CafeModel.js";

const attachCafe = async (req, res, next) => {
  try {
    const ownerId = req.user?.userId || req.user?.id;

    if (!ownerId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const cafe = await CafeModel.findOne({ adminId: ownerId }).lean();

    if (!cafe) {
      return res.status(404).json({
        success: false,
        message: "Cafe profile not found for this admin.",
      });
    }

    req.cafe = cafe;
    return next();
  } catch (error) {
    return next(error);
  }
};

export default attachCafe;
