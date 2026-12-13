-- ═══════════════════════════════════════════════════════════════
-- Multi-User Collaboration Schema
-- Apply via: Supabase Dashboard → SQL Editor
-- ═══════════════════════════════════════════════════════════════

-- Organizations (workspaces)
CREATE TABLE IF NOT EXISTS organizations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  owner_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan        TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'scale')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Members
CREATE TABLE IF NOT EXISTS org_members (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id     UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  email       TEXT NOT NULL,
  role        TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('owner', 'accountant', 'viewer')),
  invited_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  accepted_at TIMESTAMPTZ,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  UNIQUE(org_id, email)
);

-- Invitations (pending, with expiry token)
CREATE TABLE IF NOT EXISTS invitations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  role        TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('accountant', 'viewer')),
  token       TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(32), 'hex'),
  expires_at  TIMESTAMPTZ NOT NULL DEFAULT now() + INTERVAL '7 days',
  accepted    BOOLEAN NOT NULL DEFAULT false
);

-- Add org_id to existing tables (run only once)
ALTER TABLE costs      ADD COLUMN IF NOT EXISTS org_id UUID REFERENCES organizations(id) ON DELETE CASCADE;
ALTER TABLE revenues   ADD COLUMN IF NOT EXISTS org_id UUID REFERENCES organizations(id) ON DELETE CASCADE;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS org_id UUID REFERENCES organizations(id) ON DELETE CASCADE;

-- ── Row-Level Security ──────────────────────────────────────────

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE org_members   ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitations   ENABLE ROW LEVEL SECURITY;

-- Owners + members can see their org
CREATE POLICY "org_select" ON organizations FOR SELECT
  USING (owner_id = auth.uid() OR id IN (
    SELECT org_id FROM org_members WHERE user_id = auth.uid() AND is_active = true
  ));

-- Only owners can update org
CREATE POLICY "org_update" ON organizations FOR UPDATE
  USING (owner_id = auth.uid());

-- Members can see their org's member list
CREATE POLICY "members_select" ON org_members FOR SELECT
  USING (org_id IN (
    SELECT id FROM organizations WHERE owner_id = auth.uid()
    UNION
    SELECT org_id FROM org_members WHERE user_id = auth.uid() AND is_active = true
  ));

-- Only owners can invite
CREATE POLICY "members_insert" ON org_members FOR INSERT
  WITH CHECK (org_id IN (SELECT id FROM organizations WHERE owner_id = auth.uid()));

-- Costs: members of same org can read; writers (owner/accountant) can write
CREATE POLICY "costs_org_select" ON costs FOR SELECT
  USING (org_id IS NULL OR org_id IN (
    SELECT org_id FROM org_members WHERE user_id = auth.uid() AND is_active = true
  ));

CREATE POLICY "costs_org_write" ON costs FOR INSERT
  WITH CHECK (org_id IN (
    SELECT org_id FROM org_members WHERE user_id = auth.uid() AND role IN ('owner', 'accountant') AND is_active = true
  ));

-- ── Indexes ─────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_org_members_org_id  ON org_members(org_id);
CREATE INDEX IF NOT EXISTS idx_org_members_user_id ON org_members(user_id);
CREATE INDEX IF NOT EXISTS idx_costs_org_id        ON costs(org_id);
CREATE INDEX IF NOT EXISTS idx_revenues_org_id     ON revenues(org_id);
