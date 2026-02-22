const crypto    = require("crypto");
const Joi       = require("joi");
const User      = require("../models/User");
const AppError  = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require("../utils/generateToken");
const { sendEmail } = require("../utils/email");

// ─── Validation schemas
const schemas = {
  register: Joi.object({
    name:     Joi.string().min(2).max(100).required(),
    email:    Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    company:  Joi.string().max(100).allow("").optional(),
    role:     Joi.string().valid("client", "hr").default("client"),
  }),
  login: Joi.object({
    email:    Joi.string().email().required(),
    password: Joi.string().required(),
  }),
  resetPassword: Joi.object({
    password: Joi.string().min(8).required(),
  }),
};

// ─── Helpers
const sendTokens = (user, statusCode, res) => {
  const accessToken  = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure:   process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge:   30 * 24 * 60 * 60 * 1000, // 30 days
  });

  res.status(statusCode).json({
    success: true,
    accessToken,
    user: user.toSafeObject(),
  });
};

// @route  POST /api/auth/register
// @access Public
const register = asyncHandler(async (req, res) => {
  const { error, value } = schemas.register.validate(req.body);
  if (error) throw new AppError(error.details[0].message, 400);

  const exists = await User.findOne({ email: value.email });
  if (exists) throw new AppError("An account with this email already exists", 409);

  const user = await User.create(value);

  sendEmail({ to: user.email, templateName: "welcomeEmail", templateData: [user.name] }).catch(() => {});

  sendTokens(user, 201, res);
});

// @route  POST /api/auth/login
// @access Public
const login = asyncHandler(async (req, res) => {
  const { error, value } = schemas.login.validate(req.body);
  if (error) throw new AppError(error.details[0].message, 400);

  const user = await User.findOne({ email: value.email }).select("+password +loginAttempts +lockUntil");
  if (!user) throw new AppError("Invalid email or password", 401);

  if (user.isLocked()) throw new AppError("Account temporarily locked. Try again in 15 minutes.", 429);
  if (!user.isActive)  throw new AppError("Account suspended. Please contact support.", 403);

  const match = await user.comparePassword(value.password);
  if (!match) {
    user.loginAttempts = (user.loginAttempts || 0) + 1;
    if (user.loginAttempts >= 5) user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
    await user.save({ validateBeforeSave: false });
    throw new AppError("Invalid email or password", 401);
  }

  // Reset on success
  user.loginAttempts = 0;
  user.lockUntil     = undefined;
  user.lastLogin     = new Date();
  await user.save({ validateBeforeSave: false });

  sendTokens(user, 200, res);
});

// @route  POST /api/auth/refresh
// @access Public (refresh cookie)
const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw new AppError("No refresh token", 401);

  const decoded = verifyRefreshToken(token);
  const user    = await User.findById(decoded.id);
  if (!user || !user.isActive) throw new AppError("Invalid session", 401);

  const newAccess  = generateAccessToken(user._id, user.role);
  const newRefresh = generateRefreshToken(user._id);

  res.cookie("refreshToken", newRefresh, {
    httpOnly: true,
    secure:   process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge:   30 * 24 * 60 * 60 * 1000,
  });

  res.json({ success: true, accessToken: newAccess });
});

// @route  POST /api/auth/logout
// @access Private
const logout = asyncHandler(async (req, res) => {
  res.clearCookie("refreshToken");
  res.json({ success: true, message: "Logged out" });
});

// @route  GET /api/auth/me
// @access Private
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user.toSafeObject() });
});

// @route  POST /api/auth/forgot-password
// @access Public
const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  // Always return 200 to prevent email enumeration
  if (!user) return res.json({ success: true, message: "If that email exists, a reset link was sent." });

  const resetToken  = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken  = crypto.createHash("sha256").update(resetToken).digest("hex");
  user.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  sendEmail({ to: user.email, templateName: "passwordReset", templateData: [user.name, resetUrl] }).catch(() => {});

  res.json({ success: true, message: "If that email exists, a reset link was sent." });
});

// @route  PUT /api/auth/reset-password/:token
// @access Public
const resetPassword = asyncHandler(async (req, res) => {
  const { error, value } = schemas.resetPassword.validate(req.body);
  if (error) throw new AppError(error.details[0].message, 400);

  const hashed = crypto.createHash("sha256").update(req.params.token).digest("hex");
  const user   = await User.findOne({
    resetPasswordToken:  hashed,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) throw new AppError("Reset token is invalid or has expired", 400);

  user.password            = value.password;
  user.resetPasswordToken  = undefined;
  user.resetPasswordExpire = undefined;
  user.loginAttempts       = 0;
  user.lockUntil           = undefined;
  await user.save();

  sendTokens(user, 200, res);
});

// @route  PUT /api/auth/update-password
// @access Private
const updatePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.comparePassword(req.body.currentPassword))) {
    throw new AppError("Current password is incorrect", 401);
  }

  user.password = req.body.newPassword;
  await user.save();

  sendTokens(user, 200, res);
});

module.exports = { register, login, refreshToken, logout, getMe, forgotPassword, resetPassword, updatePassword };
