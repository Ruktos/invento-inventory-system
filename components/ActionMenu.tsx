"use client";
import { useRef, useEffect, useState } from "react";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useButton } from "react-aria";

interface ActionMenuProps {
  onEdit: () => void;
  onDelete: () => void;
}

export default function ActionMenu({ onEdit, onDelete }: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const { buttonProps } = useButton(
    {
      onPress: () => {
        if (triggerRef.current) {
          const r = triggerRef.current.getBoundingClientRect();
          setPos({ top: r.bottom + 4, left: r.right - 140 });
        }
        setOpen(v => !v);
      },
      "aria-label": "Open actions menu",
      "aria-haspopup": "menu",
      "aria-expanded": open,
    },
    triggerRef
  );

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handle(e: MouseEvent) {
      if (
        menuRef.current && !menuRef.current.contains(e.target as Node) &&
        triggerRef.current && !triggerRef.current.contains(e.target as Node)
      ) setOpen(false);
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    function handle(e: KeyboardEvent) { if (e.key === "Escape") setOpen(false); }
    document.addEventListener("keydown", handle);
    return () => document.removeEventListener("keydown", handle);
  }, [open]);

  return (
    <>
      <button
        {...buttonProps}
        ref={triggerRef}
        className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition outline-none
          focus-visible:ring-2 focus-visible:ring-indigo-400"
      >
        <MoreHorizontal size={15} />
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          className="fixed z-[9999] bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 overflow-hidden
            animate-in fade-in zoom-in-95 duration-150"
          style={{ top: pos.top, left: pos.left, minWidth: 130 }}
        >
          <button
            role="menuitem"
            onClick={() => { onEdit(); setOpen(false); }}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700
              hover:bg-indigo-50 hover:text-indigo-600 transition-colors outline-none mx-0"
          >
            <Pencil size={13} /> Edit
          </button>
          <button
            role="menuitem"
            onClick={() => { onDelete(); setOpen(false); }}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-500
              hover:bg-red-50 transition-colors outline-none"
          >
            <Trash2 size={13} /> Delete
          </button>
        </div>
      )}
    </>
  );
}
