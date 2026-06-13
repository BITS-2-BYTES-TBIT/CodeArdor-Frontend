"use client";

import { ReactNode, useEffect, useState } from "react";
import { Monitor } from "lucide-react";

interface DesktopOnlyGuardProps {
  children: ReactNode;
}

export default function DesktopOnlyGuard({ children }: DesktopOnlyGuardProps) {
  const [isDesktop, setIsDesktop] = useState<boolean>(true);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };

    handleResize();

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (!mounted) {
    return null;
  }

  if (!isDesktop) {
    return (
      <div className="z-50 fixed inset-0 flex flex-col items-center justify-center bg-base-100 text-base-content p-6">
        <div className="text-center space-y-4 max-w-md">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-xl bg-warning/10 border border-warning/20 text-warning">
            <Monitor className="h-8 w-8 animate-pulse" />
          </div>
          <h1 className="text-2xl font-bold font-heading">Desktop Required</h1>
          <p className="text-sm text-base-content/60 leading-relaxed">
            This exam requires a screen width of at least <span className="font-semibold text-base-content">1024px</span>. Please use a desktop or laptop.
          </p>
          <p className="text-xs text-warning font-mono">
            Please maximize your browser or switch to a desktop device.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
