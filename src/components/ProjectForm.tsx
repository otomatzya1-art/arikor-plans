"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";

interface Employee { id: string; name: string }
interface Engineer { id: string; name: string }
interface ProjectData {
  id?: string;
  name?: string;
  client?: string;
  dueDate?: Date | null;
  description?: string | null;
  priority?: string;
  referenceNumber?: number | null;
  status?: string;
  waitingForText?: string | null;
  engineerId?: string | null;
  assignedUserIds?: string[];
}

interface Props {
  action: (formData: FormData) => Promise<void>;
  employees: Employee[];
  engineers: Engineer[];
  project?: ProjectData;
  submitLabel: string;
  isManager?: boolean;
}

function SubmitBtn({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 transition"
    >
      {pending ? "שומר..." : label}
    </button>
  );
}

export default function ProjectForm({ action, employees, engineers, project, submitLabel, isManager }: Props) {
  const [status, setStatus] = useState(project?.status ?? "WAITING_FOR_PROJECT");
  const assignedIds = project?.assignedUserIds ?? [];
  const dueDateStr = project?.dueDate
    ? new Date(project.dueDate).toISOString().split("T")[0]
    : "";

  return (
    <form action={action} className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">שם פרויקט *</label>
          <input name="name" required defaultValue={project?.name ?? ""}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">לקוח *</label>
          <input name="client" required defaultValue={project?.client ?? ""}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">תאריך</label>
          <input name="dueDate" type="date" defaultValue={dueDateStr}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">מספר תיוק</label>
          <input name="referenceNumber" type="number" defaultValue={project?.referenceNumber ?? ""}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">עדיפות</label>
          <select name="priority" defaultValue={project?.priority ?? "MEDIUM"}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400">
            <option value="HIGH">גבוהה</option>
            <option value="MEDIUM">בינונית</option>
            <option value="LOW">נמוכה</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">סטטוס</label>
          <select name="status" value={status} onChange={(e) => setStatus(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400">
            <option value="WAITING_FOR_PROJECT">ממתינה לפרויקט</option>
            <option value="IN_PROGRESS">בעבודה</option>
            <option value="CORRECTIONS">תיקונים</option>
            <option value="WAITING_FOR">ממתין ל</option>
            <option value="DONE">סיימתי</option>
            <option value="HANDLED">טופל</option>
          </select>
        </div>
      </div>

      {status === "WAITING_FOR" && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">ממתין ל (פרטים)</label>
          <input name="waitingForText" defaultValue={project?.waitingForText ?? ""}
            placeholder="לדוגמה: אישור לקוח / חומרים"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">תיאור / הערות</label>
        <textarea name="description" rows={3} defaultValue={project?.description ?? ""}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">מהנדס/סוכן</label>
        <select name="engineerId" defaultValue={project?.engineerId ?? ""}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400">
          <option value="">— ללא —</option>
          {engineers.map((eng) => (
            <option key={eng.id} value={eng.id}>{eng.name}</option>
          ))}
        </select>
      </div>

      {isManager && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">עובדות מוקצות</label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {employees.map((emp) => (
              <label key={emp.id} className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" name="employeeIds" value={emp.id}
                  defaultChecked={assignedIds.includes(emp.id)}
                  className="accent-indigo-600" />
                {emp.name}
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="pt-2">
        <SubmitBtn label={submitLabel} />
      </div>
    </form>
  );
}
