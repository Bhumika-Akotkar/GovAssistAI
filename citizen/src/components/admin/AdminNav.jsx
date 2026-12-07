import { Link, useLocation, useNavigate } from "react-router-dom";
import { clearAdminSession } from "../../lib/adminApi";

const TABS = [
  { path: "/admin/college", label: "College Settings" },
  { path: "/admin/knowledge", label: "RAG Knowledge Base" },
  { path: "/admin/flows", label: "Custom Flow Builder" },
  { path: "/admin/catalog", label: "Courses & Scholarships" },
  { path: "/admin/inquiries", label: "Inquiries & Leads" },
  { path: "/admin/baileys", label: "WhatsApp QR" },
  { path: "/admin/users", label: "Users" },
];

export function AdminNav({ title, subtitle }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    clearAdminSession();
    navigate("/admin/login");
  };

  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest">
              <Link to="/" className="hover:underline">← Back to Website</Link>
              <span>·</span>
              <span>Admin Studio</span>
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold text-ink">{title}</h1>
            {subtitle && <p className="text-xs text-ink-3">{subtitle}</p>}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink-2 hover:bg-paper-2"
          >
            Sign Out
          </button>
        </div>

        <nav className="mt-4 flex flex-wrap gap-1.5">
          {TABS.map((t) => {
            const active = location.pathname === t.path;
            return (
              <Link
                key={t.path}
                to={t.path}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-forest text-white"
                    : "bg-paper text-ink-2 hover:bg-paper-2 hover:text-ink"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
