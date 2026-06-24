import { auth } from "@/lib/auth";
import ChangePasswordForm from "@/components/ChangePasswordForm";

export default async function ProfilePage() {
  const session = await auth();

  return (
    <div className="max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-6">הגדרות אישיות</h2>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <p className="text-sm text-gray-500 mb-5">
          מחובר כ: <span className="font-medium text-gray-800">{session?.user.name}</span>
        </p>
        <h3 className="font-semibold mb-4">שינוי סיסמה</h3>
        <ChangePasswordForm />
      </div>
    </div>
  );
}
