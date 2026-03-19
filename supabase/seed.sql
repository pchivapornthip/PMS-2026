-- ============================================================
-- PMS 2026 - Seed Data
-- ============================================================
-- NOTE: Before running this seed, create Supabase Auth users
-- via Supabase Dashboard > Authentication > Users with the
-- emails below, then this seed will populate the employees table.
-- ============================================================

-- ============================================================
-- Employees (EMP001 - EMP008)
-- ============================================================
INSERT INTO public.employees (emp_code, first_name, last_name, email, department, position, role, is_active)
VALUES
  ('EMP001', 'สมชาย',   'ใจดี',       'somchai.jaidee@company.com',     'ฝ่ายทรัพยากรบุคคล',          'ผู้จัดการฝ่ายบุคคล',         'admin',    true),
  ('EMP002', 'สมหญิง',  'รักไทย',     'somying.rakthai@company.com',    'ฝ่ายขาย',                    'ผู้จัดการฝ่ายขาย',           'manager',  true),
  ('EMP003', 'วิชัย',   'มีสุข',      'wichai.meesuk@company.com',      'ฝ่ายเทคโนโลยีสารสนเทศ',     'นักพัฒนาซอฟต์แวร์',         'employee', true),
  ('EMP004', 'นภา',     'สว่างใจ',    'napa.sawangjai@company.com',     'ฝ่ายการตลาด',                'นักการตลาด',                 'employee', true),
  ('EMP005', 'ประสิทธิ์','พลายงาม',   'prasit.plaingam@company.com',    'ฝ่ายบัญชีและการเงิน',        'นักบัญชี',                   'employee', true),
  ('EMP006', 'มนัส',    'ตั้งใจดี',   'manas.tangjaidi@company.com',    'ฝ่ายปฏิบัติการ',             'หัวหน้างานปฏิบัติการ',       'manager',  true),
  ('EMP007', 'พัชรา',   'สุขสม',      'patchara.sooksom@company.com',   'ฝ่ายขาย',                    'พนักงานขาย',                 'employee', true),
  ('EMP008', 'ธีรศักดิ์','ทองดี',     'teerasak.thongdee@company.com',  'ฝ่ายเทคโนโลยีสารสนเทศ',     'วิศวกรระบบ',                 'employee', true)
ON CONFLICT (emp_code) DO NOTHING;

-- ============================================================
-- Behavior Targets for 2026
-- ============================================================
INSERT INTO public.behavior_targets (behavior_name, description, weight, period_year, is_active)
VALUES
  ('ความรับผิดชอบ',        'ปฏิบัติงานด้วยความรับผิดชอบ ตรงต่อเวลา และส่งมอบงานตามกำหนด',             25.00, 2026, true),
  ('การทำงานเป็นทีม',       'ให้ความร่วมมือ ช่วยเหลือเพื่อนร่วมงาน และมีน้ำใจ',                         20.00, 2026, true),
  ('ความคิดสร้างสรรค์',     'เสนอแนวคิดใหม่ ๆ และแก้ปัญหาด้วยความคิดสร้างสรรค์',                        15.00, 2026, true),
  ('การสื่อสาร',            'สื่อสารได้ชัดเจน มีประสิทธิภาพ ทั้งการพูดและการเขียน',                      20.00, 2026, true),
  ('การพัฒนาตนเอง',         'มีความกระตือรือร้นในการเรียนรู้และพัฒนาทักษะของตนเอง',                      20.00, 2026, true)
ON CONFLICT DO NOTHING;

-- ============================================================
-- KPI Targets for 2026 H1 (สมหญิง - ฝ่ายขาย)
-- ============================================================
INSERT INTO public.kpi_targets (employee_id, period_year, period_half, kpi_name, weight, target_value, unit, description)
SELECT
  e.id, 2026, 1,
  'ยอดขายรวม', 40.00, 5000000.00, 'บาท', 'ยอดขายสินค้าทั้งหมดในครึ่งปีแรก'
FROM public.employees e WHERE e.emp_code = 'EMP002'
ON CONFLICT DO NOTHING;

