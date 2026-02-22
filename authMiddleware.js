const { verifyAccessToken } = require("../utils/generateToken");
const User      = require("../models/User");
const AppError  = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

/**
 * protect — requires a valid Bearer JWT
 */
const protect = asyncHandler(async (req, _res, next) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) throw new AppError("Not authenticated", 401);

  const decoded = verifyAccessToken(auth.split(" ")[1]);
  const user    = await User.findById(decoded.id).select("-password -refreshTokens");

  if (!user)            throw new AppError("User no longer exists", 401);
  if (!user.isActive)   throw new AppError("Account suspended", 403);

  req.user = user;
  next();
});

/**
 * authorize(...roles) — restrict to specific roles
 */
const authorize = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new AppError(
      `Role '${req.user.role}' is not permitted to perform this action`,
      403
    );
  }
  next();
};

/**
 * optionalAuth — attaches user if token present, continues either way
 */
const optionalAuth = asyncHandler(async (req, _res, next) => {
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) {
    try {
      const decoded = verifyAccessToken(auth.split(" ")[1]);
      req.user = await User.findById(decoded.id).select("-password");
    } catch {
      // ignore token errors for optional auth
    }
  }
  next();
});

module.exports = { protect, authorize, optionalAuth };
