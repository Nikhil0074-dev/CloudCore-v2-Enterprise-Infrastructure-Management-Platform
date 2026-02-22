import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const { register } = useAuth();
  const navigate     = useNavigate();

  const [form, setForm] = useState({
    name: "", email: "", password: "", confirmPassword: "", company: "",
  });
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      return setError("Passwords do not match");
    }
    if (form.password.length < 8) {
      return setError("Password must be at least 8 characters");
    }
    setError("");
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password, company: form.company });
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: "name",            label: "Full name",        type: "text",     placeholder: "Jane Smith"         },
    { name: "company",         label: "Company (optional)", type: "text",   placeholder: "Acme Corp"          },
    { name: "email",           label: "Work email",       type: "email",    placeholder: "you@company.com"    },
    { name: "password",        label: "Password",         type: "password", placeholder: "Min. 8 characters"  },
    { name: "confirmPassword", label: "Confirm password", type: "password", placeholder: "••••••••"           },
  ];

  return (
    <div className="min-h-screen bg-cc-bg flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-[440px]">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-cc-accent font-black text-lg mb-4">
            <div className="w-6 h-6 bg-cc-accent rounded-md flex items-center justify-center text-cc-bg font-black text-xs">C</div>
            CloudCore
          </Link>
          <h1 className="text-2xl font-black text-white">Create your account</h1>
          <p className="text-cc-muted text-sm mt-1">Start with a 14-day free trial</p>
        </div>

        <div className="bg-cc-surface border border-cc-border rounded-2xl p-7">
          {error && (
            <div className="mb-5 text-sm text-red-300 bg-red-950/40 border border-red-800/40 rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            {fields.map(({ name, label, type, placeholder }) => (
              <div key={name}>
                <label className="block text-xs font-bold uppercase tracking-wider text-cc-muted mb-2">{label}</label>
                <input
                  type={type} name={name} value={form[name]}
                  onChange={onChange}
                  required={name !== "company"}
                  className="w-full bg-cc-bg border border-cc-border rounded-xl px-4 py-3 text-white text-sm placeholder-cc-muted focus:outline-none focus:border-cc-accent transition-colors"
                  placeholder={placeholder}
                />
              </div>
            ))}

            <button
              type="submit" disabled={loading}
              className="w-full bg-cc-accent text-cc-bg font-black py-3 rounded-xl text-sm disabled:opacity-50 hover:opacity-90 transition-opacity mt-2"
            >
              {loading ? "Creating account…" : "Create account"}
            </button>

            <p className="text-center text-xs text-cc-muted">
              By signing up you agree to our{" "}
              <a href="#" className="text-cc-accent hover:opacity-80">Terms of Service</a>
            </p>
          </form>
        </div>

        <p className="text-center text-cc-muted text-sm mt-5">
          Already have an account?{" "}
          <Link to="/login" className="text-cc-accent font-semibold hover:opacity-80 transition-opacity">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
