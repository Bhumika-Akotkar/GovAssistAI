import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, Globe, FileText, Search, Trash2 } from "lucide-react";
import { AdminNav } from "../components/admin/AdminNav";
import { adminFetch, getAdminToken } from "../lib/adminApi";

const CATEGORIES = ["admissions", "fees", "scholarships", "courses", "hostel", "placements", "general"];

export default function AdminKnowledgePage() {
  const navigate = useNavigate();
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState("file"); // 'file' | 'url' | 'text'
  const [category, setCategory] = useState("admissions");
  const [title, setTitle] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [textInput, setTextInput] = useState("");
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState("");

  // Live RAG Search Tester
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);

  const loadDocs = async () => {
    setLoading(true);
    try {
      const res = await adminFetch("/api/knowledge/documents");
      if (res.status === 401 || res.status === 403) {
        navigate("/admin/login");
        return;
      }
      if (res.ok) setDocs(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!getAdminToken()) {
      navigate("/admin/login");
      return;
    }
    loadDocs();
  }, [navigate]);

  const handleIngest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg("");
    try {
      let res;
      if (mode === "file") {
        if (!file) throw new Error("Choose a PDF, DOCX, TXT, MD, CSV, or JSON file first.");
        const fd = new FormData();
        fd.append("file", file);
        fd.append("title", title || file.name);
        fd.append("category", category);
        res = await adminFetch("/api/knowledge/upload", { method: "POST", body: fd });
      } else if (mode === "url") {
        res = await adminFetch("/api/knowledge/url", {
          method: "POST",
          body: JSON.stringify({ url: urlInput, title, category }),
        });
      } else {
        res = await adminFetch("/api/knowledge/text", {
          method: "POST",
          body: JSON.stringify({ title, category, text: textInput }),
        });
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to index document");
      setMsg(`Indexed "${data.title}" (${data.chunkCount} RAG chunks).`);
      setTitle("");
      setUrlInput("");
      setTextInput("");
      setFile(null);
      await loadDocs();
    } catch (err) {
      setMsg(`Error: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this document and its RAG chunks?")) return;
    const res = await adminFetch(`/api/knowledge/documents/${id}`, { method: "DELETE" });
    if (res.ok) loadDocs();
  };

  const handleTestSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await adminFetch("/api/knowledge/search", {
        method: "POST",
        body: JSON.stringify({ query: searchQuery, topK: 5 }),
      });
      const data = await res.json();
      setSearchResults(data.results || []);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper">
      <AdminNav
        title="RAG Knowledge Base"
        subtitle="Upload college brochures (PDF/DOCX), fee CSVs, website URLs, or notices so Chat, Voice, WhatsApp, and Toll-Free Calls answer from real data."
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 grid gap-8 lg:grid-cols-12">
        {/* Left: Ingest Form */}
        <div className="lg:col-span-5 space-y-6">
          <form onSubmit={handleIngest} className="rounded-2xl border border-line bg-white p-6 shadow-sm space-y-4">
            <h2 className="font-display text-lg font-bold text-ink">Add Knowledge Source</h2>

            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "file", label: "File Upload", icon: Upload },
                { id: "url", label: "Web URL", icon: Globe },
                { id: "text", label: "Text / FAQ", icon: FileText },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold ${
                      mode === m.id ? "border-forest bg-forest/10 text-forest" : "border-line text-ink-2"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {m.label}
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-2">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line bg-paper/50 px-3 py-2 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-2">Document Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. B.Tech Admission Brochure 2026"
                className="mt-1 w-full rounded-xl border border-line bg-paper/50 px-3 py-2 text-sm"
              />
            </div>

            {mode === "file" && (
              <div>
                <label className="block text-xs font-semibold text-ink-2">File (PDF, DOCX, TXT, MD, CSV, JSON)</label>
                <input
                  type="file"
                  accept=".pdf,.docx,.txt,.md,.csv,.json"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="mt-1 block w-full text-xs text-ink-2"
                />
              </div>
            )}

            {mode === "url" && (
              <div>
                <label className="block text-xs font-semibold text-ink-2">Public Webpage URL</label>
                <input
                  type="url"
                  required
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://college.edu/admissions"
                  className="mt-1 w-full rounded-xl border border-line bg-paper/50 px-3 py-2 text-sm"
                />
              </div>
            )}

            {mode === "text" && (
              <div>
                <label className="block text-xs font-semibold text-ink-2">Knowledge Content</label>
                <textarea
                  rows={6}
                  required
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Paste admission rules, hostel fee policy, exam dates, or Q&A details..."
                  className="mt-1 w-full rounded-xl border border-line bg-paper/50 p-3 text-sm"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-2 disabled:opacity-60"
            >
              {submitting ? "Chunking & Indexing…" : "Index into RAG Knowledge Base"}
            </button>

            {msg && <p className="text-xs font-medium text-forest">{msg}</p>}
          </form>

          {/* RAG Search Tester */}
          <div className="rounded-2xl border border-line bg-white p-6 shadow-sm space-y-3">
            <h2 className="font-display text-base font-bold text-ink">Test RAG Retrieval</h2>
            <form onSubmit={handleTestSearch} className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ask a test query, e.g. refund policy..."
                className="flex-1 rounded-xl border border-line bg-paper/50 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                disabled={searching}
                className="inline-flex items-center gap-1 rounded-xl bg-ink px-3.5 py-2 text-xs font-semibold text-white"
              >
                <Search className="h-3.5 w-3.5" />
                Test
              </button>
            </form>

            {searchResults && (
              <div className="space-y-2 pt-2">
                {searchResults.length === 0 ? (
                  <p className="text-xs text-ink-3">No matching chunks found.</p>
                ) : (
                  searchResults.map((r) => (
                    <div key={r.chunkId} className="rounded-xl border border-line bg-paper/40 p-3 text-xs">
                      <div className="flex justify-between font-semibold text-forest">
                        <span>{r.title}</span>
                        <span>Score: {r.score}</span>
                      </div>
                      <p className="mt-1 text-ink-2 line-clamp-3">{r.content}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Indexed Documents List */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-ink">Indexed Documents ({docs.length})</h2>
            </div>

            {loading ? (
              <p className="mt-4 text-sm text-ink-3">Loading documents…</p>
            ) : docs.length === 0 ? (
              <p className="mt-4 text-sm text-ink-3">No documents indexed yet. Add your first brochure or policy on the left.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {docs.map((doc) => (
                  <div key={doc.id} className="flex items-start justify-between gap-4 rounded-xl border border-line bg-paper/40 p-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-forest/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-forest">
                          {doc.category}
                        </span>
                        <span className="rounded-full bg-paper-2 px-2 py-0.5 text-[10px] font-mono text-ink-3">
                          {doc.sourceType}
                        </span>
                        <span className="text-[11px] text-ink-3">{doc.chunkCount} chunks</span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-bold text-ink">{doc.title}</h3>
                      {doc.sourceUrl && (
                        <a href={doc.sourceUrl} target="_blank" rel="noreferrer" className="text-xs text-forest underline">
                          {doc.sourceUrl}
                        </a>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(doc.id)}
                      className="rounded-lg p-2 text-ink-3 hover:bg-danger/10 hover:text-danger"
                      title="Delete document"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
