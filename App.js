import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider }   from "./context/AuthContext";
import { SocketProvider } from "./context/SocketContext";
import { ProtectedRoute, RoleRoute } from "./components/ProtectedRoute";
import Navbar    from "./components/Navbar";

// ─── Public pages
import Home     from "./pages/Home";
import Login    from "./pages/Login";
import Register from "./pages/Register";
import Pricing  from "./pages/Pricing";
import Blog     from "./pages/Blog";
import Careers  from "./pages/Careers";
import Contact  from "./pages/Contact";

// ─── Protected pages
import Dashboard from "./pages/Dashboard";

// ─── Admin pages
import AdminPanel from "./pages/AdminPanel";

const NotFound = () => (
  <div className="min-h-screen bg-cc-bg text-white flex flex-col items-center justify-center gap-4">
    <p className="text-8xl font-black text-cc-surface2">404</p>
    <h1 className="text-2xl font-black">Page not found</h1>
    <a href="/" className="text-cc-accent text-sm hover:opacity-80">← Go home</a>
  </div>
);

const Unauthorized = () => (
  <div className="min-h-screen bg-cc-bg text-white flex flex-col items-center justify-center gap-4">
    <p className="text-8xl font-black text-cc-surface2">403</p>
    <h1 className="text-2xl font-black">Not authorized</h1>
    <a href="/dashboard" className="text-cc-accent text-sm hover:opacity-80">← Go to dashboard</a>
  </div>
);

const App = () => (
  <AuthProvider>
    <SocketProvider>
      <Router>
        <Navbar />
        <Routes>
          {/* Public */}
          <Route path="/"           element={<Home />}     />
          <Route path="/login"      element={<Login />}    />
          <Route path="/register"   element={<Register />} />
          <Route path="/pricing"    element={<Pricing />}  />
          <Route path="/blog"       element={<Blog />}     />
          <Route path="/careers"    element={<Careers />}  />
          <Route path="/contact"    element={<Contact />}  />

          {/* Any authenticated user */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard"  element={<Dashboard />} />
          </Route>

          {/* Admin only */}
          <Route element={<RoleRoute roles={["admin"]} />}>
            <Route path="/admin"  element={<AdminPanel />} />
            <Route path="/admin/*" element={<AdminPanel />} />
          </Route>

          {/* Admin + HR */}
          <Route element={<RoleRoute roles={["admin","hr"]} />}>
            <Route path="/hr/*" element={<AdminPanel />} />
          </Route>

          {/* Fallbacks */}
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="*"             element={<NotFound />}     />
        </Routes>
      </Router>
    </SocketProvider>
  </AuthProvider>
);

export default App;
