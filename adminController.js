const User         = require("../models/User");
const Ticket       = require("../models/Ticket");
const Blog         = require("../models/Blog");
const Job          = require("../models/Job");
const Subscription = require("../models/Subscription");
const asyncHandler = require("../utils/asyncHandler");
const AppError     = require("../utils/AppError");

// @route  GET /api/admin/stats
// @access Admin
const getPlatformStats = asyncHandler(async (_req, res) => {
  const [
    totalUsers, newUsersThisMonth,
    totalTickets, openTickets,
    activeSubscriptions, mrr,
    publishedPosts, openJobs,
  ] = await Promise.all([
    User.countDocuments({ role: { $ne: "admin" } }),
    User.countDocuments({ createdAt: { $gte: new Date(new Date().setDate(1)) } }),
    Ticket.countDocuments(),
    Ticket.countDocuments({ status: { $in: ["open", "in_progress"] } }),
    Subscription.countDocuments({ status: "active" }),
    Subscription.aggregate([{ $match: { status: "active" } }, { $group: { _id: null, total: { $sum: "$price" } } }]),
    Blog.countDocuments({ status: "published" }),
    Job.countDocuments({ status: "open" }),
  ]);

  res.json({
    success: true,
    stats: {
      users:         { total: totalUsers, newThisMonth: newUsersThisMonth },
      tickets:       { total: totalTickets, open: openTickets },
      subscriptions: { active: activeSubscriptions, mrr: mrr[0]?.total || 0 },
      content:       { posts: publishedPosts, jobs: openJobs },
    },
  });
});

// @route  GET /api/admin/users
// @access Admin
const getUsers = asyncHandler(async (req, res) => {
  const { role, isActive, page = 1, limit = 25, search } = req.query;
  const query = {};

  if (role)     query.role     = role;
  if (isActive) query.isActive = isActive === "true";
  if (search)   query.$or = [
    { name:  { $regex: search, $options: "i" } },
    { email: { $regex: search, $options: "i" } },
  ];

  const skip  = (Number(page) - 1) * Number(limit);
  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.json({ success: true, users, total, totalPages: Math.ceil(total / Number(limit)) });
});

// @route  GET /api/admin/users/:id
// @access Admin
const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError("User not found", 404);

  const [sub, tickets] = await Promise.all([
    Subscription.findOne({ userId: user._id, status: "active" }),
    Ticket.find({ userId: user._id }).sort({ createdAt: -1 }).limit(5),
  ]);

  res.json({ success: true, user, subscription: sub, recentTickets: tickets });
});

// @route  PUT /api/admin/users/:id
// @access Admin
const updateUser = asyncHandler(async (req, res) => {
  const allowedFields = ["isActive", "isApproved", "role", "company", "phone"];
  const update = {};
  allowedFields.forEach((f) => { if (req.body[f] !== undefined) update[f] = req.body[f]; });

  const user = await User.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!user) throw new AppError("User not found", 404);
  res.json({ success: true, user });
});

// @route  DELETE /api/admin/users/:id
// @access Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError("User not found", 404);
  if (user.role === "admin") throw new AppError("Cannot delete admin accounts", 403);

  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "User deleted" });
});

// @route  GET /api/admin/revenue
// @access Admin
const getRevenueData = asyncHandler(async (_req, res) => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const revenue = await Subscription.aggregate([
    { $match: { status: "active", createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id:      { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
        total:    { $sum: "$price" },
        count:    { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  res.json({ success: true, revenue });
});

module.exports = { getPlatformStats, getUsers, getUser, updateUser, deleteUser, getRevenueData };
