import { Link } from "react-router-dom";
import ServiceCard from "../components/ServiceCard";

const STATS = [
  { value: "99.99%", label: "Uptime SLA"     },
  { value: "500+",   label: "Clients served" },
  { value: "24/7",   label: "Expert support" },
  { value: "<50ms",  label: "Response time"  },
];

const FEATURES = [
  { icon: "🖥️", title: "Real-Time Monitoring",    tags: ["Socket.io", "Chart.js"], description: "Live CPU, memory, disk, and network dashboards with 5-second refresh and configurable alert thresholds."    },
  { icon: "🔐", title: "Enterprise Security",      tags: ["JWT", "RBAC", "bcrypt"], description: "Stateless JWT auth, refresh rotation, role-based access control, and bcrypt-hashed credentials throughout." },
  { icon: "💳", title: "Subscription Billing",     tags: ["Stripe", "Webhooks"],   description: "Monthly and annual plans with Stripe checkout, automated renewal, invoice generation, and webhook handling."  },
  { icon: "🎫", title: "Support Ticket System",    tags: ["Real-time", "SLA"],     description: "Full helpdesk with priority queues, admin assignment, Socket.io push notifications, and SLA tracking."       },
  { icon: "📝", title: "Headless Blog CMS",        tags: ["SEO", "Markdown"],      description: "Built-in content management with SEO metadata, categories, scheduled publishing, and view analytics."        },
  { icon: "👥", title: "Applicant Tracking",       tags: ["ATS", "Pipelines"],     description: "Post jobs, accept resume uploads, track candidates through a full hiring pipeline by department."            },
  { icon: "📊", title: "Admin Analytics",          tags: ["MRR", "Trends"],        description: "Platform-wide revenue, user growth, and ticket volume dashboards for operational intelligence."              },
  { icon: "🐳", title: "DevOps Ready",             tags: ["Docker", "CI/CD"],      description: "Docker Compose setup, GitHub Actions CI/CD pipeline, and environment-aware configuration out of the box."    },
  { icon: "🌐", title: "Multi-Tenant Architecture",tags: ["MERN", "REST API"],     description: "Clean separation of concerns — React frontend, Express REST API, MongoDB — deployed independently."          },
];

const Home = () => (
  <div className="bg-cc-bg text-white">
    {/* Hero */}
    <section className="relative overflow-hidden">
      {/* Background grid */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:48px_48px]" />
      {/* Glow */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-cc-accent/5 rounded-full blur-3xl" />

      <div className="relative max-w-6xl mx-auto px-6 pt-28 pb-24 text-center">
        <div className="inline-flex items-center gap-2.5 border border-cc-accent/30 bg-cc-accent/5 text-cc-accent text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full mb-8">
          <span className="w-1.5 h-1.5 bg-cc-green rounded-full animate-pulse" />
          Enterprise Infrastructure Platform
        </div>

        <h1 className="text-[clamp(2.6rem,5.5vw,4.5rem)] font-black leading-[1.05] tracking-tight mb-6">
          One Platform for Your<br />
          <span className="text-cc-accent">Entire Infrastructure</span>
        </h1>

        <p className="text-cc-muted text-lg max-w-2xl mx-auto leading-relaxed mb-10">
          CloudCore unifies server monitoring, client management, billing, helpdesk, content, and hiring — eliminating the tool sprawl that slows modern IT teams down.
        </p>

        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link
            to="/register"
            className="bg-cc-accent text-cc-bg font-bold px-8 py-3.5 rounded-xl hover:opacity-90 transition-opacity text-sm"
          >
            Start free trial →
          </Link>
          <Link
            to="/pricing"
            className="border border-cc-border text-white font-semibold px-8 py-3.5 rounded-xl hover:border-cc-accent/50 transition-colors text-sm"
          >
            View pricing
          </Link>
        </div>
      </div>
    </section>

    {/* Stats bar */}
    <section className="border-y border-cc-border bg-cc-surface">
      <div className="max-w-5xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
        {STATS.map((s) => (
          <div key={s.label}>
            <div className="text-3xl font-black text-cc-accent font-mono">{s.value}</div>
            <div className="text-cc-muted text-xs font-semibold uppercase tracking-wider mt-1.5">{s.label}</div>
          </div>
        ))}
      </div>
    </section>

    {/* Features grid */}
    <section className="max-w-6xl mx-auto px-6 py-24">
      <div className="text-center mb-16">
        <h2 className="text-4xl font-black mb-4 tracking-tight">Everything in One Place</h2>
        <p className="text-cc-muted text-lg max-w-xl mx-auto">
          Replace eight separate SaaS tools with a single, self-hosted platform you control completely.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {FEATURES.map((f) => (
          <ServiceCard key={f.title} {...f} />
        ))}
      </div>
    </section>

    {/* CTA */}
    <section className="max-w-4xl mx-auto px-6 pb-28">
      <div className="relative overflow-hidden border border-cc-accent/30 bg-cc-accent/5 rounded-3xl p-14 text-center">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(14,165,233,0.08),transparent_70%)]" />
        <h2 className="relative text-4xl font-black tracking-tight mb-4">Ready to consolidate your stack?</h2>
        <p className="relative text-cc-muted mb-8 text-lg">Join 500+ infrastructure teams that run their operations on CloudCore.</p>
        <Link
          to="/register"
          className="relative inline-block bg-cc-accent text-cc-bg font-bold px-9 py-4 rounded-xl hover:opacity-90 transition-opacity"
        >
          Get started for free
        </Link>
      </div>
    </section>
  </div>
);

export default Home;
