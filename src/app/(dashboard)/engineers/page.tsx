import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createEngineer, updateEngineer, deleteEngineer } from "@/app/actions/users";
import InlineForm from "@/components/InlineForm";
import DeleteButton from "@/components/DeleteButton";

export default async function EngineersPage() {
  const session = await auth();
  if (session?.user.role !== "MANAGER") redirect("/");

  const engineers = await prisma.engineer.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">מהנדסים / סוכנים</h2>

      {/* Add form */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <h3 className="font-semibold mb-4">הוסף מהנדס/סוכן</h3>
        <InlineForm action={createEngineer} fields={ENGINEER_FIELDS} submitLabel="הוסף" />
      </div>

      {/* List */}
      <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
        {engineers.length === 0 ? (
          <p className="text-center py-8 text-gray-400">אין מהנדסים/סוכנים</p>
        ) : (
          engineers.map((eng) => (
            <div key={eng.id} className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="font-medium">{eng.name}</p>
                  {eng.phone && <p className="text-sm text-gray-500">{eng.phone}</p>}
                </div>
                <DeleteButton
                  action={deleteEngineer.bind(null, eng.id)}
                  confirmMessage={`למחוק את ${eng.name}?`}
                />
              </div>
              <details className="text-sm">
                <summary className="text-indigo-600 cursor-pointer hover:underline">ערוך</summary>
                <div className="mt-3">
                  <InlineForm
                    action={updateEngineer.bind(null, eng.id)}
                    fields={[
                      { name: "name", label: "שם", defaultValue: eng.name },
                      { name: "phone", label: "טלפון", defaultValue: eng.phone ?? "" },
                    ]}
                    submitLabel="שמור"
                  />
                </div>
              </details>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const ENGINEER_FIELDS = [
  { name: "name", label: "שם" },
  { name: "phone", label: "טלפון" },
];
