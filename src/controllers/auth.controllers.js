import userModel from "../models/userModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
import crypto from "crypto";
import sessionModel from "../models/sessionModel.js";
import { sendEmail } from "../services/email.js";
import { generateOtp, getOtpHtml } from "../utilis/utilis.js";
import otpModel from "../models/otpmodel.js";

export async function registerAdmin(req,res){
    const {email,password} = req.body;
    const existingAdmin = await userModel.findOne({email, role: "admin"});
    if(existingAdmin){
        return res.status(400).json({message:"Admin already exists, Registration is closed"});  
    }
    const hashedPassword = crypto.createHash("sha256").update(password).digest("hex");
    const admin = await userModel.create({
        email,
        password: hashedPassword,
        role: "admin"
        });
        const otp = generateOtp();
  const html = getOtpHtml(otp);
  const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
  await otpModel.create({
    email,
    user: admin._id,
    otpHash,
  });
  await sendEmail(email, "OTP Verification", `Your OTP code is ${otp}`, html);
        return res.status(201).json({
        message: "Admin registered successfully",
        admin: {
        email: admin.email,
        password: admin.password,
        verified: admin.verified,
        role: admin.role
    },
    });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const admin = await userModel.findOne({ email, role: "admin" });
  if (!admin) {
    return res.status(401).json({ message: "Invalid email" });
  }
  if (!admin.verified) {
    return res.status(401).json({ message: "Not verified" });
  }
  const hashedPassword = crypto.createHash("sha256").update(password).digest("hex");
  const isValidPassword = hashedPassword === admin.password;
  if (!isValidPassword) {
    return res.status(401).json({ message: "Invalid Password" });
  }
  const refreshToken = jwt.sign(
    {
      id: admin._id,
    },
    config.JWT_SECRET,
    { expiresIn: "7d" },
  );
  const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");
  const session = await sessionModel.create({
    user: admin._id,
    refreshTokenHash,
    ip: req.ip,
    userAgent: req.headers["user-agent"],
  });
  const accessToken = jwt.sign(
    {
      id: admin._id,
      sessionId: session._id,
    },
    config.JWT_SECRET,
    { expiresIn: "15m" },
  );
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
  res.status(200).json({
    message: "logged in successfully",
    admin: {
      email: admin.email,
      verified: admin.verified,
      role: admin.role
    },
    accessToken,
  });
}

export async function getme(req, res) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "token invalid" });
  }
  let decoded;
  try {
    decoded = jwt.verify(token, config.JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ message: "token invalid or expired" });
  }
  const admin = await userModel.findById(decoded.id);
  if (!admin) {
    return res.status(404).json({ message: "Admin not found" });
  }
  res.status(200).json({
    message: "Admin fetched Successfully",
    admin: {
      email: admin.email,
      verified: admin.verified,
      role: admin.role
    },
  });
}

export async function refreshToken(req, res) {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({
      message: "Refresh token not found",
    });
  }

  const decoded = jwt.verify(refreshToken, config.JWT_SECRET);

  const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

  const session = await sessionModel.findOne({
    refreshTokenHash,
    revoked: false,
  });

  if (!session) {
    return res.status(401).json({
      message: "Invalid refresh token",
    });
  }

  const accessToken = jwt.sign(
    {
      id: decoded.id,
    },
    config.JWT_SECRET,
    {
      expiresIn: "15m",
    },
  );

  const newRefreshToken = jwt.sign(
    {
      id: decoded.id,
    },
    config.JWT_SECRET,
    {
      expiresIn: "7d",
    },
  );

  const newRefreshTokenHash = crypto.createHash("sha256").update(newRefreshToken).digest("hex");

  session.refreshTokenHash = newRefreshTokenHash;
  await session.save();

  res.cookie("refreshToken", newRefreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  res.status(200).json({
    message: "Access token refreshed successfully",
    accessToken,
  });
}

export async function logout(req, res) {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    return res.status(400).json({ message: "No token found" });
  }
  const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");
  const session = await sessionModel.findOne({
    refreshTokenHash,
    revoked: false,
  });

  if (!session) {
    return res.status(400).json({ message: "No session found" });
  }
  session.revoked = true;
  await session.save();
  res.clearCookie("refreshToken");
  res.status(200).json({ message: "Logged out successfully" });
}

export async function logoutAll(req, res) {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    return res.status(400).json({ message: "No token found" });
  }
  const decoded = jwt.verify(refreshToken, config.JWT_SECRET);
  await sessionModel.updateMany(
    {
      user: decoded.id,
      revoked: false,
    },
    {
      revoked: true,
    },
  );
  res.clearCookie("refreshToken");
  res.status(200).json({
    message: "logged out from all devices",
  });
}

export async function verifyEmail(req, res) {
  const { otp, email } = req.body;

  const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

  const otpDoc = await otpModel.findOne({
    email,
    otpHash,
  });

  if (!otpDoc) {
    return res.status(400).json({
      message: "Invalid OTP",
    });
  }

  const user = await userModel.findByIdAndUpdate(otpDoc.user, {
    verified: true,
  });

  await otpModel.deleteMany({
    user: otpDoc.user,
  });

  return res.status(200).json({
    message: "Email verified successfully",
    user: {
      email: user.email,
      verified: user.verified,
    },
  });
}
