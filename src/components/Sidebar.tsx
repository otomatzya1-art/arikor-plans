"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

interface SidebarProps {
  role: string;
  userName: string;
}

const navItems = [
  { href: "/", label: "פרויקטים", icon: "📋" },
];

const managerItems = [
  { href: "/employees", label: "עובדות", icon: "👩‍💼" },
  { href: "/engineers", label: "מהנדסים", icon: "🔧" },
];

export default function Sidebar({ role, userName }: SidebarProps) {
  const pathname = usePathname();
  const isManager = role === "MANAGER";

  const items = isManager ? [...navItems, ...managerItems] : navItems;

  return (
    <aside className="w-52 bg-indigo-700 text-white flex flex-col min-h-screen">
      <div className="p-5 border-b border-indigo-600">
        <h1 className="font-bold text-xl">Arikor</h1>
        <p className="text-indigo-200 text-xs mt-1">ניהול פרויקטים</p>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {items.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition ${
                active
                  ? "bg-white text-indigo-700 font-semibold"
                  : "hover:bg-indigo-600"
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-indigo-600">
        <p className="text-indigo-200 text-xs mb-1">{userName}</p>
        <p className="text-indigo-300 text-xs mb-2">
          {isManager ? "מנהלת" : "עובדת"}
        </p>
        <Link
          href="/profile"
          className="block text-xs text-indigo-200 hover:text-white transition mb-2"
        >
          שינוי סיסמה
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="text-xs text-indigo-200 hover:text-white transition"
        >
          התנתקות
        </button>
      </div>
    </aside>
  );
}
