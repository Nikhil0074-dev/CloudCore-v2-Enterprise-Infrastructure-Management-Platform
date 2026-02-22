import { useState } from "react";
import PricingCard from "../components/PricingCard";
import api from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

const PLANS = [
  {
    plan:  "Starter",
    price: 49,
    features: [
      "Up to 5 servers",
      "10 GB cloud storage",
      "Basic monitoring & alerts",
      "Email support (48h SLA)",
      "Uptime tracking",
    ],
  },
  {
    plan:        "Pro",
    price:       149,
    recommended: true,
    features: [
      "Up to 25 servers",
      "100 GB cloud storage",
      "Advanced monitoring",
      "Priority support (8h SLA)",
      "REST API access",
      "Custom dashboards",
      "Ticket analytics",
    ],
  },
  {
    plan:  "Enterprise",
    price: 499,
    features: [
      "Unlimited servers",
      "1 TB cloud storage",
      "Real-time monitoring",
      "24/7 phone & email support",
      "99.99% uptime SLA",
      "Dedicated account manager",
      "Custom integrations",
      "White-glove onboarding",
    ],
  },
];

const FAQ = [
  { q: "Can I switch plans?",        a: "Yes — upgrade or downgrade any time from your client dashboard. Changes are prorated." },
  { q: "Is there a free trial?",     a: "The Pro plan includes a 14-day free trial. No credit card required to start." },
  { q: "What payment methods?",      a: "Visa, Mastercard, American Express, and ACH transfers via Stripe." },
  { q: "Can I cancel any time?",     a: "Absolutely. Cancel from your dashboard and access continues until the billing period ends." },
  { q: "Is Enterprise fully custom?",a: "Yes — we'll work with your team to design a plan that fits your specific infrastructure needs." },
];

const Pricing = () => {
  const { user }              = useAuth();
  const [billing, setBilling] = useState("monthly");
  const [loading, setLoading] = useState(null);

  const handleSelect = async (planName, billingCycle) => {
    if (!user) {
      window.location.href = `/register?plan=${planName}`;
      return;
    }
    if (planName === "Enterprise") {
      window.location.href = "/contact";
      return;
    }
    setLoading(planName);
    try {
      const { data } = await api.post("/subscriptions/checkout", { planName, billingCycle });
      window.location.href = data.url;
    } catch {
      alert("Failed to start checkout. Please try again.");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-cc-bg text-white py-24 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <h1 className="text-5xl font-black tracking-tight mb-4">Simple Pricing</h1>
          <p className="text-cc-muted text-lg max-w-xl mx-auto">
            Transparent, usage-based plans with no hidden fees. All plans include a 14-day free trial.
          </p>

          {/* Billing toggle */}
          <div className="inline-flex items-center gap-1 bg-cc-surface border border-cc-border rounded-xl p-1 mt-8">
            {["monthly", "annual"].map((b) => (
              <button
                key={b}
                onClick={() => setBilling(b)}
                className={`px-6 py-2 rounded-lg text-sm font-bold transition-all capitalize ${
                  billing === b ? "bg-cc-accent text-cc-bg" : "text-cc-muted hover:text-white"
                }`}
              >
                {b}
                {b === "annual" && (
                  <span className="ml-2 text-cc-green text-[10px] font-black">SAVE 17%</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-20">
          {PLANS.map((p) => (
            <PricingCard
              key={p.plan}
              {...p}
              billingCycle={billing}
              onSelect={(plan) => handleSelect(plan, billing)}
            />
          ))}
        </div>

        {/* Feature comparison table */}
        <div className="bg-cc-surface border border-cc-border rounded-2xl overflow-hidden mb-20">
          <div className="px-6 py-4 border-b border-cc-border">
            <h2 className="font-black">Feature comparison</h2>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-cc-surface2">
                <th className="px-6 py-3 text-left text-xs font-bold text-cc-muted uppercase tracking-wider">Feature</th>
                {["Starter","Pro","Enterprise"].map((p) => (
                  <th key={p} className="px-4 py-3 text-center text-xs font-bold text-cc-muted uppercase tracking-wider">{p}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["Servers",           "5",          "25",          "Unlimited"],
                ["Storage",           "10 GB",      "100 GB",      "1 TB"],
                ["Monitoring refresh","60s",         "15s",         "5s (real-time)"],
                ["Support SLA",       "48 hours",   "8 hours",     "1 hour (24/7)"],
                ["API access",        "—",          "✓",           "✓"],
                ["Custom dashboards", "—",          "✓",           "✓"],
                ["Dedicated manager", "—",          "—",           "✓"],
                ["Uptime SLA",        "99.9%",      "99.95%",      "99.99%"],
              ].map(([feature, ...vals]) => (
                <tr key={feature} className="border-t border-cc-border/40">
                  <td className="px-6 py-3 text-cc-muted font-medium">{feature}</td>
                  {vals.map((v, i) => (
                    <td key={i} className={`px-4 py-3 text-center font-mono text-xs ${v === "—" ? "text-cc-muted" : v === "✓" ? "text-cc-green" : "text-white"}`}>
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* FAQ */}
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-black text-center mb-10">FAQ</h2>
          <div className="space-y-0">
            {FAQ.map(({ q, a }) => (
              <div key={q} className="border-b border-cc-border py-6">
                <h3 className="font-bold mb-2">{q}</h3>
                <p className="text-cc-muted text-sm leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Pricing;
