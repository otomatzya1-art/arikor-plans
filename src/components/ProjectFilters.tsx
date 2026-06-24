"use client";

import { useRouter, useSearchParams } from "next/navigation";

interface Employee {
  id: string;
  name: string;
}

export default function ProjectFilters({ employees }: { employees: Employee[] }) {
  const router = useRouter();
  const sp = useSearchParams();

  const update = (key: string, value: string) => {
    const params = new URLSearchParams(sp.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.push("/?" + params.toString());
  };

  return (
    <div className="flex flex-wrap gap-3 mb-6">
      <select
        onChange={(e) => update("status", e.target.value)}
        defaultValue={sp.get("status") ?? ""}
        className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white"
      >
        <option value="">כל הסטטוסים</option>
        <option value="WAITING_FOR_PROJECT">ממתינה לפרויקט</option>
        <option value="IN_PROGRESS">בעבודה</option>
        <option value="CORRECTIONS">תיקונים</option>
        <option value="WAITING_FOR">ממתין ל</option>
        <option value="DONE">סיימתי</option>
        <option value="HANDLED">טופל</option>
      </select>
      <select
        onChange={(e) => update("priority", e.target.value)}
        defaultValue={sp.get("priority") ?? ""}
        className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white"
      >
        <option value="">כל העדיפויות</option>
        <option value="HIGH">גבוהה</option>
        <option value="MEDIUM">בינונית</option>
        <option value="LOW">נמוכה</option>
      </select>
      {employees.length > 0 && (
        <select
          onChange={(e) => update("employee", e.target.value)}
          defaultValue={sp.get("employee") ?? ""}
          className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white"
        >
          <option value="">כל העובדות</option>
          {employees.map((emp) => (
            <option key={emp.id} value={emp.id}>{emp.name}</option>
          ))}
        </select>
      )}
    </div>
  );
}
