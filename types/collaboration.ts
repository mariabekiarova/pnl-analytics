/**
 * Multi-user collaboration types
 * These mirror the Supabase schema defined in migrations/multi_user_schema.sql
 */

export type CollabRole = "owner" | "accountant" | "viewer";

export type OrgMember = {
  id: string;
  org_id: string;
  user_id: string;
  email: string;
  role: CollabRole;
  invited_at: string;
  accepted_at: string | null;
  is_active: boolean;
};

export type Organization = {
  id: string;
  name: string;
  owner_id: string;
  plan: "free" | "pro" | "scale";
  created_at: string;
};

export type Invitation = {
  id: string;
  org_id: string;
  email: string;
  role: CollabRole;
  token: string;
  expires_at: string;
  accepted: boolean;
};

/** Permission matrix — what each role can do */
export const ROLE_PERMISSIONS: Record<CollabRole, {
  canWrite: boolean;
  canDelete: boolean;
  canInvite: boolean;
  canManageBilling: boolean;
}> = {
  owner: { canWrite: true, canDelete: true, canInvite: true, canManageBilling: true },
  accountant: { canWrite: true, canDelete: false, canInvite: false, canManageBilling: false },
  viewer: { canWrite: false, canDelete: false, canInvite: false, canManageBilling: false },
};

export function hasPermission(role: CollabRole, action: keyof typeof ROLE_PERMISSIONS[CollabRole]): boolean {
  return ROLE_PERMISSIONS[role][action];
}
