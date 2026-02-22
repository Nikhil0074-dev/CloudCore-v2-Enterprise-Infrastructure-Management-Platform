const router = require("express").Router();
const { getServersMetrics, getServerMetrics, getServerHistory, getMonitorSummary } = require("../controllers/monitorController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.get("/summary",             protect, authorize("admin"), getMonitorSummary);
router.get("/servers",             protect, getServersMetrics);
router.get("/servers/:id",         protect, getServerMetrics);
router.get("/servers/:id/history", protect, getServerHistory);

module.exports = router;
