const mongoose = require("mongoose");

const replySchema = new mongoose.Schema(
  {
    author:    { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    message:   { type: String, required: true },
    isInternal: { type: Boolean, default: false }, // admin-only notes
    attachments: [String],
  },
  { timestamps: true }
);

const ticketSchema = new mongoose.Schema(
  {
    ticketNumber: { type: String, unique: true },
    userId:       { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    subject:      { type: String, required: [true, "Subject is required"], maxlength: 200 },
    message:      { type: String, required: [true, "Message is required"] },
    category: {
      type:    String,
      enum:    ["billing", "technical", "general", "account", "feature-request"],
      default: "general",
    },
    priority: {
      type:    String,
      enum:    ["low", "medium", "high", "critical"],
      default: "medium",
    },
    status: {
      type:    String,
      enum:    ["open", "in_progress", "waiting_on_client", "resolved", "closed"],
      default: "open",
    },
    assignedTo:  { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    replies:     [replySchema],
    attachments: [String],
    resolvedAt:  Date,
    slaDeadline: Date,
    tags:        [String],
  },
  { timestamps: true }
);

ticketSchema.index({ userId: 1, status: 1 });
ticketSchema.index({ status: 1, priority: 1, createdAt: -1 });

// Auto-generate ticket number
ticketSchema.pre("save", async function (next) {
  if (!this.ticketNumber) {
    const count = await mongoose.model("Ticket").countDocuments();
    this.ticketNumber = `TKT-${String(count + 1).padStart(5, "0")}`;
  }
  next();
});

module.exports = mongoose.model("Ticket", ticketSchema);
