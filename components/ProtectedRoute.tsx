"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMe } from "@/services/auth";
import { getAccessToken } from "@/lib/api";

import { useQueryClient } from "@tanstack/react-query";
import { useWebSocketStore } from "@/stores/websocket";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRole?: "student" | "admin";
}

export default function ProtectedRoute({ children, allowedRole }: ProtectedRouteProps) {
  const router = useRouter();
  const token = getAccessToken();
  const { data: user, isLoading, isError } = useMe();

  const connectWS = useWebSocketStore((state) => state.connect);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (token && user) {
      connectWS(token, queryClient, (type) => {
        if (type === "session_release") {
          window.location.reload();
        } else if (type === "session_retake") {
          window.location.href = "/dashboard";
        }
      });
    }
  }, [token, user, connectWS, queryClient]);

  useEffect(() => {
    // If no token exists in localStorage, redirect to login immediately
    if (!token && !isLoading) {
      router.replace("/login/");
    }
  }, [token, isLoading, router]);

  useEffect(() => {
    if (user) {
      // Role checking
      if (allowedRole && user.role !== allowedRole) {
        if (user.role === "admin") {
          router.replace("/admin");
        } else {
          router.replace("/dashboard");
        }
      }
    }
  }, [user, allowedRole, router]);

  if (isLoading) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center space-y-4">
          <span className="loading loading-spinner loading-md text-primary" />
          <p className="text-xs font-mono text-muted-foreground tracking-widest animate-pulse">
            VERIFYING ENCRYPTED SESSION PROFILE...
          </p>
        </div>
      </div>
    );
  }

  if (isError || !token) {
    return null;
  }

  if (!user) {
    return null;
  }

  // Banned screen enforcement
  if (user.role === "student" && user.is_banned) {
    return (
      <div className="z-50 fixed inset-0 flex flex-col items-center justify-center bg-background text-cbt-rose p-6">
        <div className="text-center space-y-4 max-w-md">
          <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-cbt-rose/10 border-2 border-cbt-rose animate-bounce">
            <span className="text-4xl font-extrabold font-heading">!</span>
          </div>
          <h1 className="text-3xl font-black font-heading tracking-widest">ACCESS REVOKED</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Your credentials have been flagged and access to the examination portal is suspended. This incident is logged.
          </p>
          <div className="text-[10px] text-muted-foreground/45 font-mono pt-4 border-t border-white/5">
            CLIENT_IP_AUDIT_STAMP_ACTIVE // REF: BAN_STATUS_ENFORCED
          </div>
        </div>
      </div>
    );
  }

  // If wrong role, return null and wait for the useEffect redirect
  if (allowedRole && user.role !== allowedRole) {
    return null;
  }

  return <>{children}</>;
}
