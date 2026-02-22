import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login }     = useAuth();
  const navigate      = useNavigate();
  const location      = useLocation();
  const from          = location.state?.from?.pathname || null;

  const [form,    setForm]    = useState({ email: "", password: "" });
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      const dest = from || (user.role === "admin" ? "/admin" : "/dashboard");
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cc-bg flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-[400px]">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-cc-accent font-black text-lg mb-4">
            <div className="w-6 h-6 bg-cc-accent rounded-md flex items-center justify-center text-cc-bg font-black text-xs">C</div>
            CloudCore
          </Link>
          <h1 className="text-2xl font-black text-white">Welcome back</h1>
          <p className="text-cc-muted text-sm mt-1">Sign in to your account</p>
        </div>

        <div className="bg-cc-surface border border-cc-border rounded-2xl p-7">
          {error && (
            <div className="mb-5 text-sm text-red-300 bg-red-950/40 border border-red-800/40 rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-cc-muted mb-2">Email</label>
              <input
                type="email" name="email" value={form.email}
                onChange={onChange} required autoComplete="email"
                className="w-full bg-cc-bg border border-cc-border rounded-xl px-4 py-3 text-white text-sm placeholder-cc-muted focus:outline-none focus:border-cc-accent transition-colors"
                placeholder="you@company.com"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-cc-muted">Password</label>
                <Link to="/forgot-password" className="text-xs text-cc-accent hover:opacity-80 transition-opacity">Forgot?</Link>
              </div>
              <input
                type="password" name="password" value={form.password}
                onChange={onChange} required autoComplete="current-password"
                className="w-full bg-cc-bg border border-cc-border rounded-xl px-4 py-3 text-white text-sm placeholder-cc-muted focus:outline-none focus:border-cc-accent transition-colors"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full bg-cc-accent text-cc-bg font-black py-3 rounded-xl text-sm disabled:opacity-50 hover:opacity-90 transition-opacity mt-2"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>

        <p className="text-center text-cc-muted text-sm mt-5">
          No account?{" "}
          <Link to="/register" className="text-cc-accent font-semibold hover:opacity-80 transition-opacity">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
