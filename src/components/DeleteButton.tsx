"use client";

import { useFormStatus } from "react-dom";

function Btn() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}
      className="text-red-400 hover:text-red-600 text-sm disabled:opacity-50 transition">
      {pending ? "..." : "מחק"}
    </button>
  );
}

export default function DeleteButton({
  action,
  confirmMessage,
}: {
  action: () => Promise<void>;
  confirmMessage: string;
}) {
  function handleSubmit(e: React.FormEvent) {
    if (!confirm(confirmMessage)) e.preventDefault();
  }

  return (
    <form action={action} onSubmit={handleSubmit}>
      <Btn />
    </form>
  );
}
