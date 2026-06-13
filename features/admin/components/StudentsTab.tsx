"use client";

import { useState } from "react";
import {
  useAdminStudents, useCreateStudent, useUpdateStudent, useResetStudentPassword,
  useToggleStudentActive, useBanStudent, useAssignExams, useDeleteStudent,
  useBulkImportStudents, useAdminExams,
} from "@/services/admin";
import { StudentResponse } from "@/types/admin";
import {
  Plus, Search, Download, Upload, Edit, AlertTriangle,
  Check, X, Key, BookOpen, Trash2, MoreHorizontal, FileSpreadsheet,
} from "lucide-react";
import { getAvatarUrl } from "@/lib/avatar";

export default function StudentsTab() {
  const [search, setSearch] = useState("");
  const { data: students, refetch: refetchStudents } = useAdminStudents({ search: search || undefined });
  const { data: exams } = useAdminExams();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentResponse | null>(null);
  const [formData, setFormData] = useState({ fullName: "", collegeName: "", department: "", year: 1, phoneNumber: "" });
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const [assignOpen, setAssignOpen] = useState(false);
  const [assignStudentId, setAssignStudentId] = useState("");
  const [assignedExamIds, setAssignedExamIds] = useState<string[]>([]);

  const [credentialsOpen, setCredentialsOpen] = useState(false);
  const [credentials, setCredentials] = useState<{ username: string; password?: string; action: "created" | "reset" }>({ username: "", password: "", action: "created" });

  const [tempPasswords, setTempPasswords] = useState<Record<string, string>>({});
  const [bulkCredentialsOpen, setBulkCredentialsOpen] = useState(false);
  const [bulkCredentials, setBulkCredentials] = useState<{ username: string; password?: string; fullName: string }[]>([]);

  const createStudent = useCreateStudent();
  const updateStudent = useUpdateStudent();
  const deleteStudent = useDeleteStudent();
  const resetPassword = useResetStudentPassword();
  const toggleActive = useToggleStudentActive();
  const banStudent = useBanStudent();
  const assignExams = useAssignExams();
  const bulkImport = useBulkImportStudents();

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
    setEditingStudent(null);
    setFormData({ fullName: "", collegeName: "", department: "", year: 1, phoneNumber: "" });
    setPhotoFile(null);
    setModalOpen(true);
  };

  const openEdit = (std: StudentResponse) => {
    setEditingStudent(std);
    setFormData({ fullName: std.fullName, collegeName: std.collegeName || "", department: std.department || "", year: std.year || 1, phoneNumber: std.phoneNumber || "" });
    setPhotoFile(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(formData).forEach(([k, v]) => fd.append(k, String(v)));
    if (photoFile) fd.append("photo", photoFile);
    try {
      if (editingStudent) {
        await updateStudent.mutateAsync({ id: editingStudent.id, formData: fd });
      } else {
        const res = await createStudent.mutateAsync(fd) as any;
        if (res && res.registrationId) {
          setCredentials({
            username: res.registrationId,
            password: res.password,
            action: "created"
          });
          setCredentialsOpen(true);
          if (res.id && res.password) {
            setTempPasswords(prev => ({ ...prev, [res.id]: res.password }));
          }
        }
      }
      setModalOpen(false); setEditingStudent(null); setPhotoFile(null); refetchStudents();
    } catch (err: any) { alert(err.message || "Failed to save student."); }
  };

  const statusBadge = (std: StudentResponse) => {
    if (std.isBanned) return <span className="badge badge-error badge-sm font-mono">Banned</span>;
    if (std.isActive) return <span className="badge badge-success badge-sm font-mono">Active</span>;
    return <span className="badge badge-ghost badge-sm font-mono">Inactive</span>;
  };

  return (
    <div className="flex flex-col gap-6">

      {/* Toolbar */}
      <div className="card bg-base-200 border border-base-300 shadow-sm">
        <div className="card-body p-4 flex-row flex-wrap gap-3 items-center justify-between">
          <label className="input input-sm bg-base-300 border-base-content/10 w-full max-w-sm flex items-center gap-2">
            <Search className="h-4 w-4 text-base-content/40 shrink-0" />
            <input type="text" placeholder="Search student registration ID, name..." value={search} onChange={(e) => setSearch(e.target.value)} className="grow text-sm" />
          </label>
          <div className="flex flex-wrap gap-2">
            <button onClick={openCreate} className="btn btn-primary btn-sm gap-2">
              <Plus className="h-4 w-4" /> Add Student
            </button>
            <button className="btn btn-ghost btn-sm gap-2" onClick={() => handleExport("/admin/students/sample-excel", "Sample_Student_Import.xlsx")}>
              <FileSpreadsheet className="h-4 w-4 text-success" /> Sample Template
            </button>
            <label className="btn btn-neutral btn-sm gap-2 cursor-pointer">
              <Upload className="h-4 w-4" /> Bulk Excel
              <input type="file" accept=".xlsx,.xls" className="hidden" onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) {
                  try {
                    const res = await bulkImport.mutateAsync(file);
                    if (res && res.students && res.students.length > 0) {
                      const newTemp: Record<string, string> = {};
                      const credList: { username: string; password?: string; fullName: string }[] = [];
                      res.students.forEach((s: any) => {
                        const uId = s.id || "";
                        const uName = s.registrationId || "";
                        const uPass = s.password || "";
                        const uFullName = s.fullName || "";
                        if (uPass) {
                          if (uId) newTemp[uId] = uPass;
                          credList.push({ username: uName, password: uPass, fullName: uFullName });
                        }
                      });
                      setTempPasswords(prev => ({ ...prev, ...newTemp }));
                      setBulkCredentials(credList);
                      setBulkCredentialsOpen(true);
                    } else {
                      alert("Imported successfully!");
                    }
                    refetchStudents();
                  } catch (err: any) {
                    alert(err.message || "Import failed.");
                  }
                }
              }} />
            </label>
            <button className="btn btn-ghost btn-sm gap-2" onClick={() => handleExport("/admin/students/export-excel", "Student_Credentials.xlsx")}>
              <Download className="h-4 w-4 text-primary" /> Export Credentials
            </button>
            <button className="btn btn-ghost btn-sm gap-2 text-error" onClick={() => handleExport("/admin/students/export-banned", "Banned_Students.csv")}>
              <Download className="h-4 w-4" /> Export Banned
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card bg-base-200 border border-base-300 shadow-sm overflow-visible">
        <div className="overflow-visible min-h-[380px]">
          <table className="table table-sm">
            <thead className="bg-base-300 text-base-content/60 text-xs font-mono uppercase">
              <tr>
                <th>Username (Reg ID)</th>
                <th>Password</th>
                <th>Full Name</th>
                <th>Department</th>
                <th>College</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students?.map((std) => (
                <tr key={std.id} className="hover:bg-base-300/50 border-base-300/50 transition-colors relative hover:z-20 focus-within:z-20">
                  <td className="font-mono font-semibold text-base-content">{std.registrationId}</td>
                  <td>
                    {tempPasswords[std.id] ? (
                      <span className="text-success font-bold font-mono text-xs selection:bg-primary/30">{tempPasswords[std.id]}</span>
                    ) : std.registrationId?.startsWith("CAD2K26-") ? (
                      <div className="flex items-center gap-1 font-mono text-xs text-base-content/40">
                        <span>student123</span>
                        <span className="badge badge-ghost scale-75 p-1 text-[8px] bg-base-300">Seed</span>
                      </div>
                    ) : (
                      <span className="text-base-content/30 font-mono text-xs italic select-none">••••••••</span>
                    )}
                  </td>
                  <td>
                    <div className="flex items-center gap-3">
                      <img
                        src={getAvatarUrl(std.photoUrl, std.fullName)}
                        className="h-7 w-7 rounded-full object-cover border border-base-content/10"
                        alt=""
                      />
                      <span className="font-medium text-base-content">{std.fullName}</span>
                    </div>
                  </td>
                  <td className="text-sm text-base-content/70">{std.department || "N/A"}</td>
                  <td className="text-sm text-base-content/70">{std.collegeName || "N/A"}</td>
                  <td>{statusBadge(std)}</td>
                  <td>
                    <div className="flex justify-end">
                      <div className="dropdown dropdown-top dropdown-left dropdown-end">
                        <button tabIndex={0} className="btn btn-ghost btn-xs gap-1.5">
                          <MoreHorizontal className="h-3.5 w-3.5" /> Actions
                        </button>
                        <ul tabIndex={0} className="dropdown-content z-50 menu menu-xs bg-base-300 border border-base-content/10 rounded-xl shadow-xl w-44 p-1">
                          <li><button onClick={() => openEdit(std)} className="flex gap-2 items-center"><Edit className="h-3.5 w-3.5" />Edit Profile</button></li>
                          <li><button onClick={() => { setAssignStudentId(std.id); setAssignedExamIds(std.assignedExams); setAssignOpen(true); }} className="flex gap-2 items-center"><BookOpen className="h-3.5 w-3.5 text-primary" />Assign Exams</button></li>
                          <li><button onClick={async () => { try { const res = await resetPassword.mutateAsync(std.id); setCredentials({ username: std.registrationId || "", password: res.password, action: "reset" }); setCredentialsOpen(true); if (res.password) { setTempPasswords(prev => ({ ...prev, [std.id]: res.password })); } } catch { alert("Failed to reset password."); } }} className="flex gap-2 items-center"><Key className="h-3.5 w-3.5 text-warning" />Reset Password</button></li>
                          <li><button onClick={() => toggleActive.mutate(std.id)} className="flex gap-2 items-center">{std.isActive ? <><X className="h-3.5 w-3.5 text-error" />Deactivate</> : <><Check className="h-3.5 w-3.5 text-success" />Activate</>}</button></li>
                          <div className="divider my-0.5" />
                          <li><button disabled={std.isBanned} onClick={() => banStudent.mutate(std.id)} className="flex gap-2 items-center text-error disabled:opacity-50"><AlertTriangle className="h-3.5 w-3.5" />Ban Student</button></li>
                          <li><button onClick={() => deleteStudent.mutate(std.id)} className="flex gap-2 items-center text-error"><Trash2 className="h-3.5 w-3.5" />Delete</button></li>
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

      {/* Add/Edit Student Modal */}
      {modalOpen && (
        <dialog open className="modal modal-open">
          <div className="modal-box bg-base-200 border border-base-300 max-w-md shadow-2xl">
            <button className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3" onClick={() => setModalOpen(false)}>✕</button>
            <h3 className="font-bold text-lg font-heading mb-1">{editingStudent ? "Edit Student" : "Add Student"}</h3>
            <p className="text-sm text-base-content/50 mb-4">Fill in the student details below.</p>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <fieldset className="fieldset gap-1"><legend className="fieldset-legend text-xs uppercase">Full Name</legend>
                <input className="input input-sm w-full bg-base-300 border-base-content/10" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} required />
              </fieldset>
              <fieldset className="fieldset gap-1"><legend className="fieldset-legend text-xs uppercase">College Name</legend>
                <input className="input input-sm w-full bg-base-300 border-base-content/10" value={formData.collegeName} onChange={(e) => setFormData({ ...formData, collegeName: e.target.value })} />
              </fieldset>
              <div className="grid grid-cols-2 gap-3">
                <fieldset className="fieldset gap-1"><legend className="fieldset-legend text-xs uppercase">Department</legend>
                  <input className="input input-sm w-full bg-base-300 border-base-content/10" value={formData.department} onChange={(e) => setFormData({ ...formData, department: e.target.value })} />
                </fieldset>
                <fieldset className="fieldset gap-1"><legend className="fieldset-legend text-xs uppercase">Year (1–4)</legend>
                  <input type="number" min={1} max={4} className="input input-sm w-full bg-base-300 border-base-content/10" value={formData.year} onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })} />
                </fieldset>
              </div>
              <fieldset className="fieldset gap-1"><legend className="fieldset-legend text-xs uppercase">Phone Number</legend>
                <input className="input input-sm w-full bg-base-300 border-base-content/10" value={formData.phoneNumber} onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })} />
              </fieldset>
              <fieldset className="fieldset gap-1"><legend className="fieldset-legend text-xs uppercase">Profile Photo</legend>
                <input type="file" accept="image/*" className="file-input file-input-sm w-full bg-base-300 border-base-content/10" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} />
              </fieldset>
              <div className="modal-action border-t border-base-300 pt-3 mt-2">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm">Save Student</button>
              </div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={() => setModalOpen(false)} />
        </dialog>
      )}

      {/* Assign Exams Modal */}
      {assignOpen && (
        <dialog open className="modal modal-open">
          <div className="modal-box bg-base-200 border border-base-300 max-w-md shadow-2xl">
            <button className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3" onClick={() => setAssignOpen(false)}>✕</button>
            <h3 className="font-bold text-lg font-heading mb-1">Assign Exam Schedules</h3>
            <p className="text-sm text-base-content/50 mb-4">Select all exam schedules to allocate for this student profile.</p>
            <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
              {exams?.map((e) => {
                const isChecked = assignedExamIds.includes(e.id);
                return (
                  <label key={e.id} className="flex items-center gap-3 p-3 rounded-xl bg-base-300 border border-base-content/10 cursor-pointer hover:bg-base-100 transition-colors">
                    <input type="checkbox" className="checkbox checkbox-primary checkbox-sm" checked={isChecked} onChange={() => setAssignedExamIds(isChecked ? assignedExamIds.filter((id) => id !== e.id) : [...assignedExamIds, e.id])} />
                    <div className="flex-1 truncate">
                      <span className="font-semibold text-sm text-base-content block">{e.title}</span>
                    </div>
                  </label>
                );
              })}
            </div>
            <div className="modal-action border-t border-base-300 pt-3 mt-2">
              <button className="btn btn-ghost btn-sm" onClick={() => setAssignOpen(false)}>Cancel</button>
              <button className="btn btn-primary btn-sm" onClick={async () => {
                try { await assignExams.mutateAsync({ studentId: assignStudentId, examIds: assignedExamIds }); setAssignOpen(false); refetchStudents(); }
                catch { alert("Failed to allocate exams."); }
              }}>Save Allocations</button>
            </div>
          </div>
          <div className="modal-backdrop" onClick={() => setAssignOpen(false)} />
        </dialog>
      )}

      {/* Credentials Dialog */}
      {credentialsOpen && (
        <dialog open className="modal modal-open">
          <div className="modal-box bg-base-200 border border-success/30 max-w-sm text-center shadow-2xl select-none">
            <button className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3" onClick={() => setCredentialsOpen(false)}>✕</button>
            <div className="flex flex-col items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-success/10 border border-success/20 flex items-center justify-center">
                <Check className="h-6 w-6 text-success" />
              </div>
              <h3 className="font-heading text-lg font-semibold text-base-content">
                {credentials.action === "created" ? "Student Registered" : "Password Reset Successfully"}
              </h3>
              <p className="text-xs leading-relaxed text-base-content/50">
                {credentials.action === "created"
                  ? "Student account created. Share these credentials with the student."
                  : "Password reset. Share the new password with the student."}
              </p>

              <div className="flex flex-col gap-2 font-mono text-xs text-left w-full bg-base-300 p-4 rounded-xl border border-base-content/10">
                <div className="flex justify-between items-center">
                  <span className="text-base-content/40">Username:</span>
                  <span className="font-bold text-base-content selection:bg-primary/30">{credentials.username}</span>
                </div>
                <div className="divider my-0.5" />
                <div className="flex justify-between items-center">
                  <span className="text-base-content/40">Password:</span>
                  <span className="font-bold text-success selection:bg-primary/30">{credentials.password || "N/A"}</span>
                </div>
              </div>

              <button onClick={() => setCredentialsOpen(false)} className="btn btn-success btn-sm w-full mt-1">
                Done
              </button>
            </div>
          </div>
          <div className="modal-backdrop" onClick={() => setCredentialsOpen(false)} />
        </dialog>
      )}

      {/* Bulk Credentials Dialog */}
      {bulkCredentialsOpen && (
        <dialog open className="modal modal-open">
          <div className="modal-box bg-base-200 border border-success/30 max-w-lg shadow-2xl">
            <button className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3" onClick={() => setBulkCredentialsOpen(false)}>✕</button>
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-success/10 border border-success/20 flex items-center justify-center shrink-0">
                  <Check className="h-5 w-5 text-success" />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-semibold text-base-content">
                    Bulk Import Done
                  </h3>
                  <p className="text-xs text-base-content/50">
                    Imported {bulkCredentials.length} students. Copy their credentials below.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto max-h-64 border border-base-content/10 rounded-xl bg-base-300">
                <table className="table table-xs table-pin-rows">
                  <thead>
                    <tr className="bg-base-300">
                      <th>Full Name</th>
                      <th>Username</th>
                      <th>Password</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bulkCredentials.map((cred, idx) => (
                      <tr key={idx} className="hover:bg-base-100 transition-colors">
                        <td className="font-medium text-base-content">{cred.fullName}</td>
                        <td className="font-mono text-xs text-base-content">{cred.username}</td>
                        <td className="font-mono text-xs text-success font-bold">{cred.password}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="modal-action border-t border-base-300 pt-3 mt-2">
                <button onClick={() => setBulkCredentialsOpen(false)} className="btn btn-success btn-sm w-full">
                  Done
                </button>
              </div>
            </div>
          </div>
          <div className="modal-backdrop" onClick={() => setBulkCredentialsOpen(false)} />
        </dialog>
      )}
    </div>
  );
}
