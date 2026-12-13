"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SUB_NAV = [
  { label: "Overview", href: "/insights/overview" },
  { label: "Variance", href: "/insights/analytics" },
  { label: "Anomalies", href: "/insights/anomalies" },
  { label: "AI Copilot", href: "/insights/ai-cfo" },
] as const;

export default function InsightsLayout({ children }: { children: React.ReactNode }) {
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
