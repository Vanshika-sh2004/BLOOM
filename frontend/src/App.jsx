import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import { Flower2, LayoutDashboard, CalendarHeart, MessagesSquare, BookOpen, Heart, Sparkles, LogOut } from "lucide-react";
import { useAuth } from "./auth";
import { FlowerField } from "./components/Decor";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Periods from "./pages/Periods";
import QA from "./pages/QA";
import Blogs from "./pages/Blogs";
import Wellness from "./pages/Wellness";
import Assistant from "./pages/Assistant";

const TAB_COLORS = {
  active: {
    pink: "bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-md shadow-brand-200/70",
    blue: "bg-gradient-to-r from-sky-500 to-sky-600 text-white shadow-md shadow-sky-200/70",
    rose: "bg-gradient-to-r from-rose-500 to-rose-600 text-white shadow-md shadow-rose-200/70",
    violet: "bg-gradient-to-r from-violet-500 to-violet-600 text-white shadow-md shadow-violet-200/70",
    amber: "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md shadow-amber-200/70",
    emerald: "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-md shadow-emerald-200/70",
  },
  idle: {
    pink: "text-brown-500 hover:bg-brand-50",
    blue: "text-brown-500 hover:bg-sky-50",
    rose: "text-brown-500 hover:bg-rose-50",
    violet: "text-brown-500 hover:bg-violet-50",
    amber: "text-brown-500 hover:bg-amber-50",
    emerald: "text-brown-500 hover:bg-emerald-50",
  },
};

function NavItem({ to, icon: Icon, label, color = "pink" }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-2 px-4 py-2.5 rounded-2xl text-base font-medium transition ${
          isActive ? TAB_COLORS.active[color] : TAB_COLORS.idle[color]
        }`
      }
    >
      <Icon className="w-5 h-5" />
      <span className="hidden sm:inline">{label}</span>
    </NavLink>
  );
}

export default function App() {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-brand-500">Loading...</div>;
  }

  if (!user) return <Login />;

  return (
    <div className="min-h-screen">
      <FlowerField />
      <header className="glass border-b border-white/60 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-br from-brand-500 to-brand-600 rounded-2xl p-2 shadow">
              <Flower2 className="w-6 h-6 text-white" />
            </div>
            <span className="font-display font-bold text-2xl text-brown-700">Bloom</span>
          </div>
          <nav className="flex items-center gap-1 sm:gap-2">
            <NavItem to="/" icon={LayoutDashboard} label="Dashboard" color="pink" />
            <NavItem to="/periods" icon={CalendarHeart} label="Periods" color="blue" />
            <NavItem to="/wellness" icon={Heart} label="Wellness" color="rose" />
            <NavItem to="/assistant" icon={Sparkles} label="AI" color="violet" />
            <NavItem to="/blogs" icon={BookOpen} label="Journal" color="amber" />
            <NavItem to="/qa" icon={MessagesSquare} label="Q&A" color="emerald" />
          </nav>
          <div className="flex items-center gap-3">
            <span className="text-sm text-brown-500 hidden sm:block">
              {user.username}{user.role === "doctor" ? " (Dr.)" : ""}
            </span>
            <button onClick={logout} className="text-brown-400 hover:text-brand-500">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-8">
        <Routes>
          <Route path="/" element={user.role === "doctor" ? <Navigate to="/qa" /> : <Dashboard />} />
          <Route path="/periods" element={<Periods />} />
          <Route path="/wellness" element={<Wellness />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/blogs" element={<Blogs />} />
          <Route path="/qa" element={<QA />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}
