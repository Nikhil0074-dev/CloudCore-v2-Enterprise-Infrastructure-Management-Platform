const os = require("os");
const asyncHandler = require("../utils/asyncHandler");

// ─── Simulate per-server metrics
// In production, replace with real data from a monitoring agent / time-series DB
const generateMetrics = (serverId, seed = 1) => {
  const t    = Date.now() / 10000;
  const base = (s) => 25 + Math.sin(t + s) * 25 + Math.random() * 10;

  const cpu = Math.min(95, Math.max(5, Math.round(base(seed))));
  return {
    serverId,
    name:      `prod-${serverId}`,
    region:    ["us-east-1", "eu-west-2", "ap-southeast-1"][seed % 3],
    timestamp: new Date(),
    cpu:    { usage: cpu, cores: os.cpus().length },
    memory: {
      total:      Math.round(os.totalmem() / 1024 / 1024),
      used:       Math.round((os.totalmem() - os.freemem()) / 1024 / 1024),
      percentage: Math.round(((os.totalmem() - os.freemem()) / os.totalmem()) * 100),
    },
    disk:    { total: 500, used: Math.round(150 + seed * 30 + Math.random() * 40), percentage: 0 },
    network: { inKbps: Math.round(Math.random() * 2000), outKbps: Math.round(Math.random() * 800) },
    uptime:  { seconds: os.uptime(), percentage: parseFloat((99.5 + Math.random() * 0.5).toFixed(2)) },
    status:  cpu > 85 ? "warning" : cpu > 95 ? "critical" : "healthy",
  };
};

// Enrich disk percentage
const withDiskPct = (m) => ({
  ...m,
  disk: { ...m.disk, percentage: Math.round((m.disk.used / m.disk.total) * 100) },
});

const SERVER_IDS = ["srv-01", "srv-02", "srv-03", "srv-04", "srv-05"];

// @route  GET /api/monitor/servers
// @access Client, Admin
const getServersMetrics = asyncHandler(async (_req, res) => {
  const metrics = SERVER_IDS.map((id, i) => withDiskPct(generateMetrics(id, i)));
  res.json({ success: true, servers: metrics });
});

// @route  GET /api/monitor/servers/:id
// @access Client, Admin
const getServerMetrics = asyncHandler(async (req, res) => {
  const idx     = SERVER_IDS.indexOf(req.params.id);
  const metrics = withDiskPct(generateMetrics(req.params.id, idx >= 0 ? idx : 99));
  res.json({ success: true, server: metrics });
});

// @route  GET /api/monitor/servers/:id/history
// @access Client, Admin
const getServerHistory = asyncHandler(async (req, res) => {
  const { hours = 24 } = req.query;
  const pts = Number(hours);

  const history = Array.from({ length: pts }, (_, i) => ({
    time:    new Date(Date.now() - (pts - 1 - i) * 3600 * 1000).toISOString(),
    cpu:     Math.round(20 + Math.sin(i / 4) * 20 + Math.random() * 15),
    memory:  Math.round(45 + Math.sin(i / 3) * 15 + Math.random() * 10),
    network: Math.round(Math.random() * 1500),
    disk:    Math.round(30 + i * 0.3),
  }));

  res.json({ success: true, history, serverId: req.params.id, hours: pts });
});

// @route  GET /api/monitor/summary
// @access Admin
const getMonitorSummary = asyncHandler(async (_req, res) => {
  const servers = SERVER_IDS.map((id, i) => withDiskPct(generateMetrics(id, i)));
  const avgCpu  = Math.round(servers.reduce((a, s) => a + s.cpu.usage, 0) / servers.length);
  const avgMem  = Math.round(servers.reduce((a, s) => a + s.memory.percentage, 0) / servers.length);

  res.json({
    success: true,
    summary: {
      totalServers:   servers.length,
      healthyServers: servers.filter((s) => s.status === "healthy").length,
      warningServers: servers.filter((s) => s.status === "warning").length,
      avgCpuUsage:    avgCpu,
      avgMemUsage:    avgMem,
      avgUptime:      parseFloat((servers.reduce((a, s) => a + s.uptime.percentage, 0) / servers.length).toFixed(2)),
    },
  });
});

// ─── Broadcast real-time metrics via Socket.io every 5 seconds
const startMetricsBroadcast = (io) => {
  setInterval(() => {
    const metrics = SERVER_IDS.map((id, i) => withDiskPct(generateMetrics(id, i)));
    io.emit("server_metrics", metrics);
  }, 5000);
};

module.exports = {
  getServersMetrics, getServerMetrics, getServerHistory,
  getMonitorSummary, startMetricsBroadcast,
};
