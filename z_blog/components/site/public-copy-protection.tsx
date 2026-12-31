"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const editable = "input, textarea, [contenteditable]:not([contenteditable='false'])";

function isEditable(target: EventTarget | null) {
  return target instanceof Element && Boolean(target.closest(editable));
}

export default function PublicCopyProtection() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname === "/admin" || pathname.startsWith("/admin/")) return;

    const root = document.documentElement;
    root.dataset.publicCopyProtection = "on";

    function blockCopy(event: ClipboardEvent) {
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed) {
        const container = selection.getRangeAt(0).commonAncestorContainer;
        if (!isEditable(container instanceof Element ? container : container.parentElement)) {
          event.preventDefault();
          return;
        }
      }
      if (!isEditable(event.target)) event.preventDefault();
    }

    function blockContextMenu(event: MouseEvent) {
      if (!isEditable(event.target)) event.preventDefault();
    }

    function blockImageDrag(event: DragEvent) {
      if (event.target instanceof HTMLImageElement && !isEditable(event.target)) event.preventDefault();
    }

    document.addEventListener("copy", blockCopy, true);
    document.addEventListener("contextmenu", blockContextMenu, true);
    document.addEventListener("dragstart", blockImageDrag, true);
    return () => {
      delete root.dataset.publicCopyProtection;
      document.removeEventListener("copy", blockCopy, true);
      document.removeEventListener("contextmenu", blockContextMenu, true);
      document.removeEventListener("dragstart", blockImageDrag, true);
    };
  }, [pathname]);

  return null;
}
