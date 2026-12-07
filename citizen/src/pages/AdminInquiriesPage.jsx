import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AdminNav } from "../components/admin/AdminNav";
import { adminFetch, getAdminToken } from "../lib/adminApi";

const STATUSES = ["new", "contacted", "counseling_booked", "admitted", "closed"];

export default function AdminInquiriesPage() {
  const navigate = useNavigate();
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminFetch("/api/college/inquiries");
      if (res.status === 401 || res.status === 403) {
        navigate("/admin/login");
        return;
      }
      if (res.ok) setInquiries(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!getAdminToken()) {
      navigate("/admin/login");
      return;
    }
    load();
  }, [navigate]);

  const updateStatus = async (id, status) => {
    const res = await adminFetch(`/api/college/inquiries/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    if (res.ok) load();
  };

  return (
    <div className="min-h-screen bg-paper">
      <AdminNav
        title="Student Inquiries & Flow Submissions"
        subtitle="Leads captured across Website Forms, AI Chatbot, Web Voice, WhatsApp, and Toll-Free Calls."
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {loading ? (
          <p className="text-sm text-ink-3">Loading inquiries…</p>
        ) : inquiries.length === 0 ? (
          <div className="rounded-2xl border border-line bg-white p-8 text-center text-sm text-ink-3">
            No student inquiries recorded yet.
          </div>
        ) : (
          <div className="space-y-3">
            {inquiries.map((inq) => (
              <div key={inq.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-forest/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-forest">
                      {inq.channel}
                    </span>
                    {inq.flowSlug && (
                      <span className="rounded-full bg-paper-2 px-2 py-0.5 text-[10px] font-mono text-ink-3">
                        flow: {inq.flowSlug}
                      </span>
                    )}
                    <span className="text-xs text-ink-3">
                      {new Date(inq.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-ink">
                    {inq.studentName || "Prospective Student"}{" "}
                    {inq.programInterest ? `— ${inq.programInterest}` : ""}
                  </h3>
                  <div className="mt-1 text-xs text-ink-2">
                    {inq.phone && <span>Phone: {inq.phone} · </span>}
                    {inq.email && <span>Email: {inq.email}</span>}
                  </div>
                  {inq.notes && <p className="mt-1 text-xs text-ink-3">{inq.notes}</p>}
                </div>

                <select
                  value={inq.status}
                  onChange={(e) => updateStatus(inq.id, e.target.value)}
                  className="rounded-xl border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
