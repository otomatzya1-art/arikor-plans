import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createEmployee, updateEmployee, deleteEmployee } from "@/app/actions/users";
import InlineForm from "@/components/InlineForm";
import DeleteButton from "@/components/DeleteButton";

export default async function EmployeesPage() {
  const session = await auth();
  if (session?.user.role !== "MANAGER") redirect("/");

  const employees = await prisma.user.findMany({
    where: { role: "EMPLOYEE" },
    orderBy: { name: "asc" },
  });

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">ניהול עובדות</h2>

      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <h3 className="font-semibold mb-4">הוסף עובדת</h3>
        <InlineForm action={createEmployee} fields={EMPLOYEE_FIELDS} submitLabel="הוסף" />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
        {employees.length === 0 ? (
          <p className="text-center py-8 text-gray-400">אין עובדות</p>
        ) : (
          employees.map((emp) => (
            <div key={emp.id} className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="font-medium">{emp.name}</p>
                  <p className="text-sm text-gray-500">@{emp.username}</p>
                </div>
                <DeleteButton
                  action={deleteEmployee.bind(null, emp.id)}
                  confirmMessage={`למחוק את ${emp.name}?`}
                />
              </div>
              <details className="text-sm">
                <summary className="text-indigo-600 cursor-pointer hover:underline">ערוך</summary>
                <div className="mt-3">
                  <InlineForm
                    action={updateEmployee.bind(null, emp.id)}
                    fields={[
                      { name: "name", label: "שם", defaultValue: emp.name },
                      { name: "username", label: "שם משתמש", defaultValue: emp.username },
                      { name: "password", label: "סיסמה חדשה (אופציונלי)", type: "password" },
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

const EMPLOYEE_FIELDS = [
  { name: "name", label: "שם מלא" },
  { name: "username", label: "שם משתמש" },
  { name: "password", label: "סיסמה", type: "password" },
];
