import { useState } from "react";

const Contact = () => {
  const [form,    setForm]    = useState({ name: "", email: "", company: "", message: "" });
  const [sent,    setSent]    = useState(false);
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000)); // Simulate API call
    setSent(true);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-cc-bg text-white py-20 px-6">
      <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-16 items-start">
        {/* Left */}
        <div>
          <h1 className="text-5xl font-black tracking-tight mb-4">Get in touch</h1>
          <p className="text-cc-muted text-lg leading-relaxed mb-10">
            Have a question about CloudCore? Want to discuss Enterprise pricing? We'd love to hear from you.
          </p>

          <div className="space-y-5">
            {[
              { icon: "📧", label: "Email",   value: "hello@cloudcore.io"  },
              { icon: "💬", label: "Sales",   value: "sales@cloudcore.io"  },
              { icon: "🆘", label: "Support", value: "support@cloudcore.io"},
            ].map(({ icon, label, value }) => (
              <div key={label} className="flex items-center gap-4">
                <div className="w-10 h-10 bg-cc-surface border border-cc-border rounded-xl flex items-center justify-center text-lg">
                  {icon}
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-cc-muted">{label}</p>
                  <a href={`mailto:${value}`} className="text-cc-accent hover:opacity-80 text-sm">{value}</a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Form */}
        <div className="bg-cc-surface border border-cc-border rounded-2xl p-8">
          {sent ? (
            <div className="text-center py-8">
              <div className="text-5xl mb-4">✅</div>
              <h2 className="font-black text-xl mb-2">Message sent!</h2>
              <p className="text-cc-muted text-sm">We typically respond within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4">
              <h2 className="font-black text-lg mb-6">Send us a message</h2>
              {[
                { name: "name",    label: "Name",             type: "text",  placeholder: "Your name"           },
                { name: "email",   label: "Work email",       type: "email", placeholder: "you@company.com"     },
                { name: "company", label: "Company",          type: "text",  placeholder: "Acme Corp (optional)" },
              ].map(({ name, label, type, placeholder }) => (
                <div key={name}>
                  <label className="block text-xs font-bold uppercase tracking-wider text-cc-muted mb-2">{label}</label>
                  <input
                    type={type} name={name} value={form[name]}
                    onChange={onChange} required={name !== "company"}
                    placeholder={placeholder}
                    className="w-full bg-cc-bg border border-cc-border rounded-xl px-4 py-3 text-sm text-white placeholder-cc-muted focus:outline-none focus:border-cc-accent transition-colors"
                  />
                </div>
              ))}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-cc-muted mb-2">Message</label>
                <textarea
                  name="message" value={form.message} onChange={onChange} required
                  rows={5} placeholder="Tell us about your infrastructure needs…"
                  className="w-full bg-cc-bg border border-cc-border rounded-xl px-4 py-3 text-sm text-white placeholder-cc-muted focus:outline-none focus:border-cc-accent transition-colors resize-none"
                />
              </div>
              <button
                type="submit" disabled={loading}
                className="w-full bg-cc-accent text-cc-bg font-black py-3 rounded-xl text-sm hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                {loading ? "Sending…" : "Send message"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Contact;
