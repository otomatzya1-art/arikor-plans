"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { changePassword } from "@/app/actions/changePassword";

function SubmitBtn() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}
      className="w-full bg-indigo-600 text-white rounded-lg py-2 font-medium hover:bg-indigo-700 disabled:opacity-50 transition">
      {pending ? "שומר..." : "שנה סיסמה"}
    </button>
  );
}

export default function ChangePasswordForm() {
  const [message, setMessage] = useState<{ error?: string; success?: boolean } | null>(null);

  async function handleAction(formData: FormData) {
    const result = await changePassword(formData);
    setMessage(result ?? null);
  }

  return (
    <form action={handleAction} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">סיסמה נוכחית</label>
        <input name="current" type="password" required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">סיסמה חדשה</label>
        <input name="new" type="password" required minLength={6}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">אימות סיסמה חדשה</label>
        <input name="confirm" type="password" required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
      </div>

      {message?.error && <p className="text-red-500 text-sm">{message.error}</p>}
      {message?.success && <p className="text-green-600 text-sm font-medium">הסיסמה שונתה בהצלחה!</p>}

      <SubmitBtn />
    </form>
  );
}
