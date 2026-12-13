"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SUB_NAV = [
  { label: "Revenue", href: "/operations/revenue" },
  { label: "Expenses", href: "/operations/costs" },
  { label: "Categories", href: "/operations/categories" },
] as const;

export default function OperationsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <>
      <nav className="sub-nav no-print">
        <div className="sub-nav-inner">
          {SUB_NAV.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className={`nav-chip ${pathname === href ? "active" : ""}`}
            >
              {label}
            </Link>
          ))}
        </div>
      </nav>
      {children}
    </>
  );
}
