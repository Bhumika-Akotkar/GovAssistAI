import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Building2,
  BookOpen,
  GitBranch,
  GraduationCap,
  Inbox,
  QrCode,
  Users,
  Menu,
  X,
  ExternalLink,
  LogOut,
} from "lucide-react";
import { Logo } from "../ui/Logo";
import { apiUrl } from "../../lib/apiConfig";

const ADMIN_SECTIONS = [
  { path: "/admin/college", label: "College Settings", icon: Building2 },
  { path: "/admin/knowledge", label: "RAG Knowledge Base", icon: BookOpen },
  { path: "/admin/flows", label: "Custom Flow Builder", icon: GitBranch },
  { path: "/admin/catalog", label: "Courses & Scholarships", icon: GraduationCap },
  { path: "/admin/inquiries", label: "Inquiries & Leads", icon: Inbox },
  { path: "/admin/baileys", label: "WhatsApp QR", icon: QrCode },
  { path: "/admin/users", label: "Users", icon: Users },
];

export function AdminLayout({ title = "Admin Studio", subtitle = "", children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await fetch(apiUrl("/api/auth/logout"), { method: "POST" });
    } catch {
      // ignore
    }
    localStorage.removeItem("citizen_token");
    navigate("/admin/login");
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0D2349] text-slate-200">
      {/* Brand */}
      <div className="flex h-14 items-center justify-between border-b border-white/10 px-4">
        <Link to="/admin/college" className="flex items-center gap-2.5">
          <Logo size={32} className="rounded-md" />
          <div className="leading-tight">
            <div className="font-display text-sm font-bold text-white">HITM Studio</div>
            <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Admin Console
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="grid h-7 w-7 place-items-center rounded-sm text-slate-300 hover:bg-white/10 lg:hidden"
          aria-label="Close sidebar"
        >
          <X size={16} />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin sections">
        <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Modules
        </div>
        {ADMIN_SECTIONS.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium transition ${
                active
                  ? "bg-[#0D9488] text-white font-semibold"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={15} className={active ? "text-white" : "text-slate-400"} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="border-t border-white/10 p-3 space-y-1">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <ExternalLink size={14} className="text-slate-400" />
          <span>Public Portal</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/15 hover:text-rose-200"
        >
          <LogOut size={14} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper text-ink flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-60 lg:shrink-0 border-r border-slate-800">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile Slide-Over Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 transform transition-transform duration-200 lg:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-white text-ink lg:hidden"
              aria-label="Open admin navigation"
            >
              <Menu size={16} />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-bold text-ink leading-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden sm:block truncate text-xs text-ink-3 leading-tight">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/chat"
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-[#123163]/20 bg-[#EEF4FF] px-3 py-1.5 text-xs font-semibold text-[#123163] transition hover:bg-[#123163] hover:text-white"
            >
              <span>Test AI Chat</span>
            </Link>
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink-2 transition hover:border-ink-3 hover:text-ink"
            >
              <ExternalLink size={13} />
              <span>Website</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
            >
              <LogOut size={13} />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}

export default AdminLayout;
