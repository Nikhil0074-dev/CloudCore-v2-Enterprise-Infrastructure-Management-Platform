const User     = require("../models/User");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// @route  GET /api/users/profile
// @access Private
const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, user });
});

// @route  PUT /api/users/profile
// @access Private
const updateProfile = asyncHandler(async (req, res) => {
  const { name, company, phone, avatar } = req.body;
  const update = {};
  if (name)    update.name    = name;
  if (company) update.company = company;
  if (phone)   update.phone   = phone;
  if (avatar)  update.avatar  = avatar;

  const user = await User.findByIdAndUpdate(req.user._id, update, {
    new:           true,
    runValidators: true,
  });

  res.json({ success: true, user });
});

// @route  DELETE /api/users/me
// @access Private
const deleteAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.comparePassword(req.body.password))) {
    throw new AppError("Password is incorrect", 401);
  }

  await User.findByIdAndUpdate(req.user._id, { isActive: false });
  res.clearCookie("refreshToken");
  res.json({ success: true, message: "Account deactivated" });
});

module.exports = { getProfile, updateProfile, deleteAccount };
