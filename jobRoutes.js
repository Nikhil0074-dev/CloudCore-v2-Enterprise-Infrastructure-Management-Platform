const router = require("express").Router();
const {
  getJobs, getJob, createJob, updateJob, deleteJob,
  applyForJob, getApplications, updateApplicationStatus, upload,
} = require("../controllers/jobController");
const { protect, authorize, optionalAuth } = require("../middleware/authMiddleware");

router.get ("/",                                     getJobs);
router.get ("/:id",                                  getJob);
router.post("/",             protect, authorize("admin", "hr"), createJob);
router.put ("/:id",          protect, authorize("admin", "hr"), updateJob);
router.delete("/:id",        protect, authorize("admin"),        deleteJob);
router.post("/:id/apply",    optionalAuth, upload.single("resume"), applyForJob);
router.get ("/:id/applications", protect, authorize("admin", "hr"), getApplications);
router.put ("/:jobId/applications/:appId", protect, authorize("admin", "hr"), updateApplicationStatus);

module.exports = router;
