const Blog       = require("../models/Blog");
const AppError   = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// @route  GET /api/blog
// @access Public
const getPosts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 12, category, tag, search, status = "published" } = req.query;
  const query = {};

  if (req.user?.role === "admin") {
    if (status !== "all") query.status = status;
  } else {
    query.status = "published";
  }

  if (category) query.category = category;
  if (tag)      query.tags = { $in: [tag.toLowerCase()] };
  if (search)   query.$or = [
    { title:   { $regex: search, $options: "i" } },
    { excerpt: { $regex: search, $options: "i" } },
  ];

  const skip  = (Number(page) - 1) * Number(limit);
  const total = await Blog.countDocuments(query);
  const posts = await Blog.find(query)
    .populate("author", "name avatar")
    .sort({ publishedAt: -1, createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))
    .select("-content");

  res.json({
    success: true,
    posts,
    pagination: {
      total,
      page:       Number(page),
      limit:      Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  });
});

// @route  GET /api/blog/:slug
// @access Public
const getPost = asyncHandler(async (req, res) => {
  const post = await Blog.findOne({
    slug:   req.params.slug,
    status: req.user?.role === "admin" ? { $exists: true } : "published",
  })
    .populate("author", "name avatar");

  if (!post) throw new AppError("Post not found", 404);

  // Increment view count asynchronously
  Blog.findByIdAndUpdate(post._id, { $inc: { views: 1 } }).exec();

  res.json({ success: true, post });
});

// @route  POST /api/blog
// @access Admin
const createPost = asyncHandler(async (req, res) => {
  const post = await Blog.create({ ...req.body, author: req.user._id });
  res.status(201).json({ success: true, post });
});

// @route  PUT /api/blog/:id
// @access Admin
const updatePost = asyncHandler(async (req, res) => {
  const post = await Blog.findByIdAndUpdate(req.params.id, req.body, {
    new:            true,
    runValidators:  true,
  }).populate("author", "name");

  if (!post) throw new AppError("Post not found", 404);
  res.json({ success: true, post });
});

// @route  DELETE /api/blog/:id
// @access Admin
const deletePost = asyncHandler(async (req, res) => {
  const post = await Blog.findByIdAndDelete(req.params.id);
  if (!post) throw new AppError("Post not found", 404);
  res.json({ success: true, message: "Post deleted" });
});

// @route  GET /api/blog/meta/categories
// @access Public
const getCategories = asyncHandler(async (_req, res) => {
  const categories = await Blog.aggregate([
    { $match: { status: "published" } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);
  res.json({ success: true, categories });
});

module.exports = { getPosts, getPost, createPost, updatePost, deletePost, getCategories };
