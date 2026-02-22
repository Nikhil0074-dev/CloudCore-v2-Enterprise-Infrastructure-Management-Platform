const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    applicant:   { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    name:        { type: String, required: true },
    email:       { type: String, required: true },
    phone:       { type: String, default: "" },
    resumeUrl:   { type: String, required: true },
    coverLetter: { type: String, default: "" },
    linkedIn:    { type: String, default: "" },
    status: {
      type:    String,
      enum:    ["applied", "reviewing", "interview", "offer", "hired", "rejected"],
      default: "applied",
    },
    notes:       { type: String, default: "" },
  },
  { timestamps: true }
);

const jobSchema = new mongoose.Schema(
  {
    title:      { type: String, required: true, trim: true },
    department: {
      type:     String,
      required: true,
      enum:     ["Engineering", "Sales", "Marketing", "Operations", "Support", "HR", "Finance"],
    },
    description:  { type: String, required: true },
    requirements: [String],
    responsibilities: [String],
    location:     { type: String, required: true },
    type: {
      type:    String,
      enum:    ["full-time", "part-time", "contract", "internship", "remote"],
      default: "full-time",
    },
    salaryRange: {
      min:      Number,
      max:      Number,
      currency: { type: String, default: "USD" },
      visible:  { type: Boolean, default: false },
    },
    benefits: [String],
    status: {
      type:    String,
      enum:    ["open", "closed", "paused", "draft"],
      default: "open",
    },
    applications: [applicationSchema],
    postedBy:     { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    closingDate:  Date,
    remote:       { type: Boolean, default: false },
  },
  { timestamps: true }
);

jobSchema.index({ status: 1, department: 1 });
jobSchema.index({ createdAt: -1 });

// Virtual: application count
jobSchema.virtual("applicationCount").get(function () {
  return this.applications.length;
});

module.exports = mongoose.model("Job", jobSchema);
