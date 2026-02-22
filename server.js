require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const { Server: SocketServer } = require("socket.io");

const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

const authRoutes         = require("./routes/authRoutes");
const userRoutes         = require("./routes/userRoutes");
const blogRoutes         = require("./routes/blogRoutes");
const jobRoutes          = require("./routes/jobRoutes");
const ticketRoutes       = require("./routes/ticketRoutes");
const subscriptionRoutes = require("./routes/subscriptionRoutes");
const monitorRoutes      = require("./routes/monitorRoutes");
const adminRoutes        = require("./routes/adminRoutes");

const { startMetricsBroadcast } = require("./controllers/monitorController");

// ─── DB
connectDB();

const app    = express();
const server = http.createServer(app);

// ─── Socket.io
const io = new SocketServer(server, {
  cors: { origin: process.env.CLIENT_URL || "http://localhost:3000", credentials: true },
});

io.on("connection", (socket) => {
  socket.on("join", (userId) => socket.join(`user:${userId}`));
  socket.on("join_admin", () => socket.join("admin"));
  socket.on("disconnect", () => {});
});

app.set("io", io);
startMetricsBroadcast(io);

// ─── Middleware
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000", credentials: true }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// Stripe webhook needs raw body — register before json parser
app.use(
  "/api/subscriptions/webhook",
  express.raw({ type: "application/json" }),
  require("./routes/subscriptionRoutes").webhookRouter
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === "production" ? 100 : 500,
  standardHeaders: true,
  message: { message: "Too many requests, please try again later." },
});
app.use("/api/", limiter);

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

// ─── Routes
app.use("/api/auth",          authRoutes);
app.use("/api/users",         userRoutes);
app.use("/api/blog",          blogRoutes);
app.use("/api/jobs",          jobRoutes);
app.use("/api/tickets",       ticketRoutes);
app.use("/api/subscriptions", subscriptionRoutes.router);
app.use("/api/monitor",       monitorRoutes);
app.use("/api/admin",         adminRoutes);

app.get("/api/health", (_req, res) =>
  res.json({ status: "OK", env: process.env.NODE_ENV, uptime: process.uptime() })
);

// ─── 404 + Error handler
app.use((_req, res) => res.status(404).json({ message: "Route not found" }));
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () =>
  console.log(`\n🚀  CloudCore API running on port ${PORT} [${process.env.NODE_ENV || "development"}]\n`)
);

module.exports = { app, io };
