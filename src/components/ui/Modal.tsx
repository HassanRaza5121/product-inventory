import { useEffect, useId, useRef } from "react"; // useRef: DAY 5 RECAP (DOM access)
import type { ReactNode } from "react";
import Icon from "./Icon";

interface ModalProps {
  open: boolean; // the PARENT decides when the dialog is open
  title: string;
  onClose: () => void;
  children: ReactNode;
}

// NEW IN DAY 7: the native <dialog> element. showModal() gives us, for free: a dark backdrop,
// the Escape key, focus moving into the dialog, and focus returning to the button afterwards.
function Modal({ open, title, onClose, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null); // the real <dialog> element
  const titleId = useId(); // a unique id, so aria-labelledby can point at the title

  // DAY 5 RECAP: syncing React state with something outside React (the browser's dialog) is an effect.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose} // fires when the dialog closes (Escape, the X button, or dialog.close())
      // A click on the dark backdrop counts as a click on the dialog element itself
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/50"
    >
      <div className="p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-lg font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-slate-500 hover:bg-slate-100">
            <Icon name="plus" className="size-5 rotate-45" /> {/* a plus turned 45 degrees is an X */}
          </button>
        </div>
        {/* Children exist only while open, so a form starts fresh every time the dialog opens */}
        {open && children}
      </div>
    </dialog>
  );
}

export default Modal;