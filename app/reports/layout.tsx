"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SUB_NAV = [
  { label: "Executive Summary", href: "/reports/summary" },
  { label: "AI Action Brief", href: "/reports/ai-report" },
] as const;

export default function ReportsLayout({ children }: { children: React.ReactNode }) {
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
