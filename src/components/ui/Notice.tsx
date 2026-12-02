import { useEffect } from "react";

export interface NoticeData {
  id: string; // a NEW id for every message, so the timer restarts for each one
  text: string;
  tone: "success" | "error";
}

interface NoticeProps {
  text: string;
  tone: "success" | "error";
  onDismiss: () => void; // the parent must pass a STABLE function (useCallback), or the timer restarts every render
}

const tones = {
  success: "border-emerald-300 bg-emerald-50 text-emerald-900",
  error: "border-red-300 bg-red-50 text-red-900",
};

function Notice({ text, tone, onDismiss }: NoticeProps) {
  // DAY 5 RECAP: a timer WITH cleanup. The message hides itself after 5 seconds.
  useEffect(() => {
    const timer = setTimeout(onDismiss, 5000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div role={tone === "error" ? "alert" : "status"} className={`fixed bottom-4 right-4 z-50 flex max-w-sm items-start gap-3 rounded-lg border p-3 text-sm shadow-lg ${tones[tone]}`}>
      <span className="flex-1">{text}</span>
      <button type="button" onClick={onDismiss} className="font-semibold hover:underline">Dismiss</button>
    </div>
  );
}

export default Notice;