-- ============================================================
-- PMS 2026 - Initial Schema Migration
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- employees
-- ============================================================
CREATE TABLE IF NOT EXISTS public.employees (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  emp_code      VARCHAR(20)  UNIQUE NOT NULL,
  first_name    VARCHAR(100) NOT NULL,
  last_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(255) UNIQUE NOT NULL,
  department    VARCHAR(100),
  position      VARCHAR(100),
  role          VARCHAR(20)  NOT NULL DEFAULT 'employee'
                  CHECK (role IN ('employee', 'manager', 'hr', 'admin')),
  manager_id    UUID REFERENCES public.employees(id) ON DELETE SET NULL,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- kpi_targets
-- ============================================================
CREATE TABLE IF NOT EXISTS public.kpi_targets (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id   UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  period_year   INT  NOT NULL,
  period_half   INT  NOT NULL CHECK (period_half IN (1, 2)),
  kpi_name      VARCHAR(255) NOT NULL,
  weight        NUMERIC(5,2) NOT NULL,
  target_value  NUMERIC(12,2),
  unit          VARCHAR(50),
  description   TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- kpi_results
-- ============================================================
CREATE TABLE IF NOT EXISTS public.kpi_results (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  kpi_target_id   UUID NOT NULL REFERENCES public.kpi_targets(id)  ON DELETE CASCADE,
  employee_id     UUID NOT NULL REFERENCES public.employees(id)     ON DELETE CASCADE,
  actual_value    NUMERIC(12,2),
  score           NUMERIC(5,2),
  remarks         TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- okr_targets
-- ============================================================
CREATE TABLE IF NOT EXISTS public.okr_targets (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id     UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  period_year     INT  NOT NULL,
  period_quarter  INT  NOT NULL CHECK (period_quarter IN (1, 2, 3, 4)),
  objective       TEXT NOT NULL,
  key_result      TEXT NOT NULL,
  weight          NUMERIC(5,2),
  target_value    NUMERIC(12,2),
  unit            VARCHAR(50),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- okr_results
-- ============================================================
CREATE TABLE IF NOT EXISTS public.okr_results (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  okr_target_id   UUID NOT NULL REFERENCES public.okr_targets(id)  ON DELETE CASCADE,
  employee_id     UUID NOT NULL REFERENCES public.employees(id)     ON DELETE CASCADE,
  actual_value    NUMERIC(12,2),
  score           NUMERIC(5,2),
  remarks         TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- behavior_targets
-- ============================================================
CREATE TABLE IF NOT EXISTS public.behavior_targets (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  behavior_name   VARCHAR(255) NOT NULL,
  description     TEXT,
  weight          NUMERIC(5,2) NOT NULL,
  period_year     INT  NOT NULL,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- evaluation_scores
-- ============================================================
CREATE TABLE IF NOT EXISTS public.evaluation_scores (
  id                  UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id         UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  behavior_target_id  UUID NOT NULL REFERENCES public.behavior_targets(id) ON DELETE CASCADE,
  period_year         INT  NOT NULL,
  score               NUMERIC(5,2),
  evaluator_id        UUID REFERENCES public.employees(id) ON DELETE SET NULL,
  remarks             TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- pe_summary
-- ============================================================
CREATE TABLE IF NOT EXISTS public.pe_summary (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id     UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  period_year     INT  NOT NULL,
  period_half     INT  NOT NULL CHECK (period_half IN (1, 2)),
  kpi_score       NUMERIC(5,2),
  okr_score       NUMERIC(5,2),
  behavior_score  NUMERIC(5,2),
  total_score     NUMERIC(5,2),
  grade           VARCHAR(5),
  status          VARCHAR(20) NOT NULL DEFAULT 'draft'
                    CHECK (status IN ('draft', 'submitted', 'approved', 'rejected')),
  submitted_at    TIMESTAMPTZ,
  approved_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (employee_id, period_year, period_half)
);

-- ============================================================
-- final_scores
-- ============================================================
CREATE TABLE IF NOT EXISTS public.final_scores (
  id                UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id       UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  period_year       INT  NOT NULL,
  h1_score          NUMERIC(5,2),
  h2_score          NUMERIC(5,2),
  annual_score      NUMERIC(5,2),
  grade             VARCHAR(5),
  bonus_multiplier  NUMERIC(5,2),
  remarks           TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (employee_id, period_year)
);

-- ============================================================
-- approval_log
-- ============================================================
CREATE TABLE IF NOT EXISTS public.approval_log (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  reference_id    UUID NOT NULL,
  reference_type  VARCHAR(50) NOT NULL,
  employee_id     UUID REFERENCES public.employees(id) ON DELETE SET NULL,
  approver_id     UUID REFERENCES public.employees(id) ON DELETE SET NULL,
  action          VARCHAR(20) NOT NULL
                    CHECK (action IN ('submit', 'approve', 'reject', 'revise')),
  remarks         TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Indexes
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_kpi_targets_employee    ON public.kpi_targets(employee_id);
CREATE INDEX IF NOT EXISTS idx_kpi_targets_period      ON public.kpi_targets(period_year, period_half);
CREATE INDEX IF NOT EXISTS idx_kpi_results_employee    ON public.kpi_results(employee_id);
CREATE INDEX IF NOT EXISTS idx_okr_targets_employee    ON public.okr_targets(employee_id);
CREATE INDEX IF NOT EXISTS idx_okr_results_employee    ON public.okr_results(employee_id);
CREATE INDEX IF NOT EXISTS idx_eval_scores_employee    ON public.evaluation_scores(employee_id);
CREATE INDEX IF NOT EXISTS idx_pe_summary_employee     ON public.pe_summary(employee_id);
CREATE INDEX IF NOT EXISTS idx_final_scores_employee   ON public.final_scores(employee_id);
CREATE INDEX IF NOT EXISTS idx_approval_log_ref        ON public.approval_log(reference_id, reference_type);
CREATE INDEX IF NOT EXISTS idx_approval_log_employee   ON public.approval_log(employee_id);

-- ============================================================
-- Row Level Security (RLS) - Enable
-- ============================================================
ALTER TABLE public.employees         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kpi_targets        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kpi_results        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.okr_targets        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.okr_results        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.behavior_targets   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluation_scores  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pe_summary         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.final_scores       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approval_log       ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- RLS Policies - Allow all operations for authenticated users
-- (Adjust per business rules in production)
-- ============================================================
CREATE POLICY "authenticated_all" ON public.employees
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_all" ON public.kpi_targets
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_all" ON public.kpi_results
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_all" ON public.okr_targets
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_all" ON public.okr_results
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_all" ON public.behavior_targets
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_all" ON public.evaluation_scores
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_all" ON public.pe_summary
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_all" ON public.final_scores
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_all" ON public.approval_log
  FOR ALL USING (auth.role() = 'authenticated');
