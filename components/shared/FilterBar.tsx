import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type FilterChip = {
  id: string;
  label: string;
};

type Props = {
  title?: string;
  description?: string;
  searchValue?: string;
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
  chips?: FilterChip[];
  activeChip?: string;
  onChipSelect?: (id: string) => void;
  actions?: React.ReactNode;
  className?: string;
};

export default function FilterBar({
  title,
  description,
  searchValue,
  searchPlaceholder = "Search",
  onSearchChange,
  chips = [],
  activeChip,
  onChipSelect,
  actions,
  className,
}: Props) {
  return (
    <div className={cn("premium-surface rounded-[24px] border-0 p-4", className)}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          {title ? <h3 className="text-lg font-semibold text-[var(--text-primary)]">{title}</h3> : null}
          {description ? <p className="text-sm text-[var(--text-secondary)]">{description}</p> : null}
        </div>

        <div className="flex w-full flex-col gap-3 lg:max-w-[760px] lg:flex-row lg:items-center lg:justify-end">
          {typeof searchValue === "string" && onSearchChange ? (
            <label className="relative block min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                className="field h-10 pl-9"
                value={searchValue}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
              />
            </label>
          ) : null}

          {chips.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {chips.map((chip) => (
                <Button
                  key={chip.id}
                  type="button"
                  size="sm"
                  variant={chip.id === activeChip ? "default" : "outline"}
                  className={cn(
                    "rounded-full",
                    chip.id === activeChip
                      ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                      : "border-[var(--border)] bg-[var(--bg-panel)] text-[var(--text-secondary)] hover:bg-[var(--bg-soft)]"
                  )}
                  onClick={() => onChipSelect?.(chip.id)}
                >
                  {chip.label}
                </Button>
              ))}
            </div>
          ) : null}

          {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
        </div>
      </div>
    </div>
  );
}
