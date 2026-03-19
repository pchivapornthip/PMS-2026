# ระบบบริหารผลการปฏิบัติงาน (PMS) 2026

ระบบบริหารผลการปฏิบัติงานพัฒนาด้วย **Next.js 14**, **Supabase**, และ **Tailwind CSS** รองรับภาษาไทย

## คุณสมบัติ

- **หน้าล็อกอิน** - ระบบยืนยันตัวตนด้วย Supabase Auth
- **แดชบอร์ด** - ภาพรวมข้อมูลสำคัญ
- **ข้อมูลพนักงาน** - CRUD พร้อม Modal และการค้นหา
- **เป้าหมาย KPI** - กำหนดและจัดการ KPI รายบุคคล
- **ผล KPI** - บันทึกผลการปฏิบัติงานจริง
- **เป้าหมาย OKR** - Objectives & Key Results
- **ผล OKR** - บันทึกผลการดำเนินงาน
- **พฤติกรรมองค์กร** - กำหนดพฤติกรรมสำหรับประเมิน
- **การประเมินพฤติกรรม** - บันทึกคะแนนประเมิน
- **สรุปผล PE** - สรุปคะแนน + อนุมัติ (KPI 50% + OKR 30% + พฤติกรรม 20%)
- **คะแนนสุดท้าย** - คะแนนประจำปีและอัตราโบนัส
- **บันทึกการอนุมัติ** - ประวัติการส่งและอนุมัติ

## ฐานข้อมูล

| ตาราง | คำอธิบาย |
|---|---|
| `employees` | ข้อมูลพนักงาน |
| `kpi_targets` | เป้าหมาย KPI |
| `kpi_results` | ผลการปฏิบัติงาน KPI |
| `okr_targets` | เป้าหมาย OKR |
| `okr_results` | ผลการดำเนินงาน OKR |
| `behavior_targets` | พฤติกรรมองค์กร |
| `evaluation_scores` | คะแนนประเมินพฤติกรรม |
| `pe_summary` | สรุปผลการประเมิน |
| `final_scores` | คะแนนสุดท้ายประจำปี |
| `approval_log` | บันทึกการอนุมัติ |

## การติดตั้ง

### 1. ติดตั้ง Dependencies

```bash
npm install
```

### 2. ตั้งค่า Supabase

1. สร้างโปรเจกต์ใหม่ที่ [Supabase Dashboard](https://supabase.com/dashboard)
2. คัดลอกไฟล์ `.env.local.example` เป็น `.env.local`
3. กรอก URL และ Keys จาก Supabase

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 3. รัน Migration

ใน Supabase Dashboard > SQL Editor รัน:

```
supabase/migrations/001_initial_schema.sql
```

### 4. สร้าง Auth Users

ใน Supabase Dashboard > Authentication > Users สร้าง user ด้วย emails:
- `somchai.jaidee@company.com` (admin)
- `somying.rakthai@company.com` (manager)
- `wichai.meesuk@company.com` (employee)
- `napa.sawangjai@company.com` (employee)
- `prasit.plaingam@company.com` (employee)
- `manas.tangjaidi@company.com` (manager)
- `patchara.sooksom@company.com` (employee)
- `teerasak.thongdee@company.com` (employee)

### 5. รัน Seed Data

ใน Supabase Dashboard > SQL Editor รัน:

```
supabase/seed.sql
```

### 6. เริ่มต้น Development Server

```bash
npm run dev
```

เปิดเบราว์เซอร์ที่ [http://localhost:3000](http://localhost:3000)

## โครงสร้างโปรเจกต์

```
PMS-2026/
├── app/
│   ├── login/                  # หน้าล็อกอิน
│   └── (dashboard)/
│       ├── layout.tsx           # Layout พร้อม Sidebar
│       ├── dashboard/           # แดชบอร์ด
│       ├── employees/           # จัดการพนักงาน
│       ├── kpi-targets/         # เป้าหมาย KPI
│       ├── kpi-results/         # ผล KPI
│       ├── okr-targets/         # เป้าหมาย OKR
│       ├── okr-results/         # ผล OKR
│       ├── behavior/            # พฤติกรรมองค์กร
│       ├── evaluation/          # การประเมินพฤติกรรม
│       ├── pe-summary/          # สรุปผล PE
│       ├── final-scores/        # คะแนนสุดท้าย
│       └── approval-log/        # บันทึกการอนุมัติ
├── components/
│   ├── Sidebar.tsx
│   └── Header.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   └── server.ts
│   └── types.ts
└── supabase/
    ├── migrations/
    │   └── 001_initial_schema.sql
    └── seed.sql
```

## พนักงานตัวอย่าง

| รหัส | ชื่อ | ฝ่าย | ตำแหน่ง | บทบาท |
|---|---|---|---|---|
| EMP001 | สมชาย ใจดี | ฝ่ายทรัพยากรบุคคล | ผู้จัดการฝ่ายบุคคล | admin |
| EMP002 | สมหญิง รักไทย | ฝ่ายขาย | ผู้จัดการฝ่ายขาย | manager |
| EMP003 | วิชัย มีสุข | ฝ่าย IT | นักพัฒนาซอฟต์แวร์ | employee |
| EMP004 | นภา สว่างใจ | ฝ่ายการตลาด | นักการตลาด | employee |
| EMP005 | ประสิทธิ์ พลายงาม | ฝ่ายบัญชีและการเงิน | นักบัญชี | employee |
| EMP006 | มนัส ตั้งใจดี | ฝ่ายปฏิบัติการ | หัวหน้างานปฏิบัติการ | manager |
| EMP007 | พัชรา สุขสม | ฝ่ายขาย | พนักงานขาย | employee |
| EMP008 | ธีรศักดิ์ ทองดี | ฝ่าย IT | วิศวกรระบบ | employee |
