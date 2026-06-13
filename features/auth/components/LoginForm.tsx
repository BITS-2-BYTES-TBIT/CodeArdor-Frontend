"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { User, GraduationCap, ShieldAlert, KeyRound, Loader2 } from "lucide-react";

import { useLoginStudent, useLoginAdmin, useMe } from "@/services/auth";
import { cacheUser } from "@/lib/api";
import { useAuthStore } from "@/stores/auth";

const studentSchema = z.object({
  registration_id: z.string().min(1, "Registration ID is required"),
  password: z.string().min(1, "Password is required"),
});

const adminSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

type StudentFormValues = z.infer<typeof studentSchema>;
type AdminFormValues = z.infer<typeof adminSchema>;

export default function LoginForm() {
  const router = useRouter();
  const { activeRole, setActiveRole } = useAuthStore();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loginStudent = useLoginStudent();
  const loginAdmin = useLoginAdmin();
  const { refetch: fetchMe } = useMe();

  const { register: registerStudent, handleSubmit: handleStudentSubmit, formState: { errors: studentErrors } } =
    useForm<StudentFormValues>({ resolver: zodResolver(studentSchema), defaultValues: { registration_id: "", password: "" } });

  const { register: registerAdmin, handleSubmit: handleAdminSubmit, formState: { errors: adminErrors } } =
    useForm<AdminFormValues>({ resolver: zodResolver(adminSchema), defaultValues: { username: "", password: "" } });

  const onStudentSubmit = (values: StudentFormValues) => {
    setErrorMessage(null);
    loginStudent.mutate(values, {
      onSuccess: async () => {
        try {
          const userResult = await fetchMe();
          if (userResult.data) {
            cacheUser(userResult.data);
            if (document.documentElement.requestFullscreen) {
              document.documentElement.requestFullscreen().catch((err) => console.warn("Auto-fullscreen blocked:", err));
            }
            router.push("/dashboard");
          } else {
            setErrorMessage("Authenticated but failed to retrieve profile details.");
          }
        } catch (err: any) {
          setErrorMessage(err.message || "Failed to load student profile.");
        }
      },
      onError: (err: any) => setErrorMessage(err.message || "Invalid Student credentials."),
    });
  };

  const onAdminSubmit = (values: AdminFormValues) => {
    setErrorMessage(null);
    loginAdmin.mutate(values, {
      onSuccess: async () => {
        try {
          const userResult = await fetchMe();
          if (userResult.data) { cacheUser(userResult.data); router.push("/admin"); }
          else setErrorMessage("Authenticated but failed to retrieve profile details.");
        } catch (err: any) { setErrorMessage(err.message || "Failed to load admin profile."); }
      },
      onError: (err: any) => setErrorMessage(err.message || "Invalid Admin username or password."),
    });
  };

  const isPending = loginStudent.isPending || loginAdmin.isPending;

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-base-100 p-4 sm:p-8 select-none">

      <div className="z-10 w-full max-w-md flex flex-col gap-6">

        {/* Branding */}
        <div className="text-center flex flex-col items-center gap-3">
          <div className="h-12 w-12 flex items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-base-content">CodeArdor CBT</h1>
          <p className="text-sm text-base-content/50">Computer Based Testing Portal</p>
        </div>

        {/* Card */}
        <div className="card bg-base-200 border border-base-300 shadow-lg">
          <div className="card-body gap-5">
            <div className="text-center border-b border-base-300 pb-4">
              <h2 className="font-heading text-lg font-semibold text-base-content">Sign In</h2>
            </div>

            {/* Role Tabs */}
            <div role="tablist" className="tabs tabs-box">
              <button
                type="button"
                role="tab"
                className={`tab gap-2 ${activeRole === "student" ? "tab-active" : ""}`}
                onClick={() => { setErrorMessage(null); setActiveRole("student"); }}
              >
                <GraduationCap className="h-4 w-4" /> Student Access
              </button>
              <button
                type="button"
                role="tab"
                className={`tab gap-2 ${activeRole === "admin" ? "tab-active" : ""}`}
                onClick={() => { setErrorMessage(null); setActiveRole("admin"); }}
              >
                <User className="h-4 w-4" /> Admin Console
              </button>
            </div>

            {/* Error Alert */}
            {errorMessage && (
              <div role="alert" className="alert alert-error text-sm">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <div>
                  <div className="font-semibold">Authentication Error</div>
                  <div className="text-xs">{errorMessage}</div>
                </div>
              </div>
            )}

            {/* Student Form */}
            {activeRole === "student" && (
              <form onSubmit={handleStudentSubmit(onStudentSubmit)} className="flex flex-col gap-4">
                <fieldset className="fieldset w-full">
                  <legend className="fieldset-legend text-xs font-semibold uppercase tracking-wider">Registration ID</legend>
                  <input
                    id="registration_id"
                    placeholder="e.g. CAD2K26-1001"
                    className={`input input-sm w-full ${studentErrors.registration_id ? "input-error" : ""}`}
                    disabled={isPending}
                    {...registerStudent("registration_id")}
                  />
                  {studentErrors.registration_id && <p className="text-error text-xs mt-1">{studentErrors.registration_id.message}</p>}
                </fieldset>
                <fieldset className="fieldset w-full">
                  <legend className="fieldset-legend text-xs font-semibold uppercase tracking-wider">Password</legend>
                  <input
                    id="student-password"
                    type="password"
                    placeholder="••••••••"
                    className={`input input-sm w-full ${studentErrors.password ? "input-error" : ""}`}
                    disabled={isPending}
                    {...registerStudent("password")}
                  />
                  {studentErrors.password && <p className="text-error text-xs mt-1">{studentErrors.password.message}</p>}
                </fieldset>
                <button type="submit" className="btn btn-primary btn-sm w-full" disabled={isPending}>
                  {isPending ? <><Loader2 className="animate-spin h-4 w-4" /> Signing in...</> : "Sign In"}
                </button>
              </form>
            )}

            {/* Admin Form */}
            {activeRole === "admin" && (
              <form onSubmit={handleAdminSubmit(onAdminSubmit)} className="flex flex-col gap-4">
                <fieldset className="fieldset w-full">
                  <legend className="fieldset-legend text-xs font-semibold uppercase tracking-wider">Username</legend>
                  <input
                    id="username"
                    placeholder="e.g. admin"
                    className={`input input-sm w-full ${adminErrors.username ? "input-error" : ""}`}
                    disabled={isPending}
                    {...registerAdmin("username")}
                  />
                  {adminErrors.username && <p className="text-error text-xs mt-1">{adminErrors.username.message}</p>}
                </fieldset>
                <fieldset className="fieldset w-full">
                  <legend className="fieldset-legend text-xs font-semibold uppercase tracking-wider">Password</legend>
                  <input
                    id="admin-password"
                    type="password"
                    placeholder="••••••••"
                    className={`input input-sm w-full ${adminErrors.password ? "input-error" : ""}`}
                    disabled={isPending}
                    {...registerAdmin("password")}
                  />
                  {adminErrors.password && <p className="text-error text-xs mt-1">{adminErrors.password.message}</p>}
                </fieldset>
                <button type="submit" className="btn btn-secondary btn-sm w-full" disabled={isPending}>
                  {isPending ? <><Loader2 className="animate-spin h-4 w-4" /> Signing in...</> : "Sign In"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <footer className="absolute bottom-4 text-[10px] text-base-content/20 text-center">
        &copy; {new Date().getFullYear()} CodeArdor. All rights reserved.
      </footer>
    </div>
  );
}
