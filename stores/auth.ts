import { create } from "zustand";
import { clearAuthSession, redirectToLogin, getRefreshToken } from "@/lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

interface AuthUIStore {
  activeRole: "student" | "admin";
  setActiveRole: (role: "student" | "admin") => void;
  logout: () => void;
}

export const useAuthStore = create<AuthUIStore>((set) => ({
  activeRole: "student",
  setActiveRole: (role) => set({ activeRole: role }),
  logout: async () => {
    const refreshToken = getRefreshToken();
    if (refreshToken) {
      try {
        await fetch(`${API_BASE}/auth/logout`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
      } catch {
        // Silently fail — server revocation is best-effort on logout
      }
    }
    clearAuthSession();
    redirectToLogin();
  },
}));
