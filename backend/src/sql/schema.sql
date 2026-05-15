-- ============================================================
-- FILE: src/sql/schema.sql
-- PURPOSE: Full TenantX database schema for Neon PostgreSQL
-- HOW TO RUN: Paste into Neon SQL editor or psql
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- USERS (single table for owners, tenants, admins)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  user_id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name         VARCHAR(150) NOT NULL,
  email             VARCHAR(255) NOT NULL UNIQUE,
  password_hash     TEXT NOT NULL,
  phone             VARCHAR(20),
  role              VARCHAR(20) NOT NULL CHECK (role IN ('TENANT','OWNER','ADMIN')),
  approval_status   VARCHAR(20) NOT NULL DEFAULT 'approved'
                    CHECK (approval_status IN ('approved','pending','rejected')),
  must_change_password BOOLEAN DEFAULT false,
  created_at        TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- REFRESH TOKENS (for JWT refresh flow)
-- ============================================================
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id            SERIAL PRIMARY KEY,
  user_id       UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  refresh_token TEXT NOT NULL,
  created_at    TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- PROPERTIES (buildings owned by an owner)
-- ============================================================
CREATE TABLE IF NOT EXISTS properties (
  property_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id      UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  address       TEXT NOT NULL,
  city          VARCHAR(100),
  total_units   INT DEFAULT 0,
  created_at    TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- FLATS / UNITS
-- ============================================================
CREATE TABLE IF NOT EXISTS flats (
  flat_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id   UUID REFERENCES properties(property_id) ON DELETE SET NULL,
  unit_number   VARCHAR(50) NOT NULL,
  rent_amount   DECIMAL(12,2) NOT NULL,
  status        VARCHAR(20) DEFAULT 'vacant' CHECK (status IN ('occupied','vacant')),
  created_at    TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- TENANTS (extends users — one row per tenant)
-- ============================================================
CREATE TABLE IF NOT EXISTS tenants (
  tenant_id       UUID PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
  current_flat_id UUID REFERENCES flats(flat_id) ON DELETE SET NULL,
  lease_start     DATE,
  lease_end       DATE,
  status          VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active','inactive','evicted')),
  last_active     TIMESTAMP DEFAULT NOW(),
  created_at      TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- BILLS
-- ============================================================
CREATE TABLE IF NOT EXISTS bills (
  bill_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  flat_id       UUID REFERENCES flats(flat_id) ON DELETE SET NULL,
  bill_type     VARCHAR(30) NOT NULL CHECK (bill_type IN ('RENT','ELECTRIC','GAS','SERVICE','OTHER')),
  month         VARCHAR(20),
  year          INT,
  amount        DECIMAL(12,2) NOT NULL,
  previous_due  DECIMAL(12,2) DEFAULT 0,
  late_fee      DECIMAL(12,2) DEFAULT 0,
  total_amount  DECIMAL(12,2) NOT NULL,
  status        VARCHAR(20) DEFAULT 'unpaid' CHECK (status IN ('unpaid','paid','overdue')),
  due_date      TIMESTAMP,
  created_at    TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- PAYMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS payments (
  payment_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id          UUID NOT NULL REFERENCES bills(bill_id) ON DELETE CASCADE,
  tenant_id        UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  amount_paid      DECIMAL(12,2) NOT NULL,
  payment_method   VARCHAR(30) DEFAULT 'CASH',
  transaction_ref  VARCHAR(100),
  payment_date     TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- PDFS (auto-pushed to tenant dashboard)
-- ============================================================
CREATE TABLE IF NOT EXISTS pdfs (
  pdf_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  bill_id           UUID REFERENCES bills(bill_id) ON DELETE SET NULL,
  payment_id        UUID REFERENCES payments(payment_id) ON DELETE SET NULL,
  pdf_type          VARCHAR(30) NOT NULL CHECK (pdf_type IN ('RECEIPT','INVOICE','NOTICE','LEASE')),
  file_url          TEXT NOT NULL,
  file_name         TEXT,
  sent_to_dashboard BOOLEAN DEFAULT true,
  generated_at      TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- COMPLAINTS (complaint box)
-- ============================================================
CREATE TABLE IF NOT EXISTS complaints (
  complaint_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  owner_id         UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  title            VARCHAR(200) NOT NULL,
  description      TEXT NOT NULL,
  status           VARCHAR(20) DEFAULT 'pending'
                   CHECK (status IN ('pending','accepted','scheduled','declined','resolved')),
  owner_response   TEXT,
  scheduled_visit  DATE,
  created_at       TIMESTAMP DEFAULT NOW(),
  updated_at       TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- NOTICES (owner announcements)
-- ============================================================
CREATE TABLE IF NOT EXISTS notices (
  notice_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id    UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  title       VARCHAR(200) NOT NULL,
  body        TEXT NOT NULL,
  audience    TEXT DEFAULT 'all',  -- 'all' or specific tenant_id
  created_at  TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- NOTICE READS (track who read what)
-- ============================================================
CREATE TABLE IF NOT EXISTS notice_reads (
  id          SERIAL PRIMARY KEY,
  notice_id   UUID NOT NULL REFERENCES notices(notice_id) ON DELETE CASCADE,
  tenant_id   UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  read_at     TIMESTAMP DEFAULT NOW(),
  UNIQUE (notice_id, tenant_id)
);

-- ============================================================
-- HEARTBEAT (keep Neon free tier alive — pinged every 5 min)
-- ============================================================
CREATE TABLE IF NOT EXISTS heartbeat (
  service_name  VARCHAR(50) PRIMARY KEY,
  last_ping     TIMESTAMP DEFAULT NOW()
);

-- Insert initial row so ON CONFLICT always works
INSERT INTO heartbeat (service_name, last_ping)
VALUES ('system', NOW())
ON CONFLICT (service_name) DO NOTHING;

-- ============================================================
-- INDEXES (performance)
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_bills_tenant      ON bills(tenant_id);
CREATE INDEX IF NOT EXISTS idx_payments_tenant   ON payments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_complaints_tenant ON complaints(tenant_id);
CREATE INDEX IF NOT EXISTS idx_complaints_owner  ON complaints(owner_id);
CREATE INDEX IF NOT EXISTS idx_pdfs_tenant       ON pdfs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_notices_owner     ON notices(owner_id);