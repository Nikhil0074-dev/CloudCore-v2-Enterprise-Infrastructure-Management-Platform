import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import api from "../api/axiosClient";
import { useSocket } from "../context/SocketContext";

const TABS = ["Overview", "Tickets", "Users", "Blog", "Jobs", "Subscriptions"];

const BigStat = ({ label, value, change, color = "#0ea5e9" }) => (
  <div className="bg-cc-surface border border-cc-border rounded-2xl p-6">
    <p className="text-xs font-bold uppercase tracking-wider text-cc-muted mb-3">{label}</p>
    <p className="text-4xl font-black font-mono" style={{ color }}>{value}</p>
    {change && <p className="text-xs text-cc-green mt-2 font-semibold">{change}</p>}
  </div>
);

const Pill = ({ status }) => {
  const map = {
    open:        "bg-green-950/50 text-green-400",
    in_progress: "bg-yellow-950/50 text-yellow-400",
    resolved:    "bg-cc-surface2 text-cc-muted",
    closed:      "bg-cc-surface2 text-cc-muted",
    critical:    "bg-red-950/50 text-red-400",
    high:        "bg-orange-950/50 text-orange-400",
    medium:      "bg-yellow-950/50 text-yellow-400",
    low:         "bg-cc-surface2 text-cc-muted",
    active:      "bg-green-950/50 text-green-400",
    published:   "bg-green-950/50 text-green-400",
    draft:       "bg-cc-surface2 text-cc-muted",
    admin:       "bg-purple-950/50 text-purple-400",
    client:      "bg-blue-950/50 text-blue-400",
    hr:          "bg-teal-950/50 text-teal-400",
  };
  return (
    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${map[status] || map.draft}`}>
      {status?.replace("_", " ")}
    </span>
  );
};

const AdminPanel = () => {
  const [tab,     setTab]     = useState("Overview");
  const [stats,   setStats]   = useState(null);
  const [tickets, setTickets] = useState([]);
  const [users,   setUsers]   = useState([]);
  const [posts,   setPosts]   = useState([]);
  const [jobs,    setJobs]    = useState([]);
  const [revenue, setRevenue] = useState([]);
  const [loading, setLoading] = useState(true);
  const { socket } = useSocket();

  const load = useCallback(async () => {
    try {
      const [statsRes, ticketRes, blogRes, jobRes, revenueRes] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/tickets", { params: { limit: 50 } }),
        api.get("/blog",    { params: { status: "all", limit: 30 } }),
        api.get("/jobs",    { params: { limit: 20 } }),
        api.get("/admin/revenue"),
      ]);
      setStats  (statsRes.data.stats);
      setTickets(ticketRes.data.tickets || []);
      setPosts  (blogRes.data.posts     || []);
      setJobs   (jobRes.data.jobs       || []);
      setRevenue(revenueRes.data.revenue || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!socket) return;
    socket.on("new_ticket",  load);
    socket.on("ticket_reply", load);
    return () => { socket.off("new_ticket"); socket.off("ticket_reply"); };
  }, [socket, load]);

  const updateTicketStatus = async (id, status) => {
    await api.put(`/tickets/${id}`, { status });
    setTickets((p) => p.map((t) => t._id === id ? { ...t, status } : t));
  };

  const deletePost = async (id) => {
    if (!window.confirm("Delete this post?")) return;
    await api.delete(`/blog/${id}`);
    setPosts((p) => p.filter((post) => post._id !== id));
  };

  const toggleUserActive = async (id, current) => {
    await api.put(`/admin/users/${id}`, { isActive: !current });
    setUsers((p) => p.map((u) => u._id === id ? { ...u, isActive: !current } : u));
  };

  if (loading) {
    return <div className="min-h-screen bg-cc-bg flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-cc-accent border-t-transparent rounded-full animate-spin" />
    </div>;
  }

  return (
    <div className="min-h-screen bg-cc-bg text-white">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-black">Admin Panel</h1>
            <p className="text-cc-muted text-sm mt-1">Platform management &amp; analytics</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-cc-muted">
            <span className="w-1.5 h-1.5 bg-cc-green rounded-full animate-pulse" />
            Live data
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-cc-surface border border-cc-border rounded-xl p-1 mb-8 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap uppercase tracking-wider transition-all ${
                tab === t ? "bg-cc-accent text-cc-bg" : "text-cc-muted hover:text-white"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW ── */}
        {tab === "Overview" && stats && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <BigStat label="Total Users"      value={stats.users.total}              change={`+${stats.users.newThisMonth} this month`} color="#0ea5e9" />
              <BigStat label="Monthly Revenue"  value={`$${(stats.subscriptions.mrr / 1000).toFixed(1)}k`} change="Active subscriptions"   color="#34d399" />
              <BigStat label="Open Tickets"     value={stats.tickets.open}             change={`${stats.tickets.total} total`}             color="#fbbf24" />
              <BigStat label="Active Subs"      value={stats.subscriptions.active}     change={`${stats.content.posts} published posts`}   color="#a78bfa" />
            </div>

            {revenue.length > 0 && (
              <div className="bg-cc-surface border border-cc-border rounded-2xl p-6 mb-6">
                <h2 className="font-black mb-6">Monthly Revenue</h2>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={revenue}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="_id.month" tickFormatter={(m) => ["","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][m]} tick={{ fill: "#4b5563", fontSize: 11 }} />
                    <YAxis tick={{ fill: "#4b5563", fontSize: 11 }} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
                    <Tooltip contentStyle={{ background: "#0f1923", border: "1px solid #1f2d3d", borderRadius: 8 }} />
                    <Bar dataKey="total" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </>
        )}

        {/* ── TICKETS ── */}
        {tab === "Tickets" && (
          <div className="bg-cc-surface border border-cc-border rounded-2xl overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-cc-surface2 text-left">
                  {["Ticket #", "Client", "Subject", "Priority", "Status", "Created", "Action"].map((h) => (
                    <th key={h} className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-cc-muted">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t._id} className="border-t border-cc-border/40 hover:bg-cc-surface2/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-cc-accent">{t.ticketNumber}</td>
                    <td className="px-4 py-3 text-white">{t.userId?.name || "—"}</td>
                    <td className="px-4 py-3 text-cc-muted max-w-[240px] truncate">{t.subject}</td>
                    <td className="px-4 py-3"><Pill status={t.priority} /></td>
                    <td className="px-4 py-3">
                      <select
                        value={t.status}
                        onChange={(e) => updateTicketStatus(t._id, e.target.value)}
                        className="bg-cc-bg border border-cc-border rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-cc-accent"
                      >
                        {["open","in_progress","waiting_on_client","resolved","closed"].map((s) => (
                          <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-xs text-cc-muted">{new Date(t.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <Link to={`/admin/tickets/${t._id}`} className="text-xs text-cc-accent hover:opacity-80 font-semibold">Reply</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── BLOG ── */}
        {tab === "Blog" && (
          <>
            <div className="flex justify-end mb-4">
              <Link to="/admin/blog/new" className="bg-cc-accent text-cc-bg font-bold text-xs px-4 py-2.5 rounded-xl hover:opacity-90">
                + New Post
              </Link>
            </div>
            <div className="bg-cc-surface border border-cc-border rounded-2xl overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-cc-surface2">
                    {["Title","Category","Status","Views","Date","Actions"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-cc-muted">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {posts.map((p) => (
                    <tr key={p._id} className="border-t border-cc-border/40 hover:bg-cc-surface2/30">
                      <td className="px-4 py-3 font-semibold max-w-[260px] truncate">{p.title}</td>
                      <td className="px-4 py-3 text-cc-muted text-xs">{p.category}</td>
                      <td className="px-4 py-3"><Pill status={p.status} /></td>
                      <td className="px-4 py-3 font-mono text-xs text-cc-muted">{p.views ?? 0}</td>
                      <td className="px-4 py-3 text-xs text-cc-muted">{new Date(p.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3 flex gap-3">
                        <Link to={`/admin/blog/${p._id}/edit`} className="text-xs text-cc-accent font-semibold hover:opacity-80">Edit</Link>
                        <button onClick={() => deletePost(p._id)} className="text-xs text-red-400 font-semibold hover:opacity-80">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ── JOBS ── */}
        {tab === "Jobs" && (
          <>
            <div className="flex justify-end mb-4">
              <Link to="/admin/jobs/new" className="bg-cc-accent text-cc-bg font-bold text-xs px-4 py-2.5 rounded-xl hover:opacity-90">
                + Post Job
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {jobs.map((j) => (
                <div key={j._id} className="bg-cc-surface border border-cc-border rounded-2xl p-5">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-bold">{j.title}</p>
                      <p className="text-xs text-cc-muted mt-0.5">{j.department} · {j.location}</p>
                    </div>
                    <Pill status={j.status} />
                  </div>
                  <p className="text-xs text-cc-muted mb-4">{j.type} · {j.remote ? "Remote" : "On-site"}</p>
                  <Link to={`/admin/jobs/${j._id}/applications`} className="text-xs text-cc-accent font-semibold hover:opacity-80">
                    View Applications →
                  </Link>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ── SUBSCRIPTIONS ── */}
        {tab === "Subscriptions" && (
          <div className="bg-cc-surface border border-cc-border rounded-2xl overflow-x-auto">
            <div className="px-6 py-4 border-b border-cc-border">
              <h2 className="font-black">Active Subscriptions</h2>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-cc-surface2">
                  {["Client","Plan","Billing","Status","Price","Expires"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-cc-muted">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { name: "Alice Morgan",  plan: "Enterprise", billing: "Annual",  status: "active", price: 4990, expires: "2027-02-01" },
                  { name: "Bob Chen",      plan: "Pro",        billing: "Monthly", status: "active", price: 149,  expires: "2026-03-15" },
                  { name: "Dev Patel",     plan: "Starter",    billing: "Monthly", status: "active", price: 49,   expires: "2026-03-22" },
                ].map((s, i) => (
                  <tr key={i} className="border-t border-cc-border/40 hover:bg-cc-surface2/30">
                    <td className="px-4 py-3 font-semibold">{s.name}</td>
                    <td className="px-4 py-3 text-cc-muted">{s.plan}</td>
                    <td className="px-4 py-3 text-cc-muted text-xs">{s.billing}</td>
                    <td className="px-4 py-3"><Pill status={s.status} /></td>
                    <td className="px-4 py-3 font-mono text-cc-green">${s.price.toLocaleString()}</td>
                    <td className="px-4 py-3 text-xs text-cc-muted">{new Date(s.expires).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
