"use client";

import { useFormStatus } from "react-dom";

interface HoursEntry {
  id: string;
  date: Date;
  hours: number;
  note: string | null;
  user: { id: string; name: string };
}

interface Props {
  projectId: string;
  entries: HoursEntry[];
  currentUserId: string;
  isManager: boolean;
  addAction: (projectId: string, formData: FormData) => Promise<void>;
  deleteAction: (entryId: string, projectId: string) => Promise<void>;
}

function AddBtn() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}
      className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition">
      {pending ? "..." : "הוסף"}
    </button>
  );
}

export default function HoursSection({ projectId, entries, currentUserId, isManager, addAction, deleteAction }: Props) {
  const totalHours = entries.reduce((s, e) => s + e.hours, 0);
  const today = new Date().toISOString().split("T")[0];
  const boundAdd = addAction.bind(null, projectId);

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">שעות עבודה</h3>

      <form action={boundAdd} className="bg-gray-50 rounded-xl p-4 mb-5 border border-gray-200">
        <p className="text-sm font-medium text-gray-600 mb-3">הוסף רשומת שעות</p>
        <div className="flex flex-wrap gap-3">
          <div className="flex-1 min-w-32">
            <label className="block text-xs text-gray-500 mb-1">תאריך</label>
            <input name="date" type="date" required defaultValue={today}
              className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
          </div>
          <div className="w-24">
            <label className="block text-xs text-gray-500 mb-1">שעות</label>
            <input name="hours" type="number" step="0.5" min="0.5" required placeholder="0"
              className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
          </div>
          <div className="flex-1 min-w-40">
            <label className="block text-xs text-gray-500 mb-1">הערה</label>
            <input name="note" type="text" placeholder="אופציונלי"
              className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
          </div>
          <div className="flex items-end">
            <AddBtn />
          </div>
        </div>
      </form>

      {entries.length === 0 ? (
        <p className="text-gray-400 text-sm text-center py-6">אין רשומות שעות</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-right border-b border-gray-200">
                <th className="pb-2 font-medium text-gray-500">תאריך</th>
                {isManager && <th className="pb-2 font-medium text-gray-500">עובדת</th>}
                <th className="pb-2 font-medium text-gray-500">שעות</th>
                <th className="pb-2 font-medium text-gray-500">הערה</th>
                <th className="pb-2"></th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => {
                const canDelete = isManager || entry.user.id === currentUserId;
                return (
                  <tr key={entry.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-2 text-gray-700">{new Date(entry.date).toLocaleDateString("he-IL")}</td>
                    {isManager && <td className="py-2 text-gray-700">{entry.user.name}</td>}
                    <td className="py-2 font-semibold text-indigo-700">{entry.hours}</td>
                    <td className="py-2 text-gray-500">{entry.note ?? "—"}</td>
                    <td className="py-2">
                      {canDelete && (
                        <form action={deleteAction.bind(null, entry.id, projectId)}>
                          <DeleteBtn />
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-gray-300">
                <td colSpan={isManager ? 2 : 1} className="pt-2 font-semibold text-gray-700">סה&quot;כ</td>
                <td className="pt-2 font-bold text-indigo-700">{totalHours}</td>
                <td colSpan={2}></td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}

function DeleteBtn() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}
      className="text-red-400 hover:text-red-600 text-xs disabled:opacity-50">
      מחק
    </button>
  );
}