INSERT INTO public.kpi_targets (employee_id, period_year, period_half, kpi_name, weight, target_value, unit, description)
SELECT
  e.id, 2026, 1,
  'จำนวนลูกค้าใหม่', 30.00, 50.00, 'ราย', 'จำนวนลูกค้าใหม่ที่หาได้ในครึ่งปีแรก'
FROM public.employees e WHERE e.emp_code = 'EMP002'
ON CONFLICT DO NOTHING;

INSERT INTO public.kpi_targets (employee_id, period_year, period_half, kpi_name, weight, target_value, unit, description)
SELECT
  e.id, 2026, 1,
  'อัตราการรักษาลูกค้า', 30.00, 90.00, '%', 'เปอร์เซ็นต์ลูกค้าเก่าที่ยังคงอยู่'
FROM public.employees e WHERE e.emp_code = 'EMP002'
ON CONFLICT DO NOTHING;

-- KPI Targets for EMP007 (พัชรา - พนักงานขาย)
INSERT INTO public.kpi_targets (employee_id, period_year, period_half, kpi_name, weight, target_value, unit, description)
SELECT
  e.id, 2026, 1,
  'ยอดขายส่วนบุคคล', 50.00, 1000000.00, 'บาท', 'ยอดขายส่วนตัวในครึ่งปีแรก'
FROM public.employees e WHERE e.emp_code = 'EMP007'
ON CONFLICT DO NOTHING;

INSERT INTO public.kpi_targets (employee_id, period_year, period_half, kpi_name, weight, target_value, unit, description)
SELECT
  e.id, 2026, 1,
  'จำนวนลูกค้าที่เยี่ยมชม', 30.00, 100.00, 'ราย', 'จำนวนลูกค้าที่เข้าพบในครึ่งปีแรก'
FROM public.employees e WHERE e.emp_code = 'EMP007'
ON CONFLICT DO NOTHING;

INSERT INTO public.kpi_targets (employee_id, period_year, period_half, kpi_name, weight, target_value, unit, description)
SELECT
  e.id, 2026, 1,
  'ความพึงพอใจลูกค้า', 20.00, 4.5, 'คะแนน (1-5)', 'คะแนนความพึงพอใจเฉลี่ย'
FROM public.employees e WHERE e.emp_code = 'EMP007'
ON CONFLICT DO NOTHING;

-- KPI Targets for EMP003 (วิชัย - IT)
INSERT INTO public.kpi_targets (employee_id, period_year, period_half, kpi_name, weight, target_value, unit, description)
SELECT
  e.id, 2026, 1,
  'โครงการที่ส่งมอบตรงเวลา', 40.00, 95.00, '%', 'เปอร์เซ็นต์โครงการที่ส่งมอบตามกำหนด'
FROM public.employees e WHERE e.emp_code = 'EMP003'
ON CONFLICT DO NOTHING;

INSERT INTO public.kpi_targets (employee_id, period_year, period_half, kpi_name, weight, target_value, unit, description)
SELECT
  e.id, 2026, 1,
  'คุณภาพโค้ด (Bug Rate)', 35.00, 5.00, 'bugs/1000 lines', 'อัตราบั๊กต่อโค้ด 1,000 บรรทัด'
FROM public.employees e WHERE e.emp_code = 'EMP003'
ON CONFLICT DO NOTHING;

INSERT INTO public.kpi_targets (employee_id, period_year, period_half, kpi_name, weight, target_value, unit, description)
SELECT
  e.id, 2026, 1,
  'System Uptime', 25.00, 99.9, '%', 'ความพร้อมใช้งานของระบบ'
FROM public.employees e WHERE e.emp_code = 'EMP003'
ON CONFLICT DO NOTHING;

-- ============================================================
-- OKR Targets for 2026 Q1
-- ============================================================
INSERT INTO public.okr_targets (employee_id, period_year, period_quarter, objective, key_result, weight, target_value, unit)
SELECT
  e.id, 2026, 1,
  'เพิ่มรายได้จากการขายในตลาดใหม่',
  'ขยายฐานลูกค้าในภาคเหนือให้ได้ 20 รายใหม่',
  50.00, 20.00, 'ราย'
FROM public.employees e WHERE e.emp_code = 'EMP002'
ON CONFLICT DO NOTHING;

