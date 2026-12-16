import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, Save } from "lucide-react";
import { AdminLayout } from "../components/admin/AdminLayout";
import { adminFetch, getAdminToken } from "../lib/adminApi";
import { formatINR } from "../lib/collegeApi";
import { apiUrl } from "../lib/apiConfig";

export default function AdminCatalogPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("programs"); // 'programs' | 'scholarships'
  const [programs, setPrograms] = useState([]);
  const [scholarships, setScholarships] = useState([]);
  const [progForm, setProgForm] = useState({
    name: "", degreeLevel: "UG", department: "", duration: "4 Years",
    description: "", eligibilitySummary: "", annualTuitionFee: 100000,
    hostelFee: 80000, messFee: 42000, transportFee: 24000, seats: 60,
  });
  const [scholForm, setScholForm] = useState({
    name: "", providerType: "college", description: "", benefitAmount: "",
    feeWaiverPercent: 25, minPercentage: 75, maxIncome: "", deadline: "", requiredDocuments: "",
  });

  const loadAll = async () => {
    const [pRes, sRes] = await Promise.all([
      fetch(apiUrl("/api/college/programs?includeInactive=true")),
      fetch(apiUrl("/api/college/scholarships?includeInactive=true")),
    ]);
    if (pRes.ok) setPrograms(await pRes.json());
    if (sRes.ok) setScholarships(await sRes.json());
  };

  useEffect(() => {
    if (!getAdminToken()) {
      navigate("/admin/login");
      return;
    }
    loadAll();
  }, [navigate]);

  const saveProgram = async (e) => {
    e.preventDefault();
    const res = await adminFetch("/api/college/programs", {
      method: "POST",
      body: JSON.stringify(progForm),
    });
    if (res.ok) {
      setProgForm({
        name: "", degreeLevel: "UG", department: "", duration: "4 Years",
        description: "", eligibilitySummary: "", annualTuitionFee: 100000,
        hostelFee: 80000, messFee: 42000, transportFee: 24000, seats: 60,
      });
      loadAll();
    }
  };

  const saveScholarship = async (e) => {
    e.preventDefault();
    const res = await adminFetch("/api/college/scholarships", {
      method: "POST",
      body: JSON.stringify(scholForm),
    });
    if (res.ok) {
      setScholForm({
        name: "", providerType: "college", description: "", benefitAmount: "",
        feeWaiverPercent: 25, minPercentage: 75, maxIncome: "", deadline: "", requiredDocuments: "",
      });
      loadAll();
    }
  };

  const deleteItem = async (type, id) => {
    if (!window.confirm("Delete this item?")) return;
    const res = await adminFetch(`/api/college/${type}/${id}`, { method: "DELETE" });
    if (res.ok) loadAll();
  };

  return (
    <AdminLayout
        title="Courses, Fees & Scholarships Catalog"
        subtitle="Manage structured programs, annual tuition/hostel/mess fees, and scholarship eligibility criteria."
      >

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("programs")}
            className={`rounded-md px-4 py-2 text-xs font-semibold ${tab === "programs" ? "bg-forest text-white" : "bg-white border border-line text-ink-2"}`}
          >
            Programs & Fees ({programs.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("scholarships")}
            className={`rounded-md px-4 py-2 text-xs font-semibold ${tab === "scholarships" ? "bg-forest text-white" : "bg-white border border-line text-ink-2"}`}
          >
            Scholarships ({scholarships.length})
          </button>
        </div>

        {tab === "programs" ? (
          <div className="grid gap-8 lg:grid-cols-12">
            <form onSubmit={saveProgram} className="lg:col-span-5 rounded-md border border-line bg-white p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-ink flex items-center gap-1.5">
                <Plus className="h-4 w-4" /> Add / Update Program
              </h2>
              <input required placeholder="Program Name (e.g. B.Tech CSE)" value={progForm.name} onChange={(e) => setProgForm({ ...progForm, name: e.target.value })} className="w-full rounded-md border border-line px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-2">
                <select value={progForm.degreeLevel} onChange={(e) => setProgForm({ ...progForm, degreeLevel: e.target.value })} className="rounded-md border border-line px-3 py-2 text-sm">
                  <option value="UG">UG</option>
                  <option value="PG">PG</option>
                  <option value="Diploma">Diploma</option>
                </select>
                <input placeholder="Duration (e.g. 4 Years)" value={progForm.duration} onChange={(e) => setProgForm({ ...progForm, duration: e.target.value })} className="rounded-md border border-line px-3 py-2 text-sm" />
              </div>
              <input placeholder="Department" value={progForm.department} onChange={(e) => setProgForm({ ...progForm, department: e.target.value })} className="w-full rounded-md border border-line px-3 py-2 text-sm" />
              <textarea rows={2} placeholder="Description" value={progForm.description} onChange={(e) => setProgForm({ ...progForm, description: e.target.value })} className="w-full rounded-md border border-line px-3 py-2 text-sm" />
              <input placeholder="Eligibility Summary" value={progForm.eligibilitySummary} onChange={(e) => setProgForm({ ...progForm, eligibilitySummary: e.target.value })} className="w-full rounded-md border border-line px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-2">
                <input type="number" placeholder="Tuition Fee" value={progForm.annualTuitionFee} onChange={(e) => setProgForm({ ...progForm, annualTuitionFee: e.target.value })} className="rounded-md border border-line px-3 py-2 text-sm" />
                <input type="number" placeholder="Hostel Fee" value={progForm.hostelFee} onChange={(e) => setProgForm({ ...progForm, hostelFee: e.target.value })} className="rounded-md border border-line px-3 py-2 text-sm" />
                <input type="number" placeholder="Mess Fee" value={progForm.messFee} onChange={(e) => setProgForm({ ...progForm, messFee: e.target.value })} className="rounded-md border border-line px-3 py-2 text-sm" />
                <input type="number" placeholder="Seats" value={progForm.seats} onChange={(e) => setProgForm({ ...progForm, seats: e.target.value })} className="rounded-md border border-line px-3 py-2 text-sm" />
              </div>
              <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-forest px-4 py-2.5 text-sm font-semibold text-white">
                <Save className="h-4 w-4" /> Save Program
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {programs.map((p) => (
                <div key={p.id} className="flex items-start justify-between rounded-md border border-line bg-white p-4">
                  <div>
                    <div className="text-xs font-semibold text-forest">{p.degreeLevel} · {p.duration} · {p.department}</div>
                    <div className="text-sm font-bold text-ink">{p.name}</div>
                    <div className="mt-1 text-xs text-ink-2">
                      Tuition: {formatINR(p.annualTuitionFee)} · Hostel: {formatINR(p.hostelFee)} · Mess: {formatINR(p.messFee)}
                    </div>
                  </div>
                  <button type="button" onClick={() => deleteItem("programs", p.id)} className="p-2 text-ink-3 hover:text-danger">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            <form onSubmit={saveScholarship} className="lg:col-span-5 rounded-md border border-line bg-white p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-ink flex items-center gap-1.5">
                <Plus className="h-4 w-4" /> Add / Update Scholarship
              </h2>
              <input required placeholder="Scholarship Name" value={scholForm.name} onChange={(e) => setScholForm({ ...scholForm, name: e.target.value })} className="w-full rounded-md border border-line px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-2">
                <select value={scholForm.providerType} onChange={(e) => setScholForm({ ...scholForm, providerType: e.target.value })} className="rounded-md border border-line px-3 py-2 text-sm">
                  <option value="college">College</option>
                  <option value="state">State Govt</option>
                  <option value="central">Central Govt</option>
                  <option value="corporate">Corporate</option>
                </select>
                <input placeholder="Benefit (e.g. 50% Waiver)" value={scholForm.benefitAmount} onChange={(e) => setScholForm({ ...scholForm, benefitAmount: e.target.value })} className="rounded-md border border-line px-3 py-2 text-sm" />
              </div>
              <textarea rows={2} placeholder="Description" value={scholForm.description} onChange={(e) => setScholForm({ ...scholForm, description: e.target.value })} className="w-full rounded-md border border-line px-3 py-2 text-sm" />
              <div className="grid grid-cols-3 gap-2">
                <input type="number" placeholder="Waiver %" value={scholForm.feeWaiverPercent} onChange={(e) => setScholForm({ ...scholForm, feeWaiverPercent: e.target.value })} className="rounded-md border border-line px-3 py-2 text-sm" />
                <input type="number" placeholder="Min Marks %" value={scholForm.minPercentage} onChange={(e) => setScholForm({ ...scholForm, minPercentage: e.target.value })} className="rounded-md border border-line px-3 py-2 text-sm" />
                <input type="number" placeholder="Max Income" value={scholForm.maxIncome} onChange={(e) => setScholForm({ ...scholForm, maxIncome: e.target.value })} className="rounded-md border border-line px-3 py-2 text-sm" />
              </div>
              <input placeholder="Required Documents" value={scholForm.requiredDocuments} onChange={(e) => setScholForm({ ...scholForm, requiredDocuments: e.target.value })} className="w-full rounded-md border border-line px-3 py-2 text-sm" />
              <input placeholder="Deadline (e.g. June 30, 2026)" value={scholForm.deadline} onChange={(e) => setScholForm({ ...scholForm, deadline: e.target.value })} className="w-full rounded-md border border-line px-3 py-2 text-sm" />
              <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-forest px-4 py-2.5 text-sm font-semibold text-white">
                <Save className="h-4 w-4" /> Save Scholarship
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {scholarships.map((s) => (
                <div key={s.id} className="flex items-start justify-between rounded-md border border-line bg-white p-4">
                  <div>
                    <div className="text-xs font-semibold uppercase text-forest">{s.providerType}</div>
                    <div className="text-sm font-bold text-ink">{s.name}</div>
                    <div className="text-xs font-medium text-ink-2">{s.benefitAmount}</div>
                  </div>
                  <button type="button" onClick={() => deleteItem("scholarships", s.id)} className="p-2 text-ink-3 hover:text-danger">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}