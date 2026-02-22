const Ticket    = require("../models/Ticket");
const User      = require("../models/User");
const AppError  = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { sendEmail } = require("../utils/email");

// ─── Helpers
const notifyTicketOwner = async (ticket, io) => {
  const user = await User.findById(ticket.userId).select("name email");
  if (!user) return;
  io?.to(`user:${user._id}`).emit("ticket_updated", {
    ticketId:     ticket._id,
    ticketNumber: ticket.ticketNumber,
    status:       ticket.status,
  });
};

// @route  POST /api/tickets
// @access Client
const createTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.create({ ...req.body, userId: req.user._id });

  // Notify all admins in real-time
  req.app.get("io")?.to("admin").emit("new_ticket", {
    ticketId:     ticket._id,
    ticketNumber: ticket.ticketNumber,
    subject:      ticket.subject,
    priority:     ticket.priority,
    from:         req.user.name,
  });

  res.status(201).json({ success: true, ticket });
});

// @route  GET /api/tickets/my
// @access Client
const getMyTickets = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const query = { userId: req.user._id };
  if (status) query.status = status;

  const skip    = (Number(page) - 1) * Number(limit);
  const total   = await Ticket.countDocuments(query);
  const tickets = await Ticket.find(query)
    .select("-replies.isInternal")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.json({ success: true, tickets, total, totalPages: Math.ceil(total / Number(limit)) });
});

// @route  GET /api/tickets
// @access Admin
const getAllTickets = asyncHandler(async (req, res) => {
  const { status, priority, category, assignedTo, page = 1, limit = 25 } = req.query;
  const query = {};

  if (status)     query.status   = status;
  if (priority)   query.priority = priority;
  if (category)   query.category = category;
  if (assignedTo) query.assignedTo = assignedTo;

  const skip    = (Number(page) - 1) * Number(limit);
  const total   = await Ticket.countDocuments(query);
  const tickets = await Ticket.find(query)
    .populate("userId",     "name email company")
    .populate("assignedTo", "name")
    .sort({ priority: -1, createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  // Stats summary
  const stats = await Ticket.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  res.json({ success: true, tickets, total, totalPages: Math.ceil(total / Number(limit)), stats });
});

// @route  GET /api/tickets/:id
// @access Client (own only), Admin
const getTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id)
    .populate("userId",       "name email company")
    .populate("assignedTo",   "name")
    .populate("replies.author", "name role");

  if (!ticket) throw new AppError("Ticket not found", 404);

  if (req.user.role === "client" && ticket.userId._id.toString() !== req.user._id.toString()) {
    throw new AppError("Not authorized to view this ticket", 403);
  }

  // Filter internal notes for clients
  if (req.user.role === "client") {
    ticket.replies = ticket.replies.filter((r) => !r.isInternal);
  }

  res.json({ success: true, ticket });
});

// @route  POST /api/tickets/:id/reply
// @access Client (own), Admin
const addReply = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id).populate("userId", "name email");
  if (!ticket) throw new AppError("Ticket not found", 404);

  if (req.user.role === "client" && ticket.userId._id.toString() !== req.user._id.toString()) {
    throw new AppError("Not authorized", 403);
  }

  ticket.replies.push({
    author:     req.user._id,
    message:    req.body.message,
    isInternal: req.body.isInternal && req.user.role === "admin",
  });

  // Auto-status transitions
  if (req.user.role === "admin" && ticket.status === "open") {
    ticket.status = "in_progress";
  }
  if (req.user.role === "client" && ticket.status === "waiting_on_client") {
    ticket.status = "in_progress";
  }

  await ticket.save();

  // Notify ticket owner
  const io = req.app.get("io");
  if (req.user.role === "admin") {
    notifyTicketOwner(ticket, io);
    sendEmail({
      to:           ticket.userId.email,
      templateName: "ticketUpdate",
      templateData: [ticket.userId.name, ticket.ticketNumber, "New Reply"],
    }).catch(() => {});
  } else {
    io?.to("admin").emit("ticket_reply", { ticketId: ticket._id, from: req.user.name });
  }

  const populated = await Ticket.findById(ticket._id).populate("replies.author", "name role");
  res.json({ success: true, ticket: populated });
});

// @route  PUT /api/tickets/:id
// @access Admin
const updateTicket = asyncHandler(async (req, res) => {
  const { status, priority, assignedTo, tags } = req.body;
  const update = {};

  if (status)     update.status     = status;
  if (priority)   update.priority   = priority;
  if (assignedTo) update.assignedTo = assignedTo;
  if (tags)       update.tags       = tags;
  if (status === "resolved") update.resolvedAt = new Date();

  const ticket = await Ticket.findByIdAndUpdate(req.params.id, update, { new: true })
    .populate("userId",     "name email")
    .populate("assignedTo", "name");

  if (!ticket) throw new AppError("Ticket not found", 404);

  notifyTicketOwner(ticket, req.app.get("io"));
  sendEmail({
    to:           ticket.userId.email,
    templateName: "ticketUpdate",
    templateData: [ticket.userId.name, ticket.ticketNumber, status || "Updated"],
  }).catch(() => {});

  res.json({ success: true, ticket });
});

// @route  DELETE /api/tickets/:id
// @access Admin
const deleteTicket = asyncHandler(async (req, res) => {
  await Ticket.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Ticket deleted" });
});

module.exports = {
  createTicket, getMyTickets, getAllTickets,
  getTicket, addReply, updateTicket, deleteTicket,
};