INSERT INTO public.okr_targets (employee_id, period_year, period_quarter, objective, key_result, weight, target_value, unit)
SELECT
  e.id, 2026, 1,
  'เพิ่มรายได้จากการขายในตลาดใหม่',
  'บรรลุยอดขายในตลาดใหม่ 2,000,000 บาท',
  50.00, 2000000.00, 'บาท'
FROM public.employees e WHERE e.emp_code = 'EMP002'
ON CONFLICT DO NOTHING;

INSERT INTO public.okr_targets (employee_id, period_year, period_quarter, objective, key_result, weight, target_value, unit)
SELECT
  e.id, 2026, 1,
  'พัฒนาระบบ PMS ให้เสร็จสมบูรณ์',
  'ส่งมอบโมดูลหลักทั้ง 5 โมดูลภายใน Q1',
  60.00, 5.00, 'โมดูล'
FROM public.employees e WHERE e.emp_code = 'EMP003'
ON CONFLICT DO NOTHING;

INSERT INTO public.okr_targets (employee_id, period_year, period_quarter, objective, key_result, weight, target_value, unit)
SELECT
  e.id, 2026, 1,
  'พัฒนาระบบ PMS ให้เสร็จสมบูรณ์',
  'ผ่านการทดสอบระบบด้วยคะแนนไม่ต่ำกว่า 90%',
  40.00, 90.00, '%'
FROM public.employees e WHERE e.emp_code = 'EMP003'
ON CONFLICT DO NOTHING;

-- ============================================================
-- PE Summary samples for 2025
-- ============================================================
INSERT INTO public.pe_summary (employee_id, period_year, period_half, kpi_score, okr_score, behavior_score, total_score, grade, status, approved_at)
SELECT
  e.id, 2025, 1, 88.50, 85.00, 92.00,
  ROUND((88.50 * 0.5 + 85.00 * 0.3 + 92.00 * 0.2)::numeric, 2),
  'B+', 'approved', NOW() - INTERVAL '3 months'
FROM public.employees e WHERE e.emp_code = 'EMP002'
ON CONFLICT DO NOTHING;

INSERT INTO public.pe_summary (employee_id, period_year, period_half, kpi_score, okr_score, behavior_score, total_score, grade, status)
SELECT
  e.id, 2026, 1, NULL, NULL, NULL, NULL, NULL, 'draft'
FROM public.employees e WHERE e.emp_code = 'EMP003'
ON CONFLICT DO NOTHING;

-- ============================================================
-- Final Scores for 2025
-- ============================================================
INSERT INTO public.final_scores (employee_id, period_year, h1_score, h2_score, annual_score, grade, bonus_multiplier)
SELECT
  e.id, 2025, 88.00, 90.50, 89.25, 'B+', 1.5
FROM public.employees e WHERE e.emp_code = 'EMP002'
ON CONFLICT DO NOTHING;

INSERT INTO public.final_scores (employee_id, period_year, h1_score, h2_score, annual_score, grade, bonus_multiplier)
SELECT
  e.id, 2025, 92.00, 94.00, 93.00, 'A', 2.0
FROM public.employees e WHERE e.emp_code = 'EMP003'
ON CONFLICT DO NOTHING;

-- ============================================================
-- Approval Log samples
-- ============================================================
INSERT INTO public.approval_log (reference_id, reference_type, employee_id, approver_id, action, remarks)
SELECT
  ps.id, 'pe_summary', ps.employee_id, e_admin.id, 'submit', 'ส่งผลการประเมิน H1/2025 เพื่อขออนุมัติ'
FROM public.pe_summary ps
JOIN public.employees e_admin ON e_admin.emp_code = 'EMP001'
WHERE ps.period_year = 2025 AND ps.period_half = 1
ON CONFLICT DO NOTHING;

INSERT INTO public.approval_log (reference_id, reference_type, employee_id, approver_id, action, remarks)
SELECT
  ps.id, 'pe_summary', ps.employee_id, e_admin.id, 'approve', 'อนุมัติผลการประเมิน H1/2025'
FROM public.pe_summary ps
JOIN public.employees e_admin ON e_admin.emp_code = 'EMP001'
WHERE ps.period_year = 2025 AND ps.period_half = 1 AND ps.status = 'approved'
ON CONFLICT DO NOTHING;
