import type { ReactNode } from "react";
import Icon from "./Icon";
import type { IconName } from "./Icon";

interface StateMessageProps {
  icon: IconName;
  title: string;
  description: string;
  action?: ReactNode; // for example a Retry button
  tone?: "neutral" | "error"; // changes the icon color
}

// ONE component for every "nothing to show" screen: empty results and failures.
function StateMessage({ icon, title, description, action, tone = "neutral" }: StateMessageProps) {
  const iconStyle = tone === "error" ? "bg-red-50 text-red-600" : "bg-slate-100 text-slate-500";
  return (
    // role="alert" makes screen readers announce an error as soon as it appears
    <div role={tone === "error" ? "alert" : undefined} className="flex flex-col items-center px-6 py-14 text-center">
      <span className={`flex size-12 items-center justify-center rounded-full ${iconStyle}`}>
        <Icon name={icon} className="size-6" />
      </span>
      <h2 className="mt-4 text-base font-semibold">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-slate-600">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export default StateMessage;