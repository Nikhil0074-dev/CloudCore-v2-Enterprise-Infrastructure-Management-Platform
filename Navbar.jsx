import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_LINKS = [
  { to: "/services",  label: "Services" },
  { to: "/pricing",   label: "Pricing"  },
  { to: "/blog",      label: "Blog"     },
  { to: "/careers",   label: "Careers"  },
  { to: "/contact",   label: "Contact"  },
];

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate   = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const dashHref = isAdmin ? "/admin" : "/dashboard";

  return (
    <header className="sticky top-0 z-50 bg-cc-bg/90 backdrop-blur-md border-b border-cc-border">
      <nav className="max-w-7xl mx-auto px-5 h-[62px] flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="relative">
            <div className="w-7 h-7 bg-cc-accent rounded-md flex items-center justify-center font-black text-cc-bg text-sm">C</div>
            <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-cc-green rounded-full animate-pulse" />
          </div>
          <span className="font-black text-base tracking-tight text-white">CloudCore</span>
        </Link>

        {/* Desktop nav */}
        <ul className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ to, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `px-3.5 py-1.5 rounded-md text-sm font-semibold transition-colors ${
                    isActive
                      ? "text-white bg-cc-surface2"
                      : "text-cc-muted hover:text-white"
                  }`
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Auth actions */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link
                to={dashHref}
                className="text-sm font-bold bg-cc-accent text-cc-bg px-4 py-1.5 rounded-lg hover:opacity-90 transition-opacity"
              >
                {isAdmin ? "Admin Panel" : "Dashboard"}
              </Link>
              <button
                onClick={handleLogout}
                className="text-sm font-medium text-cc-muted hover:text-white transition-colors"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login"    className="text-sm font-medium text-cc-muted hover:text-white transition-colors">Sign in</Link>
              <Link to="/register" className="text-sm font-bold bg-cc-accent text-cc-bg px-4 py-1.5 rounded-lg hover:opacity-90 transition-opacity">
                Get started
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden text-cc-muted hover:text-white p-1 transition-colors"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-cc-border bg-cc-surface px-5 py-4 flex flex-col gap-1">
          {NAV_LINKS.map(({ to, label }) => (
            <Link
              key={to} to={to}
              onClick={() => setOpen(false)}
              className="text-sm font-semibold text-cc-muted hover:text-white py-2 transition-colors"
            >
              {label}
            </Link>
          ))}
          <hr className="border-cc-border my-2" />
          {user ? (
            <>
              <Link to={dashHref} onClick={() => setOpen(false)} className="text-sm font-bold text-cc-accent py-2">
                {isAdmin ? "Admin Panel" : "Dashboard"}
              </Link>
              <button onClick={handleLogout} className="text-sm text-left text-red-400 font-medium py-2">Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login"    onClick={() => setOpen(false)} className="text-sm font-semibold text-cc-muted py-2">Sign in</Link>
              <Link to="/register" onClick={() => setOpen(false)} className="text-sm font-bold text-cc-accent py-2">Get started</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
