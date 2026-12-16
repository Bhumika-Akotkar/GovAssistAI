import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Save, CheckCircle2, Upload, Trash2 } from "lucide-react";
import { AdminLayout } from "../components/admin/AdminLayout";
import { adminFetch, getAdminToken } from "../lib/adminApi";
import { notifyCollegeConfigUpdated } from "../lib/collegeApi";
import { apiUrl } from "../lib/apiConfig";
import { Logo } from "../components/ui/Logo";

export default function AdminCollegePage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    collegeName: "",
    shortName: "",
    tagline: "",
    logoUrl: "",
    tollFreeNumber: "",
    whatsappNumber: "",
    supportEmail: "",
    campusAddress: "",
    websiteUrl: "",
    academicYear: "2026-27",
    admissionsOpen: true,
    faqsJson: "[]",
    highlightsJson: "[]",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!getAdminToken()) {
      navigate("/admin/login");
      return;
    }
    fetch(apiUrl("/api/college/config"))
      .then((r) => r.json())
      .then((cfg) => {
        setForm({
          collegeName: cfg.collegeName || "",
          shortName: cfg.shortName || "",
          tagline: cfg.tagline || "",
          logoUrl: cfg.logoUrl || "",
          tollFreeNumber: cfg.tollFreeNumber || "",
          whatsappNumber: cfg.whatsappNumber || "",
          supportEmail: cfg.supportEmail || "",
          campusAddress: cfg.campusAddress || "",
          websiteUrl: cfg.websiteUrl || "",
          academicYear: cfg.academicYear || "2026-27",
          admissionsOpen: cfg.admissionsOpen !== false,
          faqsJson: JSON.stringify(cfg.faqs || [], null, 2),
          highlightsJson: JSON.stringify(cfg.highlights || [], null, 2),
        });
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus("");
    try {
      const payload = {
        collegeName: form.collegeName,
        shortName: form.shortName,
        tagline: form.tagline,
        logoUrl: form.logoUrl?.trim() || null,
        tollFreeNumber: form.tollFreeNumber,
        whatsappNumber: form.whatsappNumber,
        supportEmail: form.supportEmail,
        campusAddress: form.campusAddress,
        websiteUrl: form.websiteUrl,
        academicYear: form.academicYear,
        admissionsOpen: form.admissionsOpen,
        faqs: JSON.parse(form.faqsJson || "[]"),
        highlights: JSON.parse(form.highlightsJson || "[]"),
      };
      const res = await adminFetch("/api/college/config", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Save failed");
      const saved = await res.json().catch(() => payload);
      notifyCollegeConfigUpdated(saved);
      setStatus("saved");
    } catch (err) {
      setStatus(err.message || "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
        title="College Branding & Helpline Settings"
        subtitle="Configure college identity, toll-free AI calling number, WhatsApp number, and website FAQs."
      >

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {loading ? (
          <p className="text-sm text-ink-3">Loading settings…</p>
        ) : (
          <form onSubmit={handleSave} className="space-y-6 rounded-md border border-line bg-white p-6 shadow-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-ink-2">College Name</label>
                <input
                  type="text"
                  required
                  value={form.collegeName}
                  onChange={(e) => setForm({ ...form, collegeName: e.target.value })}
                  className="mt-1 w-full rounded-md border border-line bg-paper/50 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-2">Short Name / Acronym</label>
                <input
                  type="text"
                  value={form.shortName}
                  onChange={(e) => setForm({ ...form, shortName: e.target.value })}
                  className="mt-1 w-full rounded-md border border-line bg-paper/50 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-ink-2">Website Tagline</label>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="mt-1 w-full rounded-md border border-line bg-paper/50 px-3 py-2 text-sm"
                />
              </div>

              {/* College Logo URL or File Upload */}
              <div className="sm:col-span-2 rounded-md border border-line bg-paper/60 p-4">
                <label className="block text-xs font-semibold text-ink-2">
                  College Logo (Image Address / URL or Upload)
                </label>
                <p className="mt-0.5 text-[11px] text-ink-3">
                  Displayed across the navbar, chat assistant, voice helpdesk, footer, and admin console.
                </p>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Logo size={52} src={form.logoUrl || ""} alt="College Logo Preview" />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      placeholder="https://example.edu/logo.png or /assets/logo.png"
                      value={form.logoUrl}
                      onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                      className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink-2 transition hover:border-[#0D9488] hover:text-[#0D9488]">
                        <Upload size={13} />
                        <span>Upload Image</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            if (file.size > 1.5 * 1024 * 1024) {
                              setStatus("Logo image must be under 1.5 MB.");
                              return;
                            }
                            const reader = new FileReader();
                            reader.onload = () => {
                              if (typeof reader.result === "string") {
                                setForm((prev) => ({ ...prev, logoUrl: reader.result }));
                              }
                            };
                            reader.readAsDataURL(file);
                          }}
                        />
                      </label>
                      {form.logoUrl && (
                        <button
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, logoUrl: "" }))}
                          className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 size={12} />
                          <span>Reset</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-2">Toll-Free AI Calling Number (E.164)</label>
                <input
                  type="text"
                  value={form.tollFreeNumber}
                  onChange={(e) => setForm({ ...form, tollFreeNumber: e.target.value })}
                  placeholder="+18389664013"
                  className="mt-1 w-full rounded-md border border-line bg-paper/50 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-2">WhatsApp Contact Number</label>
                <input
                  type="text"
                  value={form.whatsappNumber}
                  onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                  className="mt-1 w-full rounded-md border border-line bg-paper/50 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-2">Admissions Email</label>
                <input
                  type="email"
                  value={form.supportEmail}
                  onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
                  className="mt-1 w-full rounded-md border border-line bg-paper/50 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-2">Academic Year</label>
                <input
                  type="text"
                  value={form.academicYear}
                  onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                  className="mt-1 w-full rounded-md border border-line bg-paper/50 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-ink-2">Campus Address</label>
                <input
                  type="text"
                  value={form.campusAddress}
                  onChange={(e) => setForm({ ...form, campusAddress: e.target.value })}
                  className="mt-1 w-full rounded-md border border-line bg-paper/50 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={form.admissionsOpen}
                onChange={(e) => setForm({ ...form, admissionsOpen: e.target.checked })}
                className="accent-forest"
              />
              <span>Admissions Currently Open</span>
            </label>

            <div>
              <label className="block text-xs font-semibold text-ink-2">Highlights JSON (label, value)</label>
              <textarea
                rows={4}
                value={form.highlightsJson}
                onChange={(e) => setForm({ ...form, highlightsJson: e.target.value })}
                className="mt-1 w-full rounded-md border border-line bg-paper/50 p-3 font-mono text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-2">Homepage FAQs JSON (category, question, answer)</label>
              <textarea
                rows={6}
                value={form.faqsJson}
                onChange={(e) => setForm({ ...form, faqsJson: e.target.value })}
                className="mt-1 w-full rounded-md border border-line bg-paper/50 p-3 font-mono text-xs"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-md bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-2 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving…" : "Save College Settings"}
              </button>
              {status === "saved" && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-forest">
                  <CheckCircle2 className="h-4 w-4" /> Saved successfully
                </span>
              )}
              {status && status !== "saved" && (
                <span className="text-xs font-semibold text-danger">{status}</span>
              )}
            </div>
          </form>
        )}
      </div>
    </AdminLayout>
  );
}