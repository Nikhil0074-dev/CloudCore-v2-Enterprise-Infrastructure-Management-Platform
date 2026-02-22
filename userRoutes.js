const router = require("express").Router();
const { getProfile, updateProfile, deleteAccount } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

router.get   ("/profile",  protect, getProfile);
router.put   ("/profile",  protect, updateProfile);
router.delete("/me",       protect, deleteAccount);

module.exports = router;
