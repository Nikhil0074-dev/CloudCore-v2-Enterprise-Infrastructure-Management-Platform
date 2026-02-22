const path    = require("path");
const multer  = require("multer");
const Job     = require("../models/Job");
const AppError  = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// ─── Multer config
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, "uploads/resumes/"),
  filename:    (_req, file, cb) => {
    const name = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, name);
  },
});

const upload = multer({
  storage,
  limits:     { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = [".pdf", ".doc", ".docx"].includes(path.extname(file.originalname).toLowerCase());
    ok ? cb(null, true) : cb(new AppError("Only PDF and Word documents are allowed", 400));
  },
});

// @route  GET /api/jobs
// @access Public
const getJobs = asyncHandler(async (req, res) => {
  const { department, type, location, remote, page = 1, limit = 20 } = req.query;
  const query = { status: "open" };

  if (department) query.department = department;
  if (type)       query.type = type;
  if (location)   query.location = { $regex: location, $options: "i" };
  if (remote === "true") query.remote = true;

  const skip  = (Number(page) - 1) * Number(limit);
  const total = await Job.countDocuments(query);
  const jobs  = await Job.find(query)
    .select("-applications")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.json({ success: true, jobs, total, totalPages: Math.ceil(total / Number(limit)) });
});

// @route  GET /api/jobs/:id
// @access Public
const getJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id).select("-applications");
  if (!job) throw new AppError("Job not found", 404);
  res.json({ success: true, job });
});

// @route  POST /api/jobs
// @access Admin, HR
const createJob = asyncHandler(async (req, res) => {
  const job = await Job.create({ ...req.body, postedBy: req.user._id });
  res.status(201).json({ success: true, job });
});

// @route  PUT /api/jobs/:id
// @access Admin, HR
const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!job) throw new AppError("Job not found", 404);
  res.json({ success: true, job });
});

// @route  DELETE /api/jobs/:id
// @access Admin
const deleteJob = asyncHandler(async (req, res) => {
  await Job.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Job deleted" });
});

// @route  POST /api/jobs/:id/apply
// @access Public
const applyForJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job || job.status !== "open") throw new AppError("This position is no longer available", 404);

  if (!req.file) throw new AppError("Resume file is required", 400);

  const resumeUrl = `/uploads/resumes/${req.file.filename}`;

  // Prevent duplicate applications by same email
  const duplicate = job.applications.find((a) => a.email === req.body.email);
  if (duplicate) throw new AppError("An application with this email already exists for this role", 409);

  job.applications.push({
    ...req.body,
    resumeUrl,
    applicant: req.user?._id,
  });
  await job.save();

  res.status(201).json({ success: true, message: "Application submitted successfully!" });
});

// @route  GET /api/jobs/:id/applications
// @access Admin, HR
const getApplications = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const job = await Job.findById(req.params.id).populate("applications.applicant", "name email");
  if (!job) throw new AppError("Job not found", 404);

  const apps = status
    ? job.applications.filter((a) => a.status === status)
    : job.applications;

  res.json({ success: true, applications: apps, total: apps.length });
});

// @route  PUT /api/jobs/:jobId/applications/:appId
// @access Admin, HR
const updateApplicationStatus = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  const app = job?.applications.id(req.params.appId);
  if (!app) throw new AppError("Application not found", 404);

  app.status = req.body.status;
  if (req.body.notes) app.notes = req.body.notes;
  await job.save();

  res.json({ success: true, application: app });
});

module.exports = {
  getJobs, getJob, createJob, updateJob, deleteJob,
  applyForJob, getApplications, updateApplicationStatus, upload,
};
