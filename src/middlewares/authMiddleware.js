import jwt from "jsonwebtoken";
import config from "../config/config.js";
import userModel from "../models/userModel.js";
import sessionModel from "../models/sessionModel.js";

export async function requireAuth(req, res, next) {
  try {
    const authorization = req.headers.authorization;
    const token = authorization?.startsWith("Bearer ")
      ? authorization.slice(7)
      : null;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const decoded = jwt.verify(token, config.JWT_SECRET);
    const user = await userModel.findById(decoded.id).select("_id role").lean();

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    if (decoded.sessionId) {
      const session = await sessionModel.findOne({
        _id: decoded.sessionId,
        user: decoded.id,
        revoked: false,
      }).lean();

      if (!session) {
        return res.status(401).json({
          success: false,
          message: "Session has been revoked.",
        });
      }
    }

    req.user = {
      id: String(user._id),
      userId: String(user._id),
      role: user.role,
    };

    return next();
  } catch (error) {
    return next(error);
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Administrator access required.",
    });
  }

  return next();
}
