const statusConfig: Record<string, { label: string; className: string }> = {
  WAITING_FOR_PROJECT: { label: "ממתינה לפרויקט", className: "bg-gray-100 text-gray-600" },
  IN_PROGRESS: { label: "בעבודה", className: "bg-blue-100 text-blue-700" },
  CORRECTIONS: { label: "תיקונים", className: "bg-orange-100 text-orange-700" },
  WAITING_FOR: { label: "ממתין ל", className: "bg-yellow-100 text-yellow-700" },
  DONE: { label: "סיימתי", className: "bg-green-100 text-green-700" },
  HANDLED: { label: "טופל", className: "bg-purple-100 text-purple-700" },
};

const priorityConfig: Record<string, { label: string; className: string }> = {
  HIGH: { label: "עדיפות גבוהה", className: "bg-red-100 text-red-700" },
  MEDIUM: { label: "עדיפות בינונית", className: "bg-yellow-100 text-yellow-700" },
  LOW: { label: "עדיפות נמוכה", className: "bg-green-100 text-green-700" },
};

export function StatusBadge({ status }: { status: string }) {
  const cfg = statusConfig[status] ?? { label: status, className: "bg-gray-100 text-gray-600" };
  return (
    <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  const cfg = priorityConfig[priority] ?? { label: priority, className: "bg-gray-100 text-gray-600" };
  return (
    <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}

export const STATUS_LABELS: Record<string, string> = Object.fromEntries(
  Object.entries(statusConfig).map(([k, v]) => [k, v.label])
);
