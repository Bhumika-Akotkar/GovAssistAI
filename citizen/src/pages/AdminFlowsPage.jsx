import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Plus, Trash2, Copy, ArrowUp, ArrowDown, Save, Play } from "lucide-react";
import { AdminNav } from "../components/admin/AdminNav";
import { adminFetch, getAdminToken } from "../lib/adminApi";

const FLOW_CATEGORIES = ["admission", "fees", "scholarship", "hostel", "custom"];
const STEP_TYPES = ["text", "number", "select", "boolean", "phone", "email"];
const COMPLETION_TYPES = [
  { value: "save_inquiry", label: "Save Admission Inquiry / Lead" },
  { value: "fee_calculate", label: "Run Fee Calculator + Waiver" },
  { value: "scholarship_match", label: "Run Scholarship Matcher" },
  { value: "book_counseling", label: "Book Counseling / Campus Visit" },
  { value: "rag_answer", label: "Query RAG Knowledge Base" },
];

function emptyStep() {
  return {
    id: `step_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    field: "",
    label: "",
    prompt: "",
    type: "text",
    optionsText: "",
    required: true,
    skipIfKnown: true,
  };
}

function emptyFlow() {
  return {
    id: null,
    name: "",
    slug: "",
    category: "custom",
    description: "",
    triggerKeywordsText: "",
    isActive: true,
    priority: 10,
    steps: [emptyStep()],
    completionType: "save_inquiry",
    ragCategory: "admissions",
    messageTemplate: "",
  };
}

export default function AdminFlowsPage() {
  const navigate = useNavigate();
  const [flows, setFlows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState(emptyFlow());
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const loadFlows = async () => {
    setLoading(true);
    try {
      const res = await adminFetch("/api/flows");
      if (res.status === 401 || res.status === 403) {
        navigate("/admin/login");
        return;
      }
      if (res.ok) setFlows(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!getAdminToken()) {
      navigate("/admin/login");
      return;
    }
    loadFlows();
  }, [navigate]);

  const selectFlowToEdit = (flow) => {
    setDraft({
      id: flow.id,
      name: flow.name || "",
      slug: flow.slug || "",
      category: flow.category || "custom",
      description: flow.description || "",
      triggerKeywordsText: Array.isArray(flow.triggerKeywords) ? flow.triggerKeywords.join(", ") : "",
      isActive: flow.isActive !== false,
      priority: flow.priority || 10,
      steps: (Array.isArray(flow.steps) ? flow.steps : []).map((s) => ({
        ...s,
        optionsText: Array.isArray(s.options) ? s.options.join(", ") : "",
      })),
      completionType: flow.completionAction?.type || "save_inquiry",
      ragCategory: flow.completionAction?.ragCategory || "admissions",
      messageTemplate: flow.completionAction?.messageTemplate || "",
    });
    setMsg("");
  };

  const updateStep = (idx, patch) => {
    setDraft((prev) => ({
      ...prev,
      steps: prev.steps.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    }));
  };

  const moveStep = (idx, dir) => {
    setDraft((prev) => {
      const next = [...prev.steps];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, steps: next };
    });
  };

  const removeStep = (idx) => {
    setDraft((prev) => ({
      ...prev,
      steps: prev.steps.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      const stepsPayload = draft.steps
        .filter((s) => s.field.trim() && s.prompt.trim())
        .map((s) => ({
          id: s.id || s.field.trim(),
          field: s.field.trim(),
          label: s.label.trim() || s.field.trim(),
          prompt: s.prompt.trim(),
          type: s.type || "text",
          options:
            s.type === "select"
              ? s.optionsText.split(",").map((x) => x.trim()).filter(Boolean)
              : s.type === "boolean"
                ? ["Yes", "No"]
                : [],
          required: Boolean(s.required),
          skipIfKnown: Boolean(s.skipIfKnown),
        }));

      if (stepsPayload.length === 0) {
        throw new Error("Add at least one step with a field name and prompt.");
      }

      const payload = {
        name: draft.name,
        slug: draft.slug || undefined,
        category: draft.category,
        description: draft.description,
        triggerKeywords: draft.triggerKeywordsText
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean),
        isActive: draft.isActive,
        priority: Number(draft.priority) || 10,
        steps: stepsPayload,
        completionAction: {
          type: draft.completionType,
          ragCategory: draft.ragCategory || null,
          messageTemplate: draft.messageTemplate || null,
        },
      };

      const url = draft.id ? `/api/flows/${draft.id}` : "/api/flows";
      const method = draft.id ? "PUT" : "POST";
      const res = await adminFetch(url, { method, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save flow");
      setMsg(`Saved flow "${data.name}". Active across Chat, Voice, WhatsApp, and Toll-Free Calls.`);
      selectFlowToEdit(data);
      await loadFlows();
    } catch (err) {
      setMsg(`Error: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async (id) => {
    const res = await adminFetch(`/api/flows/${id}/duplicate`, { method: "POST" });
    if (res.ok) loadFlows();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this flow?")) return;
    const res = await adminFetch(`/api/flows/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (draft.id === id) setDraft(emptyFlow());
      loadFlows();
    }
  };

  return (
    <div className="min-h-screen bg-paper">
      <AdminNav
        title="Customizable Flow Builder"
        subtitle="Create and customize multi-step AI flows for Admissions, Fees, Scholarships, Hostel, or any topic across all channels."
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 grid gap-8 lg:grid-cols-12">
        {/* Left: Existing Flows */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">Flows ({flows.length})</h2>
            <button
              type="button"
              onClick={() => {
                setDraft(emptyFlow());
                setMsg("");
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-forest px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> New Flow
            </button>
          </div>

          {loading ? (
            <p className="text-sm text-ink-3">Loading flows…</p>
          ) : (
            <div className="space-y-2.5">
              {flows.map((f) => (
                <div
                  key={f.id}
                  className={`rounded-2xl border p-4 transition ${
                    draft.id === f.id ? "border-forest bg-white shadow-sm" : "border-line bg-white/70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-forest/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-forest">
                      {f.category}
                    </span>
                    <span className={`text-[10px] font-semibold ${f.isActive ? "text-forest" : "text-ink-3"}`}>
                      {f.isActive ? "ACTIVE" : "PAUSED"}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-ink">{f.name}</h3>
                  <p className="text-xs text-ink-3 line-clamp-2">{f.description}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => selectFlowToEdit(f)}
                      className="rounded-lg border border-line px-2.5 py-1 font-semibold text-ink hover:bg-paper-2"
                    >
                      Edit
                    </button>
                    <Link
                      to={`/chat?flow=${encodeURIComponent(f.slug)}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-forest/10 px-2.5 py-1 font-semibold text-forest"
                    >
                      <Play className="h-3 w-3" /> Test
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(f.id)}
                      className="rounded-lg p-1 text-ink-3 hover:text-ink"
                      title="Duplicate flow"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(f.id)}
                      className="rounded-lg p-1 text-ink-3 hover:text-danger"
                      title="Delete flow"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Visual Step-by-Step Editor */}
        <div className="lg:col-span-8">
          <form onSubmit={handleSave} className="rounded-2xl border border-line bg-white p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="font-display text-lg font-bold text-ink">
                {draft.id ? `Edit Flow: ${draft.name}` : "Create Custom Flow"}
              </h2>
              <label className="flex items-center gap-2 text-xs font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={draft.isActive}
                  onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
                  className="accent-forest"
                />
                Active
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-ink-2">Flow Name</label>
                <input
                  type="text"
                  required
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  placeholder="e.g. Hostel Room Inquiry"
                  className="mt-1 w-full rounded-xl border border-line bg-paper/50 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-2">Category</label>
                <select
                  value={draft.category}
                  onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-line bg-paper/50 px-3 py-2 text-sm"
                >
                  {FLOW_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-ink-2">Description (used by AI to decide when to start this flow)</label>
                <input
                  type="text"
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  placeholder="Collects room preference, AC/Non-AC, and student contact for hostel booking."
                  className="mt-1 w-full rounded-xl border border-line bg-paper/50 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-ink-2">Trigger Keywords (comma-separated)</label>
                <input
                  type="text"
                  value={draft.triggerKeywordsText}
                  onChange={(e) => setDraft({ ...draft, triggerKeywordsText: e.target.value })}
                  placeholder="hostel, room, accommodation, mess, warden"
                  className="mt-1 w-full rounded-xl border border-line bg-paper/50 px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* Steps Editor */}
            <div className="space-y-3 border-t border-line pt-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-ink">Flow Steps ({draft.steps.length})</h3>
                <button
                  type="button"
                  onClick={() => setDraft({ ...draft, steps: [...draft.steps, emptyStep()] })}
                  className="inline-flex items-center gap-1 rounded-lg border border-forest/30 px-2.5 py-1 text-xs font-semibold text-forest hover:bg-forest/5"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Step
                </button>
              </div>

              {draft.steps.map((step, idx) => (
                <div key={step.id || idx} className="rounded-xl border border-line bg-paper/40 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-forest">Step {idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => moveStep(idx, -1)} className="p-1 text-ink-3 hover:text-ink"><ArrowUp className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => moveStep(idx, 1)} className="p-1 text-ink-3 hover:text-ink"><ArrowDown className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => removeStep(idx)} className="p-1 text-ink-3 hover:text-danger"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-3">Field Key</label>
                      <input
                        type="text"
                        required
                        value={step.field}
                        onChange={(e) => updateStep(idx, { field: e.target.value })}
                        placeholder="e.g. roomType"
                        className="mt-1 w-full rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-3">Display Label</label>
                      <input
                        type="text"
                        value={step.label}
                        onChange={(e) => updateStep(idx, { label: e.target.value })}
                        placeholder="e.g. Room Type"
                        className="mt-1 w-full rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-3">Input Type</label>
                      <select
                        value={step.type}
                        onChange={(e) => updateStep(idx, { type: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs"
                      >
                        {STEP_TYPES.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-ink-3">Question Prompt (asked by AI)</label>
                    <input
                      type="text"
                      required
                      value={step.prompt}
                      onChange={(e) => updateStep(idx, { prompt: e.target.value })}
                      placeholder="Would you prefer an AC or Non-AC twin-sharing hostel room?"
                      className="mt-1 w-full rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  {step.type === "select" && (
                    <div>
                      <label className="block text-[11px] font-semibold text-ink-3">Options (comma-separated)</label>
                      <input
                        type="text"
                        value={step.optionsText || ""}
                        onChange={(e) => updateStep(idx, { optionsText: e.target.value })}
                        placeholder="AC Twin Sharing, Non-AC Twin Sharing"
                        className="mt-1 w-full rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  )}

                  <div className="flex gap-4 text-xs text-ink-2">
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={step.required !== false}
                        onChange={(e) => updateStep(idx, { required: e.target.checked })}
                        className="accent-forest"
                      />
                      Required
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={step.skipIfKnown !== false}
                        onChange={(e) => updateStep(idx, { skipIfKnown: e.target.checked })}
                        className="accent-forest"
                      />
                      Skip if already mentioned
                    </label>
                  </div>
                </div>
              ))}
            </div>

            {/* Completion Action */}
            <div className="space-y-3 border-t border-line pt-4">
              <h3 className="text-sm font-bold text-ink">Completion Action</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-ink-2">Action When Flow Finishes</label>
                  <select
                    value={draft.completionType}
                    onChange={(e) => setDraft({ ...draft, completionType: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-line bg-paper/50 px-3 py-2 text-sm"
                  >
                    {COMPLETION_TYPES.map((ct) => (
                      <option key={ct.value} value={ct.value}>{ct.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-2">RAG Context Category (optional)</label>
                  <input
                    type="text"
                    value={draft.ragCategory}
                    onChange={(e) => setDraft({ ...draft, ragCategory: e.target.value })}
                    placeholder="admissions / fees / hostel"
                    className="mt-1 w-full rounded-xl border border-line bg-paper/50 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-2">Completion Message Guidance</label>
                <input
                  type="text"
                  value={draft.messageTemplate}
                  onChange={(e) => setDraft({ ...draft, messageTemplate: e.target.value })}
                  placeholder="Confirm inquiry details and share next steps."
                  className="mt-1 w-full rounded-xl border border-line bg-paper/50 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-2 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving…" : "Save Flow"}
              </button>
              {msg && <span className="text-xs font-semibold text-forest">{msg}</span>}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
