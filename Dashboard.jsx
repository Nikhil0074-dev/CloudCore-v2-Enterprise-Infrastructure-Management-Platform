import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import api from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";

// ─── Sub-components
const KpiCard = ({ label, value, sub, color = "#0ea5e9" }) => (
  <div className="bg-cc-surface border border-cc-border rounded-2xl p-5 relative overflow-hidden">
    <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(to right, ${color}, transparent)` }} />
    <p className="text-xs font-bold uppercase tracking-wider text-cc-muted">{label}</p>
    <p className="text-3xl font-black mt-2 font-mono" style={{ color }}>{value}</p>
    {sub && <p className="text-xs text-cc-muted mt-1">{sub}</p>}
  </div>
);

const ServerCard = ({ server }) => {
  const color = server.status === "critical" ? "#f87171" : server.status === "warning" ? "#fbbf24" : "#34d399";
  return (
    <div className="bg-cc-surface border border-cc-border rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="font-bold text-sm font-mono">{server.name || server.serverId}</p>
          <p className="text-xs text-cc-muted">{server.region}</p>
        </div>
        <span className="flex items-center gap-1.5 text-xs font-semibold" style={{ color }}>
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: color }} />
          {server.status}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center text-xs mb-4">
        {[
          { label: "CPU",    value: `${server.cpu?.usage}%`,    color: "#0ea5e9" },
          { label: "Memory", value: `${server.memory?.percentage}%`, color: "#a78bfa" },
          { label: "Uptime", value: `${server.uptime?.percentage?.toFixed(1)}%`, color: "#34d399" },
        ].map(({ label, value, color: c }) => (
          <div key={label}>
            <div className="text-base font-black font-mono" style={{ color: c }}>{value}</div>
            <div className="text-cc-muted mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      <div className="h-1 bg-cc-surface2 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${server.cpu?.usage}%`, background: color }}
        />
      </div>
    </div>
  );
};

