"use client";

import { useState } from "react";
import {
  useAdminExams,
  useCreateExam,
  useUpdateExam,
  useDeleteExam,
  useUpdateExamStatus,
} from "@/services/admin";
import { Exam } from "@/types/exam";
import { Plus, Search, Edit, Trash2, MoreHorizontal, Download, FileSpreadsheet, RefreshCw } from "lucide-react";

export default function ExamsTab() {
  const [search, setSearch] = useState("");
  const { data: exams, refetch: refetchExams } = useAdminExams({ search: search || undefined });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    duration: 30,
    positiveMarks: 1.0,
    negativeMarks: 0.25,
    isRandomized: false,
    status: "scheduled" as const,
    scheduledDate: "",
  });

  const createExam = useCreateExam();
  const updateExam = useUpdateExam();
  const deleteExam = useDeleteExam();
  const updateExamStatus = useUpdateExamStatus();

  const handleExport = async (path: string, filename: string) => {
    const token = localStorage.getItem("access_token");
    if (!token) return;
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
      const res = await fetch(`${apiBase}${path}`, { headers: { Authorization: `Bearer ${token}` } });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = filename; a.click();
      window.URL.revokeObjectURL(url);
    } catch { alert("Download failed."); }
  };

  const openCreate = () => {
    setEditingExam(null);
    setFormData({ title: "", description: "", duration: 30, positiveMarks: 1.0, negativeMarks: 0.25, isRandomized: false, status: "scheduled", scheduledDate: "" });
    setModalOpen(true);
  };

  const openEdit = (exam: Exam) => {
    setEditingExam(exam);
    setFormData({
      title: exam.title, description: exam.description || "", duration: exam.duration,
      positiveMarks: exam.positiveMarks, negativeMarks: exam.negativeMarks, isRandomized: exam.isRandomized,
      status: exam.examStatus as any,
      scheduledDate: exam.scheduledDate ? new Date(exam.scheduledDate).toISOString().slice(0, 16) : "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: formData.title, description: formData.description || undefined,
      duration: Number(formData.duration), positiveMarks: Number(formData.positiveMarks),
      negativeMarks: Number(formData.negativeMarks), isRandomized: formData.isRandomized,
      status: formData.status,
      scheduledDate: formData.scheduledDate ? new Date(formData.scheduledDate).toISOString() : undefined,
    };
    try {
      if (editingExam) { await updateExam.mutateAsync({ id: editingExam.id, exam: payload }); }
      else { await createExam.mutateAsync(payload); }
      setModalOpen(false);
      setEditingExam(null);
      refetchExams();
    } catch (err: any) { alert(err.message || "Failed to save exam."); }
  };

  const statusBadge = (status: string) => {
    if (status === "active")    return <span className="badge badge-primary badge-sm font-mono animate-pulse">Active</span>;
    if (status === "completed") return <span className="badge badge-success badge-sm font-mono">Completed</span>;
    return <span className="badge badge-ghost badge-sm font-mono">Scheduled</span>;
  };

  return (
    <div className="flex flex-col gap-6">

      {/* Toolbar */}
      <div className="card bg-base-200 border border-base-300 shadow-sm">
        <div className="card-body p-4 flex-row flex-wrap gap-3 items-center justify-between">
          <label className="input input-sm bg-base-300 border-base-content/10 w-full max-w-sm flex items-center gap-2">
            <Search className="h-4 w-4 text-base-content/40" />
            <input
              type="text"
              placeholder="Search exam title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="grow text-sm"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button onClick={openCreate} className="btn btn-primary btn-sm gap-2">
              <Plus className="h-4 w-4" /> Create Exam
            </button>
            <button onClick={() => refetchExams()} className="btn btn-ghost btn-sm gap-2">
              <RefreshCw className="h-4 w-4" /> Refresh
            </button>
            <button className="btn btn-ghost btn-sm gap-2" onClick={() => handleExport("/admin/results/export", "CodeArdor_Exam_Results.csv")}>
              <Download className="h-4 w-4 text-secondary" /> Results CSV
            </button>
            <button className="btn btn-ghost btn-sm gap-2" onClick={() => handleExport("/admin/results/export-excel", "CodeArdor_Exam_Results.xlsx")}>
              <FileSpreadsheet className="h-4 w-4 text-success" /> Results Excel
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card bg-base-200 border border-base-300 shadow-sm overflow-visible">
        <div className="overflow-visible">
          <table className="table table-sm">
            <thead className="bg-base-300 text-base-content/60 text-xs font-mono uppercase">
              <tr>
                <th>Title</th>
                <th>Duration</th>
                <th>Marks (Pos / Neg)</th>
                <th>Scheduled Date</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {exams?.map((exam) => (
                <tr key={exam.id} className="hover:bg-base-300/50 border-base-300/50 transition-colors">
                  <td className="font-semibold text-base-content">{exam.title}</td>
                  <td className="text-sm text-base-content/70">{exam.duration} Min</td>
                  <td className="font-mono text-sm text-base-content/70">+{exam.positiveMarks} / -{exam.negativeMarks}</td>
                  <td className="text-sm text-base-content/70">{exam.scheduledDate ? new Date(exam.scheduledDate).toLocaleString() : "N/A"}</td>
                  <td>{statusBadge(exam.examStatus)}</td>
                  <td>
                    <div className="flex items-center justify-end gap-2">
                      {/* Status selector */}
                      <select
                        className="select select-xs select-ghost bg-base-300 border-base-content/10 w-28 font-mono text-xs"
                        value={exam.examStatus}
                        onChange={(e) => updateExamStatus.mutate({ id: exam.id, status: e.target.value })}
                      >
                        <option value="scheduled">Scheduled</option>
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                      </select>
                      {/* Actions dropdown */}
                      <div className="dropdown dropdown-top dropdown-end">
                        <button tabIndex={0} className="btn btn-ghost btn-xs gap-1.5">
                          <MoreHorizontal className="h-3.5 w-3.5" /> Actions
                        </button>
                        <ul tabIndex={0} className="dropdown-content z-50 menu menu-xs bg-base-300 border border-base-content/10 rounded-xl shadow-xl w-40 p-1">
                          <li><button onClick={() => openEdit(exam)} className="flex gap-2 items-center"><Edit className="h-3.5 w-3.5" /> Edit Schedule</button></li>
                          <li><button onClick={() => deleteExam.mutate(exam.id)} className="flex gap-2 items-center text-error"><Trash2 className="h-3.5 w-3.5" /> Delete Exam</button></li>
                        </ul>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Dialog */}
      {modalOpen && (
        <dialog open className="modal modal-open">
          <div className="modal-box bg-base-200 border border-base-300 max-w-md w-full shadow-2xl">
            <button className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3" onClick={() => setModalOpen(false)}>✕</button>
            <h3 className="font-bold text-lg font-heading mb-1">{editingExam ? "Edit Exam Schedule" : "Create Exam"}</h3>
            <p className="text-sm text-base-content/50 mb-4">Define exam duration and marks rules.</p>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <fieldset className="fieldset gap-1">
                <legend className="fieldset-legend text-xs uppercase tracking-wider">Exam Title</legend>
                <input className="input input-sm w-full bg-base-300 border-base-content/10" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
              </fieldset>
              <fieldset className="fieldset gap-1">
                <legend className="fieldset-legend text-xs uppercase tracking-wider">Description</legend>
                <input className="input input-sm w-full bg-base-300 border-base-content/10" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
              </fieldset>
              <div className="grid grid-cols-3 gap-3">
                <fieldset className="fieldset gap-1">
                  <legend className="fieldset-legend text-xs uppercase tracking-wider">Duration (Min)</legend>
                  <input type="number" min={1} className="input input-sm w-full bg-base-300 border-base-content/10" value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })} required />
                </fieldset>
                <fieldset className="fieldset gap-1">
                  <legend className="fieldset-legend text-xs uppercase tracking-wider">Pos Mark</legend>
                  <input type="number" step="0.01" className="input input-sm w-full bg-base-300 border-base-content/10" value={formData.positiveMarks} onChange={(e) => setFormData({ ...formData, positiveMarks: Number(e.target.value) })} required />
                </fieldset>
                <fieldset className="fieldset gap-1">
                  <legend className="fieldset-legend text-xs uppercase tracking-wider">Neg Mark</legend>
                  <input type="number" step="0.01" className="input input-sm w-full bg-base-300 border-base-content/10" value={formData.negativeMarks} onChange={(e) => setFormData({ ...formData, negativeMarks: Number(e.target.value) })} required />
                </fieldset>
              </div>

              <fieldset className="fieldset gap-1">
                <legend className="fieldset-legend text-xs uppercase tracking-wider">Scheduled Date</legend>
                <input type="datetime-local" className="input input-sm w-full bg-base-300 border-base-content/10" value={formData.scheduledDate} onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })} />
              </fieldset>
              <label className="flex items-center gap-2.5 mt-1 cursor-pointer select-none">
                <input type="checkbox" className="checkbox checkbox-primary checkbox-sm" checked={formData.isRandomized} onChange={(e) => setFormData({ ...formData, isRandomized: e.target.checked })} />
                <span className="text-sm text-base-content/70">Randomize Question Order</span>
              </label>
              <div className="modal-action border-t border-base-300 pt-3 mt-2">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm">Save Exam</button>
              </div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={() => setModalOpen(false)} />
        </dialog>
      )}
    </div>
  );
}
