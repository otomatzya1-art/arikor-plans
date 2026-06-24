"use client";

import { useFormStatus } from "react-dom";

function DeleteBtn() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="border border-red-400 text-red-500 px-3 py-1.5 rounded-lg text-sm hover:bg-red-50 disabled:opacity-50 transition"
    >
      {pending ? "מוחק..." : "מחק"}
    </button>
  );
}

export default function DeleteProjectButton({
  action,
}: {
  action: () => Promise<void>;
}) {
  function handleSubmit(e: React.FormEvent) {
    if (!confirm("למחוק את הפרויקט לצמיתות?")) {
      e.preventDefault();
    }
  }

  return (
    <form action={action} onSubmit={handleSubmit}>
      <DeleteBtn />
    </form>
  );
}