const StatusPill = ({ status }) => {
  const map = {
    open:             "bg-green-950/50 text-green-400",
    in_progress:      "bg-yellow-950/50 text-yellow-400",
    waiting_on_client:"bg-blue-950/50 text-blue-400",
    resolved:         "bg-cc-surface2 text-cc-muted",
    closed:           "bg-cc-surface2 text-cc-muted",
  };
  return (
    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${map[status] || map.closed}`}>
      {status?.replace("_", " ")}
    </span>
  );
};

// ─── Main Dashboard
const Dashboard = () => {
  const { user }          = useAuth();
  const { socket }        = useSocket();
  const [servers,  setServers]  = useState([]);
  const [history,  setHistory]  = useState([]);
  const [tickets,  setTickets]  = useState([]);
  const [sub,      setSub]      = useState(null);
  const [loading,  setLoading]  = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [serverRes, historyRes, ticketRes, subRes] = await Promise.all([
        api.get("/monitor/servers"),
        api.get("/monitor/servers/srv-01/history"),
        api.get("/tickets/my", { params: { limit: 5 } }),
        api.get("/subscriptions/my"),
      ]);
      setServers(serverRes.data.servers || []);
      setHistory(historyRes.data.history || []);
      setTickets(ticketRes.data.tickets || []);
      setSub(subRes.data.subscription);
    } catch (err) {
      console.error("Dashboard load error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    if (!socket) return;
    socket.on("server_metrics", (metrics) => setServers(metrics));
    socket.on("ticket_updated", () => loadData());
    return () => {
      socket.off("server_metrics");
      socket.off("ticket_updated");
    };
  }, [socket, loadData]);

  if (loading) {
    return (
      <div className="min-h-screen bg-cc-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cc-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const openTickets = tickets.filter((t) => !["closed", "resolved"].includes(t.status)).length;
  const avgCpu = servers.length
    ? Math.round(servers.reduce((a, s) => a + (s.cpu?.usage || 0), 0) / servers.length)
    : 0;

  return (
    <div className="min-h-screen bg-cc-bg text-white">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-black">
              Welcome back, {user.name.split(" ")[0]} 👋
            </h1>
            <p className="text-cc-muted text-sm mt-1">Real-time infrastructure overview</p>
          </div>
          <Link
            to="/tickets/new"
            className="bg-cc-accent text-cc-bg font-bold text-sm px-5 py-2.5 rounded-xl hover:opacity-90 transition-opacity"
          >
            + New Ticket
          </Link>
        </div>

        {/* Subscription banner */}
        {sub ? (
          <div className="mb-6 flex items-center justify-between bg-cc-surface border border-cc-border rounded-2xl px-5 py-3.5">
            <div className="flex items-center gap-3">
              <span className="text-xs font-black uppercase tracking-wider bg-cc-accent/10 text-cc-accent px-2.5 py-1 rounded-md">{sub.planName}</span>
              <span className="text-cc-muted text-sm">Active subscription · renews {new Date(sub.expiryDate).toLocaleDateString()}</span>
            </div>
            <Link to="/pricing" className="text-xs text-cc-accent font-semibold hover:opacity-80">Upgrade →</Link>
          </div>
        ) : (
          <div className="mb-6 flex items-center justify-between bg-yellow-950/30 border border-yellow-800/40 rounded-2xl px-5 py-3.5">
            <p className="text-yellow-400 text-sm font-semibold">⚠ No active subscription</p>
            <Link to="/pricing" className="text-xs bg-yellow-500 text-black font-bold px-4 py-1.5 rounded-lg hover:opacity-90">Choose a plan</Link>
          </div>
        )}

        {/* KPI grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <KpiCard label="Active servers"  value={servers.length}  sub="All operational"     color="#34d399" />
          <KpiCard label="Avg CPU"         value={`${avgCpu}%`}    sub="Across all servers"  color="#0ea5e9" />
          <KpiCard label="Open tickets"    value={openTickets}     sub={`${tickets.length} total`} color="#fbbf24" />
          <KpiCard label="Plan"            value={sub?.planName || "—"} sub={sub?.status || "No plan"} color="#a78bfa" />
        </div>

        {/* Chart */}
        <div className="bg-cc-surface border border-cc-border rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-black">CPU & Memory — Last 24h</h2>
            <div className="flex gap-4 text-xs text-cc-muted">
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-cc-accent inline-block rounded" />CPU</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-[#a78bfa] inline-block rounded" />Memory</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="time" tickFormatter={(t) => `${new Date(t).getHours()}h`} tick={{ fill: "#4b5563", fontSize: 11 }} />
              <YAxis unit="%" tick={{ fill: "#4b5563", fontSize: 11 }} domain={[0, 100]} />
              <Tooltip
                contentStyle={{ background: "#0f1923", border: "1px solid #1f2d3d", borderRadius: 8, fontSize: 12 }}
                labelFormatter={(t) => new Date(t).toLocaleTimeString()}
              />
              <Line type="monotone" dataKey="cpu"    stroke="#0ea5e9" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="memory" stroke="#a78bfa" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Servers */}
        <div className="mb-6">
          <h2 className="font-black mb-4">Server Status</h2>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {servers.slice(0, 6).map((s) => <ServerCard key={s.serverId} server={s} />)}
          </div>
        </div>

        {/* Tickets */}
        <div className="bg-cc-surface border border-cc-border rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-cc-border">
            <h2 className="font-black">Recent Tickets</h2>
            <Link to="/tickets" className="text-xs text-cc-accent font-semibold hover:opacity-80">View all</Link>
          </div>
          {tickets.length === 0 ? (
            <div className="px-6 py-10 text-center text-cc-muted text-sm">No tickets yet</div>
          ) : (
            tickets.map((t) => (
              <div key={t._id} className="flex items-center justify-between px-6 py-4 border-b border-cc-border/50 last:border-0 hover:bg-cc-surface2/40 transition-colors">
                <div>
                  <p className="text-sm font-semibold">{t.subject}</p>
                  <p className="text-xs text-cc-muted mt-0.5 font-mono">#{t.ticketNumber} · {new Date(t.createdAt).toLocaleDateString()}</p>
                </div>
                <StatusPill status={t.status} />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
