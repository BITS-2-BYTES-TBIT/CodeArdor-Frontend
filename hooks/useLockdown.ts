import { useEffect, useState } from "react";

interface LockdownOptions {
  blockKeyboard?: boolean;
  blockClipboard?: boolean;
  detectDevTools?: boolean;
  onTabSwitch?: () => void;
  onDevToolsChange?: (isOpen: boolean) => void;
}

export function useLockdown({
  blockKeyboard = false,
  blockClipboard = false,
  detectDevTools = false,
  onTabSwitch,
  onDevToolsChange,
}: LockdownOptions = {}) {
  const [isDevToolsOpen, setIsDevToolsOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleContextMenu = (e: MouseEvent) => {
      if (blockClipboard) e.preventDefault();
    };

    const handleClipboard = (e: ClipboardEvent) => {
      if (blockClipboard) e.preventDefault();
    };

    const handleDragStart = (e: DragEvent) => {
      if (blockClipboard) e.preventDefault();
    };

    const handleDrop = (e: DragEvent) => {
      if (blockClipboard) e.preventDefault();
    };

    if (blockClipboard) {
      document.addEventListener("contextmenu", handleContextMenu);
      document.addEventListener("copy", handleClipboard);
      document.addEventListener("cut", handleClipboard);
      document.addEventListener("paste", handleClipboard);
      document.addEventListener("dragstart", handleDragStart);
      document.addEventListener("drop", handleDrop);
    }

    const allowedKeys = [
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "PageUp",
      "PageDown",
      "Home",
      "End",
      " ", // Space
      "Tab",
    ];

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!blockKeyboard) return;

      // Allow Refreshing ( Development ) - Block In Production
      // Allow Scroll Keys
      if (allowedKeys.includes(e.key)) {
        return;
      }

      const activeEl = document.activeElement;
      const isInput =
        activeEl &&
        (activeEl.tagName === "INPUT" ||
          activeEl.tagName === "TEXTAREA" ||
          (activeEl as HTMLElement).isContentEditable);

      if (isInput) {
        return;
      }
      e.preventDefault();
    };

    if (blockKeyboard) {
      window.addEventListener("keydown", handleKeyDown, true);
    }

    // Tab Switch And Window Blur Detection
    const handleVisibilityChange = () => {
      if (document.hidden && onTabSwitch) {
        onTabSwitch();
      }
    };

    const handleWindowBlur = () => {
      if (onTabSwitch) {
        onTabSwitch();
      }
    };

    if (onTabSwitch) {
      document.addEventListener("visibilitychange", handleVisibilityChange);
      window.addEventListener("blur", handleWindowBlur);
    }

    // DevTools And Window Size Detection
    let intervalId: any;
    const threshold = 160;

    const checkDevTools = () => {
      // Size Difference Check
      const isSizeDiffOpen =
        window.outerWidth - window.innerWidth > threshold ||
        window.outerHeight - window.innerHeight > threshold;

      // Getter Trick
      let isGetterOpen = false;
      const devtoolsDetector = {
        get open() {
          isGetterOpen = true;
          return true;
        },
      };

      console.log(devtoolsDetector);
      console.clear();

      const openState = isSizeDiffOpen || isGetterOpen;
      setIsDevToolsOpen(openState);
      if (onDevToolsChange) {
        onDevToolsChange(openState);
      }
    };

    if (detectDevTools) {
      window.addEventListener("resize", checkDevTools);
      intervalId = setInterval(checkDevTools, 1500);

      checkDevTools();
    }

    return () => {
      if (blockClipboard) {
        document.removeEventListener("contextmenu", handleContextMenu);
        document.removeEventListener("copy", handleClipboard);
        document.removeEventListener("cut", handleClipboard);
        document.removeEventListener("paste", handleClipboard);
        document.removeEventListener("dragstart", handleDragStart);
        document.removeEventListener("drop", handleDrop);
      }
      if (blockKeyboard) {
        window.removeEventListener("keydown", handleKeyDown, true);
      }
      if (onTabSwitch) {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        window.removeEventListener("blur", handleWindowBlur);
      }
      if (detectDevTools) {
        window.removeEventListener("resize", checkDevTools);
        clearInterval(intervalId);
      }
    };
  }, [blockKeyboard, blockClipboard, detectDevTools, onTabSwitch, onDevToolsChange]);

  return { isDevToolsOpen };
}
