"use client";

import { useState } from "react";
import { User } from "@/types/auth";
import { useListAdmins, useCreateAdmin, useDeleteAdmin, useUpdateAdminProfile } from "@/services/admin";
import { Plus, Trash2, Settings, Shield, MoreHorizontal, RefreshCw } from "lucide-react";

interface ControlsTabProps {
  adminMe: User | null;
}

export default function ControlsTab({ adminMe }: ControlsTabProps) {
  const { data: admins, refetch: refetchAdmins } = useListAdmins();

  const createAdmin = useCreateAdmin();
  const deleteAdmin = useDeleteAdmin();
  const updateAdminProfile = useUpdateAdminProfile();

  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({ username: "", fullName: "", password: "" });

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const fd = new FormData(form);
    try {
      await updateAdminProfile.mutateAsync(fd);
      alert("Administrative profile details updated successfully!");
    } catch (err: any) {
      alert(err.message || "Failed to update profile details.");
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createAdmin.mutateAsync(formData);
      setModalOpen(false);
      setFormData({ username: "", fullName: "", password: "" });
      refetchAdmins();
    } catch (err: any) {
      alert(err.message || "Failed to register administrator.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

      {/* Profile Settings */}
      <div className="card bg-base-200 border border-base-300 shadow-sm">
        <div className="card-body gap-4">
          <div className="flex items-center gap-2 border-b border-base-300 pb-4">
            <Settings className="h-4 w-4 text-primary" />
            <div>
              <h3 className="font-bold text-base font-heading text-base-content">Profile Settings</h3>
              <p className="text-xs text-base-content/50">Update your administrative profile name and login passwords.</p>
            </div>
          </div>
          <form onSubmit={handleProfileSubmit} className="flex flex-col gap-4">
            <fieldset className="fieldset gap-1">
              <legend className="fieldset-legend text-xs uppercase tracking-wider">Full Name</legend>
              <input id="prof-name" name="fullName" className="input input-sm w-full bg-base-300 border-base-content/10" defaultValue={adminMe?.full_name} required />
            </fieldset>
            <fieldset className="fieldset gap-1">
              <legend className="fieldset-legend text-xs uppercase tracking-wider">New Password (Optional)</legend>
              <input id="prof-new-pass" name="password" type="password" placeholder="••••••••" className="input input-sm w-full bg-base-300 border-base-content/10" />
            </fieldset>
            <button type="submit" className="btn btn-secondary btn-sm w-full">
              Save Profile Details
            </button>
          </form>
        </div>
      </div>

      {/* Console Users */}
      <div className="card bg-base-200 border border-base-300 shadow-sm">
        <div className="card-body gap-4">
          <div className="flex items-center justify-between border-b border-base-300 pb-4">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-secondary" />
              <div>
              <h3 className="font-bold text-base font-heading text-base-content">Admin Users</h3>
              <p className="text-xs text-base-content/50">Manage admin accounts.</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => refetchAdmins()} className="btn btn-ghost btn-sm gap-2">
                <RefreshCw className="h-4 w-4" /> Refresh
              </button>
              <button
                onClick={() => { setFormData({ username: "", fullName: "", password: "" }); setModalOpen(true); }}
                className="btn btn-primary btn-sm gap-2"
              >
                <Plus className="h-4 w-4" /> New Admin
              </button>
            </div>
          </div>

          <div className="overflow-visible max-h-80">
            <table className="table table-sm">
              <thead className="bg-base-300 text-base-content/60 text-xs font-mono uppercase">
                <tr>
                  <th>Username</th>
                  <th>Full Name</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {admins?.map((adm) => (
                  <tr key={adm.id} className="hover:bg-base-300/50 border-base-300/50 transition-colors">
                    <td className="font-mono font-semibold text-base-content">{adm.username}</td>
                    <td className="font-medium text-base-content/80">{adm.fullName}</td>
                    <td>
                      <div className="flex justify-end">
                        <div className="dropdown dropdown-top dropdown-end">
                          <button
                            tabIndex={0}
                            disabled={adm.id === adminMe?.id}
                            className="btn btn-ghost btn-xs gap-1.5 disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <MoreHorizontal className="h-3.5 w-3.5" /> Actions
                          </button>
                          <ul tabIndex={0} className="dropdown-content z-50 menu menu-xs bg-base-300 border border-base-content/10 rounded-xl shadow-xl w-36 p-1">
                            <li>
                              <button onClick={() => deleteAdmin.mutate(adm.id)} className="flex gap-2 items-center text-error">
                                <Trash2 className="h-3.5 w-3.5" /> Delete User
                              </button>
                            </li>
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
      </div>

      {/* Register Admin Modal */}
      {modalOpen && (
        <dialog open className="modal modal-open">
          <div className="modal-box bg-base-200 border border-base-300 max-w-sm shadow-2xl">
            <button className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3" onClick={() => setModalOpen(false)}>✕</button>
            <h3 className="font-bold text-lg font-heading mb-1">Add Admin</h3>
            <p className="text-sm text-base-content/50 mb-4">Create a new admin account.</p>
            <form onSubmit={handleCreateSubmit} className="flex flex-col gap-3">
              <fieldset className="fieldset gap-1">
                <legend className="fieldset-legend text-xs uppercase tracking-wider">Username</legend>
                <input className="input input-sm w-full bg-base-300 border-base-content/10" value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })} required />
              </fieldset>
              <fieldset className="fieldset gap-1">
                <legend className="fieldset-legend text-xs uppercase tracking-wider">Full Name</legend>
                <input className="input input-sm w-full bg-base-300 border-base-content/10" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} required />
              </fieldset>
              <fieldset className="fieldset gap-1">
                <legend className="fieldset-legend text-xs uppercase tracking-wider">Password</legend>
                <input type="password" className="input input-sm w-full bg-base-300 border-base-content/10" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required />
              </fieldset>
              <div className="modal-action border-t border-base-300 pt-3 mt-2">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm">Add Admin</button>
              </div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={() => setModalOpen(false)} />
        </dialog>
      )}
    </div>
  );
}
