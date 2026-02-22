const router = require("express").Router();
const {
  register, login, refreshToken, logout,
  getMe, forgotPassword, resetPassword, updatePassword,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

router.post("/register",         register);
router.post("/login",            login);
router.post("/refresh",          refreshToken);
router.post("/logout",           protect, logout);
router.get ("/me",               protect, getMe);
router.post("/forgot-password",  forgotPassword);
router.put ("/reset-password/:token", resetPassword);
router.put ("/update-password",  protect, updatePassword);

module.exports = router;
