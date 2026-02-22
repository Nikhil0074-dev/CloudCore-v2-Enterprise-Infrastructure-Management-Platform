const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema(
  {
    title: {
      type:      String,
      required:  [true, "Title is required"],
      trim:      true,
      maxlength: [200, "Title too long"],
    },
    slug: {
      type:   String,
      unique: true,
      lowercase: true,
      index: true,
    },
    content:  { type: String, required: [true, "Content is required"] },
    excerpt:  { type: String, maxlength: 350, default: "" },
    category: {
      type:     String,
      required: true,
      enum:     ["News", "Tutorial", "Case Study", "Product", "Engineering", "Company"],
    },
    tags:          [{ type: String, lowercase: true, trim: true }],
    author:        { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    featuredImage: { type: String, default: "" },
    status:        { type: String, enum: ["draft", "published", "archived"], default: "draft" },
    publishedAt:   Date,
    seo: {
      metaTitle:       String,
      metaDescription: String,
      canonicalUrl:    String,
    },
    views:    { type: Number, default: 0 },
    readTime: { type: Number, default: 5 }, // minutes
  },
  { timestamps: true }
);

blogSchema.index({ status: 1, publishedAt: -1 });
blogSchema.index({ category: 1, status: 1 });

// Auto-generate slug
blogSchema.pre("validate", function (next) {
  if (this.isModified("title")) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .substring(0, 80);
  }
  next();
});

// Set publishedAt when status changes to published
blogSchema.pre("save", function (next) {
  if (this.isModified("status") && this.status === "published" && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

module.exports = mongoose.model("Blog", blogSchema);
