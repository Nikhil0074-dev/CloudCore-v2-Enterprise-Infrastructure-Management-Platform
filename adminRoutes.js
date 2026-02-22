const router = require("express").Router();
const {
  getPlatformStats, getUsers, getUser,
  updateUser, deleteUser, getRevenueData,
} = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/authMiddleware");

// All admin routes require authentication + admin role
router.use(protect, authorize("admin"));

router.get ("/stats",        getPlatformStats);
router.get ("/revenue",      getRevenueData);
router.get ("/users",        getUsers);
router.get ("/users/:id",    getUser);
router.put ("/users/:id",    updateUser);
router.delete("/users/:id",  deleteUser);

module.exports = router;
