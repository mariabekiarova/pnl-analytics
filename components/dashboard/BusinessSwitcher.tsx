"use client";

import { Building2, Info, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Business } from "../../hooks/useBusinessSwitcher";

type Props = {
  businesses: Business[];
  activeBusiness: Business;
  onSwitch: (id: string) => void;
  onAdd: (name: string) => void;
  showUpgradeModal: boolean;
  onCloseUpgrade: () => void;
};

export default function BusinessSwitcher({
  businesses,
  activeBusiness,
  showUpgradeModal,
  onCloseUpgrade,
}: Props) {
  const hasPreviewWorkspaces = businesses.length > 1;

  return (
    <>
      <div className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-panel)] px-3 py-2 shadow-[var(--app-shadow-sm)]">
        <span className="flex size-8 items-center justify-center rounded-full bg-[var(--bg-soft-2)] text-[var(--primary)]">
          <Building2 className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
            Workspace
          </p>
          <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{activeBusiness.name}</p>
        </div>
        <Badge variant="outline" className="rounded-full border-[var(--border)] bg-[var(--bg-soft)] text-[var(--text-secondary)]">
          Single workspace
        </Badge>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label="Workspace availability"
                className="inline-flex size-7 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-soft)] hover:text-[var(--text-primary)]"
              >
                <Info className="size-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent sideOffset={8}>
              Data is currently shared in one workspace.
              {hasPreviewWorkspaces ? " Saved workspace labels remain visible as preview data only." : ""}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      {showUpgradeModal && (
        <div className="modal-backdrop" onClick={onCloseUpgrade}>
          <div
            className="modal-card"
            style={{ width: "min(460px, 100%)" }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <Sparkles className="size-5" />
              </div>
              <div>
                <p className="section-kicker">Coming soon</p>
                <h2 className="mt-1 text-xl font-semibold text-[var(--text-primary)]">Real multi-workspace support</h2>
              </div>
            </div>

            <div className="space-y-3 text-sm leading-6 text-[var(--text-secondary)]">
              <p>
                Workspace switching is not fully implemented yet, so the product now stays honest and keeps you in a
                single shared workspace.
              </p>
              <p>
                Future premium workspaces will include isolated data, roles, invites, auditability, and saved views.
              </p>
            </div>

            <div className="modal-actions mt-6">
              <Button type="button" variant="outline" onClick={onCloseUpgrade}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
