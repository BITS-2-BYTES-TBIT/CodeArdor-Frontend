import { create } from "zustand";
import { QueryClient } from "@tanstack/react-query";

interface WSState {
  socket: WebSocket | null;
  connected: boolean;
  reconnecting: boolean;
  reconnectAttempt: number;
  
  connect: (token: string, queryClient: QueryClient, onStudentEvent?: (type: string, data: any) => void) => void;
  disconnect: () => void;
  sendMessage: (type: string, data: any) => void;
}

export const useWebSocketStore = create<WSState>((set, get) => {
  let reconnectTimeout: any = null;

  return {
    socket: null,
    connected: false,
    reconnecting: false,
    reconnectAttempt: 0,

    connect: (token, queryClient, onStudentEvent) => {
      // Avoid duplicate connections
      if (get().socket && get().socket?.readyState === WebSocket.OPEN) {
        return;
      }

      // Clear reconnect timeouts
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
      }

      const BASE_WS_URL =
        process.env.NEXT_PUBLIC_WS_URL ||
        (process.env.NEXT_PUBLIC_API_URL
          ? process.env.NEXT_PUBLIC_API_URL.replace(/^http/, "ws")
          : "ws://localhost:8000/api");

      const wsUrl = `${BASE_WS_URL}/ws/monitor?token=${token}`;
      const socket = new WebSocket(wsUrl);

      socket.onopen = () => {
        console.log("WebSocket connected to proctoring server.");
        set({ socket, connected: true, reconnecting: false, reconnectAttempt: 0 });
      };

      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          const { type, data } = message;

          console.log("WebSocket message received:", type, data);

          // 1. Admin-side reactive updates (Invalidate queries so fresh server state is refetched)
          if (type === "monitor_update" || type === "student_warning") {
            queryClient.invalidateQueries({ queryKey: ["proctorSessions"] });
            queryClient.invalidateQueries({ queryKey: ["heldSessions"] });
            queryClient.invalidateQueries({ queryKey: ["adminAnalytics"] });
          } else if (type === "exam_submitted") {
            queryClient.invalidateQueries({ queryKey: ["proctorSessions"] });
            queryClient.invalidateQueries({ queryKey: ["heldSessions"] });
            queryClient.invalidateQueries({ queryKey: ["adminLeaderboard"] });
            queryClient.invalidateQueries({ queryKey: ["adminAnalytics"] });
          } else if (type === "leaderboard_update") {
            queryClient.invalidateQueries({ queryKey: ["adminLeaderboard"] });
          }

          // 2. Student-side reactive updates
          if (type === "session_hold" || type === "session_release" || type === "session_retake") {
            queryClient.invalidateQueries({ queryKey: ["studentStatus"] });
            queryClient.invalidateQueries({ queryKey: ["assignedExams"] });
            if (onStudentEvent) {
              onStudentEvent(type, data);
            }
          }
        } catch (err) {
          console.error("Failed to process incoming WS message:", err);
        }
      };

      socket.onclose = (e) => {
        console.log("WebSocket disconnected.", e.reason);
        set({ socket: null, connected: false });

        // Auto-reconnect logic if not clean exit
        if (e.code !== 1000) {
          const attempt = get().reconnectAttempt + 1;
          set({ reconnecting: true, reconnectAttempt: attempt });
          const delay = Math.min(3000 * Math.pow(1.5, attempt - 1), 30000);
          reconnectTimeout = setTimeout(() => {
            console.log(`Reconnecting WebSocket (attempt ${attempt})...`);
            get().connect(token, queryClient, onStudentEvent);
          }, delay);
        }
      };

      socket.onerror = (err) => {
        console.error("WebSocket error:", err);
        socket.close();
      };
    },

    disconnect: () => {
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
      }
      if (get().socket) {
        get().socket?.close(1000, "Clean logout");
      }
      set({ socket: null, connected: false });
    },

    sendMessage: (type, data) => {
      const socket = get().socket;
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type, data }));
      } else {
        console.warn("Cannot send message, WebSocket is not open.");
      }
    },
  };
});
