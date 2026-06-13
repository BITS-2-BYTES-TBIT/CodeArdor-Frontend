"use client";

import { useState } from "react";
import {
  useAdminQuestions, useCreateQuestion, useUpdateQuestion, useDeleteQuestion, useReassignQuestion, useAdminExams,
} from "@/services/admin";
import { QuestionResponse } from "@/types/admin";
import { Plus, Search, Edit, Trash2, MoreHorizontal, RefreshCw } from "lucide-react";

export default function QuestionsTab() {
  const [selectedExamId, setSelectedExamId] = useState("all");
  const [sectionFilter, setSectionFilter] = useState("");
  const [search, setSearch] = useState("");

  const { data: exams } = useAdminExams();
  const { data: questions, refetch: refetchQuestions } = useAdminQuestions({
    examId: selectedExamId === "all" ? undefined : selectedExamId,
    section: sectionFilter || undefined,
    search: search || undefined,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<QuestionResponse | null>(null);
  const [formData, setFormData] = useState({
    examId: "", questionText: "", section: "CS Fundamentals", correctOptionIndex: 0,
    optionA: "", optionB: "", optionC: "", optionD: "", pythonSnippet: "", jsSnippet: "",
  });

  const [reassignOpen, setReassignOpen] = useState(false);
  const [reassignQuestionId, setReassignQuestionId] = useState("");
  const [reassignTargetExamId, setReassignTargetExamId] = useState("");

  const createQuestion = useCreateQuestion();
  const updateQuestion = useUpdateQuestion();
  const deleteQuestion = useDeleteQuestion();
  const reassignQuestion = useReassignQuestion();

  const openCreate = () => {
    setEditingQuestion(null);
    setFormData({ examId: selectedExamId === "all" ? "" : selectedExamId, questionText: "", section: "CS Fundamentals", correctOptionIndex: 0, optionA: "", optionB: "", optionC: "", optionD: "", pythonSnippet: "", jsSnippet: "" });
    setModalOpen(true);
  };

  const openEdit = (q: QuestionResponse) => {
    setEditingQuestion(q);
    setFormData({ examId: q.examId, questionText: q.questionText, section: q.section, correctOptionIndex: q.correctOptionIndex, optionA: q.options[0]?.text || "", optionB: q.options[1]?.text || "", optionC: q.options[2]?.text || "", optionD: q.options[3]?.text || "", pythonSnippet: q.variants?.python || "", jsSnippet: q.variants?.javascript || "" });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const options = [{ text: formData.optionA }, { text: formData.optionB }, { text: formData.optionC }, { text: formData.optionD }];
    const variants: Record<string, string> = {};
    if (formData.pythonSnippet) variants["python"] = formData.pythonSnippet;
    if (formData.jsSnippet) variants["javascript"] = formData.jsSnippet;
    const payload = { examId: formData.examId, questionText: formData.questionText, section: formData.section, options, correctOptionIndex: Number(formData.correctOptionIndex), variants: Object.keys(variants).length > 0 ? variants : null };
    try {
      if (editingQuestion) { await updateQuestion.mutateAsync({ id: editingQuestion.id, question: payload }); }
      else { await createQuestion.mutateAsync(payload); }
      setModalOpen(false); setEditingQuestion(null); refetchQuestions();
    } catch (err: any) { alert(err.message || "Failed to save question."); }
  };

  return (
    <div className="flex flex-col gap-6">

      {/* Toolbar */}
      <div className="card bg-base-200 border border-base-300 shadow-sm">
        <div className="card-body p-4 flex-row flex-wrap gap-3 items-center justify-between">
          <div className="flex flex-wrap gap-2.5">
            <select className="select select-sm bg-base-300 border-base-content/10 w-52" value={selectedExamId} onChange={(e) => setSelectedExamId(e.target.value)}>
              <option value="all">All Examinations</option>
              {exams?.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
            </select>
            <label className="input input-sm bg-base-300 border-base-content/10 flex items-center gap-2 max-w-xs">
              <Search className="h-4 w-4 text-base-content/40 shrink-0" />
              <input type="text" placeholder="Search question prompt..." value={search} onChange={(e) => setSearch(e.target.value)} className="grow text-sm" />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => refetchQuestions()} className="btn btn-ghost btn-sm gap-2">
              <RefreshCw className="h-4 w-4" /> Refresh
            </button>
            <button onClick={openCreate} disabled={selectedExamId === "all"} className="btn btn-primary btn-sm gap-2 disabled:opacity-50">
              <Plus className="h-4 w-4" /> Add Question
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
                <th>Section</th>
                <th>Question Prompt</th>
                <th>Options</th>
                <th>Correct Key</th>
                <th>Variants</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {questions?.map((q) => (
                <tr key={q.id} className="hover:bg-base-300/50 border-base-300/50 transition-colors">
                  <td><span className="badge badge-primary badge-outline badge-sm font-mono">{q.section}</span></td>
                  <td className="font-medium text-base-content max-w-sm truncate">{q.questionText}</td>
                  <td className="font-mono text-sm text-base-content/70">{q.options.length} options</td>
                  <td className="font-mono font-bold text-success">Option {String.fromCharCode(65 + q.correctOptionIndex)}</td>
                  <td>
                    {q.variants ? (
                      <div className="flex gap-1">
                        {Object.keys(q.variants).map((l) => (
                          <span key={l} className="badge badge-neutral badge-xs font-mono uppercase">{l}</span>
                        ))}
                      </div>
                    ) : <span className="text-base-content/30">—</span>}
                  </td>
                  <td>
                    <div className="flex justify-end">
                      <div className="dropdown dropdown-top dropdown-end">
                        <button tabIndex={0} className="btn btn-ghost btn-xs gap-1.5">
                          <MoreHorizontal className="h-3.5 w-3.5" /> Actions
                        </button>
                        <ul tabIndex={0} className="dropdown-content z-50 menu menu-xs bg-base-300 border border-base-content/10 rounded-xl shadow-xl w-44 p-1">
                          <li><button onClick={() => openEdit(q)} className="flex gap-2 items-center"><Edit className="h-3.5 w-3.5" />Edit Question</button></li>
                          <li><button onClick={() => { setReassignQuestionId(q.id); setReassignTargetExamId(q.examId); setReassignOpen(true); }} className="flex gap-2 items-center"><Edit className="h-3.5 w-3.5 text-primary" />Reassign Exam</button></li>
                          <div className="divider my-0.5" />
                          <li><button onClick={() => deleteQuestion.mutate(q.id)} className="flex gap-2 items-center text-error"><Trash2 className="h-3.5 w-3.5" />Delete Question</button></li>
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

      {/* Add/Edit Modal */}
      {modalOpen && (
        <dialog open className="modal modal-open">
          <div className="modal-box bg-base-200 border border-base-300 max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
            <button className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3" onClick={() => setModalOpen(false)}>✕</button>
            <h3 className="font-bold text-lg font-heading mb-1">{editingQuestion ? "Edit Question" : "Create Question"}</h3>
            <p className="text-sm text-base-content/50 mb-4">Define question prompt, answers, and language variants.</p>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <fieldset className="fieldset gap-1"><legend className="fieldset-legend text-xs uppercase">Section Name</legend>
                <input className="input input-sm w-full bg-base-300 border-base-content/10" value={formData.section} onChange={(e) => setFormData({ ...formData, section: e.target.value })} required placeholder="e.g. CS Fundamentals" />
              </fieldset>
              <fieldset className="fieldset gap-1"><legend className="fieldset-legend text-xs uppercase">Question Text Prompt</legend>
                <textarea value={formData.questionText} onChange={(e) => setFormData({ ...formData, questionText: e.target.value })} required className="textarea textarea-sm w-full bg-base-300 border-base-content/10 h-24 text-sm" />
              </fieldset>

              <div className="divider text-xs text-base-content/40 my-0">Answer Options</div>
              {(["A", "B", "C", "D"] as const).map((letter, i) => {
                const key = `option${letter}` as keyof typeof formData;
                return (
                  <div key={letter} className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-base-content/50 w-4 text-center shrink-0">{letter}:</span>
                    <input className="input input-sm flex-1 bg-base-300 border-base-content/10" value={formData[key] as string} onChange={(e) => setFormData({ ...formData, [key]: e.target.value })} required />
                  </div>
                );
              })}

              <fieldset className="fieldset gap-1 mt-1"><legend className="fieldset-legend text-xs uppercase">Correct Option Key</legend>
                <select className="select select-sm w-full bg-base-300 border-base-content/10" value={String(formData.correctOptionIndex)} onChange={(e) => setFormData({ ...formData, correctOptionIndex: Number(e.target.value) })}>
                  <option value="0">Option A</option>
                  <option value="1">Option B</option>
                  <option value="2">Option C</option>
                  <option value="3">Option D</option>
                </select>
              </fieldset>

              <div className="divider text-xs text-base-content/40 my-0">Code Variants (Optional)</div>
              <fieldset className="fieldset gap-1"><legend className="fieldset-legend text-xs uppercase">Python Snippet</legend>
                <textarea value={formData.pythonSnippet} onChange={(e) => setFormData({ ...formData, pythonSnippet: e.target.value })} placeholder="def test():&#10;    pass" className="textarea textarea-sm w-full bg-base-300 border-base-content/10 h-20 font-mono text-xs" />
              </fieldset>
              <fieldset className="fieldset gap-1"><legend className="fieldset-legend text-xs uppercase">JavaScript Snippet</legend>
                <textarea value={formData.jsSnippet} onChange={(e) => setFormData({ ...formData, jsSnippet: e.target.value })} placeholder="function test() {&#10;}" className="textarea textarea-sm w-full bg-base-300 border-base-content/10 h-20 font-mono text-xs" />
              </fieldset>

              <div className="modal-action border-t border-base-300 pt-3 mt-2">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm">Save Question</button>
              </div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={() => setModalOpen(false)} />
        </dialog>
      )}
      {/* Reassign Question Modal */}
      {reassignOpen && (
        <dialog open className="modal modal-open">
          <div className="modal-box bg-base-200 border border-base-300 max-w-md shadow-2xl">
            <button className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3" onClick={() => setReassignOpen(false)}>✕</button>
            <h3 className="font-bold text-lg font-heading mb-1">Reassign Question</h3>
            <p className="text-sm text-base-content/50 mb-4">Select the target exam schedule to move this question into.</p>
            <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
              {exams?.filter((e) => e.id !== reassignTargetExamId).map((e) => (
                <label key={e.id} className="flex items-center gap-3 p-3 rounded-xl bg-base-300 border border-base-content/10 cursor-pointer hover:bg-base-100 transition-colors">
                  <input
                    type="radio"
                    name="targetExam"
                    className="radio radio-primary radio-sm"
                    checked={reassignTargetExamId === e.id}
                    onChange={() => setReassignTargetExamId(e.id)}
                  />
                  <div className="flex-1 truncate">
                    <span className="font-semibold text-sm text-base-content block">{e.title}</span>
                  </div>
                </label>
              ))}
            </div>
            <div className="modal-action border-t border-base-300 pt-3 mt-2">
              <button className="btn btn-ghost btn-sm" onClick={() => setReassignOpen(false)}>Cancel</button>
              <button className="btn btn-primary btn-sm" onClick={async () => {
                try {
                  await reassignQuestion.mutateAsync({ id: reassignQuestionId, examId: reassignTargetExamId });
                  setReassignOpen(false);
                  refetchQuestions();
                } catch {
                  alert("Failed to reassign question.");
                }
              }}>Move Question</button>
            </div>
          </div>
          <div className="modal-backdrop" onClick={() => setReassignOpen(false)} />
        </dialog>
      )}
    </div>
  );
}
