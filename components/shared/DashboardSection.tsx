import { cn } from "@/lib/utils";

type Props = {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
};

export default function DashboardSection({
  id,
  eyebrow,
  title,
  description,
  children,
  className,
}: Props) {
  return (
    <section id={id} className={cn("dashboard-section", className)}>
      <div className="dashboard-section-header">
        {eyebrow ? <p className="section-kicker">{eyebrow}</p> : null}
        <h2 className="dashboard-section-title">{title}</h2>
        {description ? <p className="dashboard-section-desc">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}
