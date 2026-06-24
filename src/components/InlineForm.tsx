"use client";

import { useFormStatus } from "react-dom";

interface Field {
  name: string;
  label: string;
  type?: string;
  defaultValue?: string;
}

interface Props {
  action: (formData: FormData) => Promise<void>;
  fields: Field[];
  submitLabel: string;
}

function SubmitBtn({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition"
    >
      {pending ? "..." : label}
    </button>
  );
}

export default function InlineForm({ action, fields, submitLabel }: Props) {
  return (
    <form action={action} className="flex flex-wrap gap-3">
      {fields.map((field) => (
        <div key={field.name} className="flex-1 min-w-36">
          <label className="block text-xs text-gray-500 mb-1">{field.label}</label>
          <input
            name={field.name}
            type={field.type ?? "text"}
            defaultValue={field.defaultValue ?? ""}
            required={field.type !== "password"}
            className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
        </div>
      ))}
      <div className="flex items-end">
        <SubmitBtn label={submitLabel} />
      </div>
    </form>
  );
}
