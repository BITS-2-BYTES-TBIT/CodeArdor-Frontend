"use client";

import { useWebSocketStore } from "@/stores/websocket";
import { Wifi, WifiOff, RefreshCw } from "lucide-react";

export default function WSStatus() {
  const connected = useWebSocketStore((s) => s.connected);
  const reconnecting = useWebSocketStore((s) => s.reconnecting);
  const attempt = useWebSocketStore((s) => s.reconnectAttempt);

  if (connected) {
    return (
      <div className="flex items-center gap-1.5 text-[10px] font-mono text-success select-none">
        <Wifi className="h-3 w-3" />
        Connected
      </div>
    );
  }

  if (reconnecting) {
    return (
      <div className="flex items-center gap-1.5 text-[10px] font-mono text-warning select-none">
        <RefreshCw className="h-3 w-3 animate-spin" />
        Reconnecting ({attempt})...
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 text-[10px] font-mono text-error select-none">
      <WifiOff className="h-3 w-3" />
      Disconnected
    </div>
  );
}
