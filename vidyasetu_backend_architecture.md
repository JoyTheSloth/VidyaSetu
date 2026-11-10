# Vidyasetu ERP — Backend Architecture & Data Model (Revision 2)

**Supersedes:** section 1 (Architecture), section 2 (MVP scope), section 3 (Database design) of *"VidyaSetu ERP — Final Technical & Commercial Plan"*
**Status:** for review · decisions taken are marked **[decided]**, judgment calls still open are marked **[open]**
**Audience:** product owner (read the prose) and implementation agent (read the schema)

---

## 1. What changed from the previous plan

| # | Change | Why it matters commercially |
|---|---|---|
| 1 | **Next.js → Vite + React SPA** **[decided]** | Nothing behind a login is crawled by search engines, so Next.js's core benefit does not apply. A static build is served directly by Caddy with no Node process, which means less RAM per school, one fewer container that can crash at 8am, and no rewrite of the UI you already own. |
| 2 | **NestJS + Prisma + PostgreSQL + Docker Compose + Caddy retained** **[decided]** | NestJS's guard model maps directly onto "a teacher may only mark attendance for classes assigned to them". Prisma's versioned migrations are the only sane way to upgrade N independent installs. |
| 3 | **Academic year becomes a structural key, not a setting** **[decided]** | Every April the school promotes hundreds of students. If attendance, marks and fees are not keyed to a year, year two breaks in front of a paying customer. See §4. |
| 4 | **Roles become data, not an enum** **[decided]** | Cashier, admissions clerk, principal, warden. An enum on the user row cannot express this and is painful to migrate once schools are live. See §5. |
| 5 | **Fees move to an append-only ledger** **[decided]** | A mutable "paid amount" field cannot survive an audit. The school's own cashier reconciles against a physical register; the software must match it exactly or it gets distrusted. See §6. |
| 6 | **Bulk import and PDF generation promoted to MVP subsystems** **[decided]** | Import decides how long deployment takes (days vs weeks); printing is the daily workflow in Indian school administration. Neither should be discovered in month six. |
| 7 | **`installation_meta` with visible version number** **[decided]** | You cannot support what you cannot identify. |

---

## 2. System topology

One self-contained installation per school. No component depends on a Vidyasetu-hosted service.

```
School-owned Linux VPS  (2 vCPU / 4 GB RAM / 40 GB SSD is adequate to ~1,500 students)
└── Docker Compose
    ├── caddy            HTTPS reverse proxy, automatic certificates, serves the static SPA
    ├── api              NestJS — auth, permissions, business rules, reporting, PDF, imports
    ├── postgres         PostgreSQL 16 — one database per installation
    ├── worker           BullMQ queue — imports, PDF batches, backup jobs, report generation
    └── pgbackrest       nightly encrypted backup to off-server storage
```

The SPA is **not** a container. `vite build` produces static files that Caddy serves from disk. This is deliberate: fewer processes, less memory, and a broken frontend cannot take the API down with it.

**Storage:** uploaded files (notes, photos, receipts) go to a mounted volume `/data/uploads`, never into the database. A single `files` registry table tracks every object so backups and DPDP deletion have one place to look.

**Contractual prerequisite:** the school supplies a Linux VPS with Docker, or Vidyasetu provisions one in the school's name for an additional fee. Many schools will otherwise offer an existing Windows machine in the computer lab, on which this stack will not run.

---

## 3. Data model conventions

- PostgreSQL only. `uuid` primary keys, `created_at` / `updated_at` on every table, soft delete via `deleted_at` only where history must survive.
- Every academic-scoped table carries `academic_year_id`. This is the single most important rule in the document.
- Money is stored as `numeric(12,2)`, never float.
- Enums are PostgreSQL native types where the value set is genuinely closed (attendance status, payment mode) and lookup tables where a school may extend it (leave types, fee components).
- No foreign key may cross an academic year boundary without the year being explicit.

---

## 4. Schema — installation, academic structure, people

### 4.1 Installation and configuration

| Table | Purpose | Key columns and constraints |
|---|---|---|
| `school` | Identity and branding. Exactly one row per installation. | `id`, `legal_name`, `display_name`, `code`, `cbse_affiliation_no`, `address`, `phone`, `email`, `logo_file_id`, `timezone`, `currency` |
| `school_settings` | Configuration as key/value so new settings need no migration. | `key` PK, `value jsonb`, `updated_by`, `updated_at` — holds receipt prefix, attendance cutoff, grading scheme default, academic conventions |
| `installation_meta` | Single row: what is installed and until when it is supported. | `product_version`, `schema_version`, `licence_key`, `licensee_school_name`, `amc_valid_until`, `installed_at`, `last_upgraded_at` — surfaced in the admin footer |

### 4.2 Academic structure

| Table | Purpose | Key columns and constraints |
|---|---|---|
| `academic_years` | A session, e.g. 2026-27. Exactly one row with `is_current = true` (partial unique index). | `id`, `session_label` unique, `starts_on`, `ends_on`, `is_current`, `promoted_from_year_id` |
| `class_levels` | Grade master, Class 1 → Class 12. Static, year-independent. | `id`, `name`, `sort_order` |
| `sections` | A live class-section **within one academic year** — "Class 10-A, 2026-27". | `id`, `academic_year_id` FK, `class_level_id` FK, `name`, `capacity`; **unique** (`academic_year_id`, `class_level_id`, `name`) |
| `subjects` | Subject master. | `id`, `name`, `code` unique, `short_name`, `is_active` |
| `class_subjects` | Which subjects are taught in which grade. | `academic_year_id`, `class_level_id`, `subject_id`, `is_optional`; **unique** on the triple |
| `periods` | The bell schedule, so times are data rather than strings in code. | `id`, `academic_year_id`, `name`, `start_time`, `end_time`, `sort_order`, `is_break` |
| `grading_schemes` | A named grading policy. | `id`, `name`, `applies_to` (CBSE/INTERNAL), `is_default` |
| `grading_bands` | The bands inside a scheme. Replaces the hard-coded `gradeFromPercent` in the current frontend. | `scheme_id`, `grade`, `min_percent`, `max_percent`, `grade_points`, `sort_order` |

### 4.3 People and access

| Table | Purpose | Key columns and constraints |
|---|---|---|
| `users` | Login identity only. One person, one row, across all years. | `id`, `email` unique nullable, `phone` unique nullable, `password_hash`, `display_name`, `is_active`, `must_change_password`, `last_login_at`, `failed_login_count`, `locked_until` |
| `roles` | Data, not an enum. Ships with a seeded set, extensible. | `id`, `name` unique, `description`, `is_system` |
| `permissions` | Fine-grained capability keys: `attendance.mark`, `attendance.view_other`, `marks.enter`, `marks.publish`, `fees.record_payment`, `fees.refund`, `students.import`, `settings.manage`, `audit.view`. | `id`, `key` unique, `description` |
| `role_permissions` | Which role holds which capability. | `role_id`, `permission_id` PK pair |
| `user_roles` | A user may hold several roles — a teacher who is also the exam coordinator. | `user_id`, `role_id`, `assigned_by`, `assigned_at` |
| `students` | Permanent identity. **Deliberately has no class column** — placement lives in enrolment. | `id`, `admission_no` unique, `first_name`, `last_name`, `gender`, `dob`, `blood_group`, `guardian_name`, `guardian_phone`, `guardian_email`, `address`, `photo_file_id`, `status` (ACTIVE / ALUMNI / STRUCK_OFF / TRANSFERRED), `previous_school`, `category`, `aadhaar_last4` |
| `student_enrollments` | One row per student per academic year. **This is what makes promotion possible.** | `id`, `student_id`, `academic_year_id`, `section_id`, `roll_no`, `status` (NEW_ADMISSION / PROMOTED / REPEATING / GRADUATED / LEFT), `promoted_from_enrollment_id`; **unique** (`student_id`, `academic_year_id`), **unique** (`section_id`, `roll_no`) |
| `teachers` | Staff profile, teaching and non-teaching. | `id`, `user_id` FK, `employee_no` unique, `designation`, `department`, `employee_type` (TEACHING / NON_TEACHING), `qualification`, `date_of_joining`, `date_of_leaving`, `basic_salary numeric`, `allowances jsonb`, `photo_file_id`, `is_active` |
| `sessions` | Server-managed login sessions. | `id`, `user_id`, `token_hash`, `expires_at`, `revoked_at`, `ip`, `user_agent` — index on `user_id, expires_at` |

> **Why a student has no class column.** The current prototype stores `class` and `section` on the student. That works for one year and fails for two: you lose the record that this student was in 9-A last year, and promotion becomes an in-place edit that destroys history. `student_enrollments` gives you both — "current class" is the enrolment whose academic year is `is_current`, and every past year remains queryable for reports and transfer certificates.

---

## 5. Schema — timetable, attendance, permissions

### 5.1 Timetable and attendance

| Table | Purpose | Key columns and constraints |
|---|---|---|
| `teacher_assignments` | **The single source of truth for teaching scope.** A teacher may mark attendance, enter marks and upload material only for rows that exist here. | `id`, `teacher_user_id`, `subject_id`, `section_id`, `academic_year_id`, `is_class_teacher`; **unique** (`teacher_user_id`, `subject_id`, `section_id`) |
| `timetable_slots` | Weekly routine. | `id`, `section_id`, `academic_year_id`, `day_of_week`, `period_id`, `subject_id`, `teacher_user_id`, `room`; **unique** (`section_id`, `day_of_week`, `period_id`) and **unique** (`teacher_user_id`, `day_of_week`, `period_id`) |
| `attendance_sessions` | One marking event: this class, this date, this period. | `id`, `section_id`, `date`, `period_id`, `academic_year_id`, `taken_by_user_id`, `taken_at`; **unique** (`section_id`, `date`, `period_id`) |
| `attendance_records` | The per-student verdict inside a session. | `id`, `attendance_session_id`, `student_id`, `status` (PRESENT / ABSENT / LATE / HALF_DAY / LEAVE), `remarks`; **unique** (`attendance_session_id`, `student_id`) |
| `staff_attendance` | Faculty and non-teaching staff attendance. | `id`, `user_id`, `date`, `status`, `check_in`, `check_out`, `regulating_order_id`, `remarks`; **unique** (`user_id`, `date`) |

> The two `timetable_slots` unique constraints do something the current prototype cannot: they make a double-booked teacher **impossible at the database level**, not merely detected in the browser after the fact. Two schools editing the same timetable at once cannot corrupt each other's data.

### 5.2 Permission evaluation

Every protected API call resolves in this order, in a NestJS guard:

1. Does the user hold the permission key through any role? (`user_roles` → `role_permissions`)
2. If the action is scoped to a class — does a `teacher_assignments` row exist for this user, this section, this subject, this academic year?
3. If the subject is a student's own record — does the target student's current `student_enrollments` row resolve to this user?

Rule: **a student may read only their own attendance, marks and fees; a teacher may write only within their assignments; only a role holding `marks.publish` may publish a report card.** No permission check may live in the frontend alone — the SPA hides buttons, the API enforces access.

### 5.3 Seeded roles

| Role | Holds |
|---|---|
| `SUPER_ADMIN` | Installation-level: settings, users, imports, audit view |
| `PRINCIPAL` | Approves and publishes results, views all reports, approves leave |
| `ADMIN` | Day-to-day administration: admissions, staff, notices, timetable |
| `TEACHER` | Mark attendance and enter marks within own assignments, upload notes and assignments |
| `STUDENT` | Read own attendance, results, timetable, notes; submit assignments |
| `CASHIER` | Fee dues, record payments, print receipts, reverse own entry with reason |
| `ADMISSIONS_CLERK` | Create and edit student identity and enrolment; no academic data |
| `WARDEN` / `TRANSPORT` | Reserved for post-MVP modules; seeded so adding hostel or transport needs no role migration |

---

## 6. Schema — academics, money, operations

### 6.1 Examinations and coursework

| Table | Purpose | Key columns and constraints |
|---|---|---|
| `exams` | An examination event. | `id`, `academic_year_id`, `name`, `term`, `exam_type`, `starts_on`, `ends_on`, `status` (DRAFT / ACTIVE / PUBLISHED / CLOSED), `result_published_at`, `published_by` |
| `exam_subjects` | The paper definition — total marks per subject for this exam. | `exam_id`, `subject_id`, `max_marks`, `pass_marks`, `weightage`; **unique** (`exam_id`, `subject_id`) |
| `marks` | One mark per student per subject per exam. | `id`, `exam_id`, `student_id`, `subject_id`, `marks_obtained numeric`, `grade`, `is_published`, `entered_by`, `entered_at`, `updated_by`; **unique** (`exam_id`, `student_id`, `subject_id`) |
| `mark_approvals` | Principal sign-off before publication, per subject per section. | `exam_id`, `subject_id`, `section_id`, `status`, `approved_by`, `approved_at` |
| `assignments` | Homework. | `id`, `section_id`, `subject_id`, `teacher_user_id`, `academic_year_id`, `title`, `description`, `assigned_on`, `due_date`, `max_marks`, `attachment_file_id`, `status` |
| `assignment_submissions` | Student submission and grading. | `id`, `assignment_id`, `student_id`, `submitted_at`, `file_id`, `text_answer`, `marks_obtained`, `feedback`, `graded_by`, `status`; **unique** (`assignment_id`, `student_id`) |
| `study_notes` | Class-specific material. | `id`, `title`, `subject_id`, `class_level_id`, `academic_year_id`, `description`, `file_id`, `uploaded_by`, `download_count`, `is_published` |

### 6.2 Fees — append-only ledger

| Table | Purpose | Key columns and constraints |
|---|---|---|
| `fee_structures` | What is charged, per grade per year. | `id`, `academic_year_id`, `class_level_id`, `component_name`, `amount numeric`, `frequency` (ANNUAL / HALF_YEARLY / TERM / MONTHLY), `due_sequence` |
| `fee_dues` | The amount owed by one student. Generated from `fee_structures` at year setup. | `id`, `student_id`, `academic_year_id`, `fee_structure_id`, `amount`, `due_date`, `status` (PENDING / PARTIAL / PAID / WAIVED / OVERDUE); **unique** (`student_id`, `fee_structure_id`) |
| `fee_payments` | Money received. **Never edited, never deleted.** | `id`, `receipt_no` unique, `student_id`, `paid_on`, `amount numeric`, `payment_mode` (CASH / UPI / CARD / DD / CHEQUE / ONLINE / WAIVER), `transaction_ref`, `bank_name`, `collected_by_user_id`, `is_reversed`, `reversed_at`, `reversal_reason`, `reversed_by` |
| `fee_payment_allocations` | Which due a receipt settled, and how much. Enables part-payment across components. | `payment_id`, `fee_due_id`, `amount numeric`; **unique** (`payment_id`, `fee_due_id`) |

> **Why a ledger rather than a paid-amount field.** A school's cashier keeps a physical register: entries are struck through with a reason, never erased. If the software overwrites a number, the principal cannot reconcile it against the register at year end, and the first mismatch destroys confidence in the whole product. Outstanding balance is therefore always *computed* — sum of dues minus sum of non-reversed allocations — and never stored as an authoritative field. Refunds and corrections are a reversal row, which keeps the audit trail intact.

### 6.3 Payroll

| Table | Purpose | Key columns and constraints |
|---|---|---|
| `salary_structures` | Per-employee earning components. | `teacher_id`, `component_name`, `amount`, `type` (EARNING / DEDUCTION), `academic_year_id` |
| `salary_records` | One month per employee. | `id`, `teacher_id`, `month`, `year`, `basic`, `allowances jsonb`, `deductions jsonb`, `net_payable numeric`, `status` (PENDING / PROCESSING / PAID), `payslip_no` unique, `paid_on`, `payment_mode`, `transaction_ref`, `paid_by`; **unique** (`teacher_id`, `month`, `year`) |

Full statutory computation (PF, ESI, professional tax slabs, Form-16) stays out of scope and is separately priced, consistent with the plan.

### 6.4 Operations

| Table | Purpose | Key columns and constraints |
|---|---|---|
| `leave_applications` | Staff and student leave. | `id`, `applicant_user_id`, `student_id` nullable, `leave_type`, `starts_on`, `ends_on`, `half_day`, `reason`, `applied_on`, `status` (PENDING / APPROVED / REJECTED / CANCELLED), `approver_user_id`, `decided_on`, `decision_remarks` |
| `announcements` | Circulars and notices. | `id`, `title`, `body`, `category`, `published_on`, `publish_until`, `author_user_id`, `is_pinned`, `attachment_file_id` |
| `announcement_audiences` | Who may see it — role, class level, section, or individual. | `announcement_id`, `audience_type`, `ref_id` |
| `announcement_reads` | Real unread counts, replacing the prototype's hard-coded "3 Unread Alerts". | `announcement_id`, `user_id`, `read_at`; **unique** pair |
| `conversations` | One teacher–student thread. | `id`, `subject`, `student_user_id`, `teacher_user_id`, `section_id`, `initiated_by`, `status`, `last_message_at` |
| `messages` | Chat turns. | `id`, `conversation_id`, `sender_user_id`, `body`, `file_id`, `sent_at`, `read_at` |
| `files` | Registry of every stored object. One place to back up, scan and delete. | `id`, `storage_key` unique, `original_name`, `mime_type`, `size_bytes`, `sha256`, `module`, `module_ref_id`, `uploaded_by`, `uploaded_at` |
| `audit_logs` | Append-only record of consequential actions. | `id`, `actor_user_id`, `action`, `entity_type`, `entity_id`, `before jsonb`, `after jsonb`, `ip`, `user_agent`, `occurred_at` |
| `import_jobs` | Bulk Excel import as a product feature. | `id`, `import_type` (STUDENTS / TEACHERS / MARKS / ATTENDANCE / FEES), `source_file_id`, `mode` (DRY_RUN / APPLY), `total_rows`, `valid_rows`, `failed_rows`, `status`, `errors jsonb`, `created_by`, `applied_at` |

> **Audit log must be tamper-evident.** Create a dedicated database role for the application that has `INSERT` and `SELECT` on `audit_logs` but is granted no `UPDATE` or `DELETE`. An audit trail the accused can edit is not evidence, and this is the specific question an Indian school's auditor asks.

---

## 7. The academic-year lifecycle

This is the procedure that distinguishes a real ERP from a database with a date column. It runs once a year, in April, and must be a single reviewed operation rather than ad-hoc edits.

1. **Create** the new `academic_years` row. `is_current` stays on the old year until step 5.
2. **Define structure** — new `sections` for the new year, `class_subjects`, `periods`, grading scheme.
3. **Promote** — for every active student, copy the current enrolment into a new `student_enrollments` row pointing at the receiving section, with `status = PROMOTED` and `promoted_from_enrollment_id` set. Repeaters get `REPEATING` into the same grade; Class 12 exit as `GRADUATED`; new admissions are added with `NEW_ADMISSION`. This is one transaction, with a dry-run report first.
4. **Regenerate money** — instantiate `fee_dues` for the new year from `fee_structures`. Previous-year dues remain untouched and remain reportable as arrears.
5. **Rebuild timetable** — new `timetable_slots` for the new sections, either copied from last year's pattern or built fresh.
6. **Switch** — set `is_current` on the new year. Attendance, marks and reports now default to it, and every prior year remains queryable.

Historical attendance, marks and receipts are never rewritten by this process. That is what makes transfer certificates, character certificates and year-on-year performance reports correct without special-case code.

---

## 8. First-class subsystems

These are not features; they are the reason a deployment succeeds or fails.

**Bulk import.** Every school arrives with its data in spreadsheets of inconsistent shape. `import_jobs` supports upload → validate → dry-run report showing every rejected row with its reason → apply, inside one transaction. Target: 1,500 students with guardians in under ten minutes. This decides whether deployment takes two days or two weeks, and it is the difference between Tier 2 being profitable.

**Document generation.** One server-side HTML-to-PDF service (headless Chromium in the `worker` container) feeding every printable: mark sheet, fee receipt, payslip, ID card, attendance register, transfer certificate, notice. Templates are versioned per school via `school_settings` (logo, address, receipt prefix, signatory). Deterministic output matters more than speed — a receipt must look identical every time, and generation must work with no internet.

**Backup and restore.** Nightly `pg_dump` plus the uploads volume, compressed and **encrypted before leaving the server**, to storage the school owns. A restore test runs automatically against a scratch database, not merely a backup job — a backup nobody has restored is not a recovery plan. Failed backups and low disk space raise an in-app alert, because there is no monitoring service watching these installations.

**Upgrade mechanism.** Versioned container images plus one script that pulls, runs `prisma migrate deploy`, restarts and verifies. `installation_meta.schema_version` is checked at boot so a mismatched image cannot start against an old database. The version number appears in the admin footer and in every support conversation.

**Reporting.** Month-wise attendance, class performance, fee collection and defaulters, staff attendance. Reports are generated server-side so a large school cannot hang a browser tab, and every report exports to CSV and PDF.

---

## 9. Security and data protection

- **Passwords** Argon2id, minimum length, forced change on first login and on admin reset. Rate limiting and lockout on the login endpoint — this installation is publicly reachable on the open internet.
- **Sessions** server-managed, revocable, with `last_login_at` visible to the admin. Staff sharing passwords to mark attendance will happen within the first week; the audit log and visible login history make it detectable rather than invisible.
- **Transport** HTTPS enforced by Caddy, HTTP Strict Transport Security on.
- **At rest** the database port is never published to the network. Backups are encrypted before leaving the server. Consider full-disk encryption on the VPS as a contract recommendation.
- **Least privilege** the application's database role has no `UPDATE`/`DELETE` on `audit_logs`, and no superuser rights.
- **Personal data** collect only what the school's operation requires. `aadhaar_last4` exists deliberately instead of the full number.
- **DPDP Act 2023** the licence and maintenance agreement must name it and allocate responsibility: the school is the data fiduciary, Vidyasetu is the data processor. Specify consent handling, purpose limitation, breach notification timelines, and the erasure procedure — which is why `students.status = STRUCK_OFF`, soft deletes and the `files` registry exist together, so "delete this student properly" is one documented operation.
- **Export and portability** a one-command full data export per school (database dump plus uploads archive). This is both a DPDP obligation and, as the plan correctly notes, one of the strongest selling points you have.

---

## 10. Revised MVP scope and build order

**Release 1.0 — sellable pilot.** Everything in §4, §5, §6.1, plus identity and permissions, school setup, timetable, attendance (student and staff), assignments and study notes, exams and report cards, notices with real read tracking, bulk import, PDF generation, audit log, backup and restore, upgrade script and documentation.

**Deliberately deferred.** Online fee collection and gateway reconciliation (Tier 3). Full statutory payroll. Realtime chat with push notifications — the data model is present, the transport is not. Android app (Capacitor wrapper of the SPA, not native; state this in the quotation or iOS will be requested at the same price). Parent portal, SMS and WhatsApp. Hostel, transport, library, multi-campus.

**Build order.**
1. Repository restructure — `apps/web` (Vite SPA), `apps/api` (NestJS), `packages/shared` (types and validation reused by both), `deploy/` (Compose, Caddy, scripts).
2. Postgres, Prisma schema, migrations, seed.
3. Auth, users, roles, permissions, sessions.
4. Academic structure, students, enrolments, teachers, assignments.
5. Timetable and attendance.
6. Exams, marks, publication and PDF mark sheets.
7. Import subsystem.
8. Fees ledger and receipts.
9. Audit log, backup, restore, upgrade script.
10. Pilot deployment at one school, then hardening.

The existing SPA is not discarded — it becomes `apps/web`, with its mock-data layer replaced by a typed API client. Because `src/types.ts` and the `AppContext` method surface already mirror this schema, that swap is mechanical rather than a rewrite.

---

## 11. Acceptance criteria — additions to section 8

Beyond the ten checks already listed, do not call Release 1.0 production-ready until:

- A second academic year is rolled over for a school with 500 students, and every prior year's attendance, marks and fee history still reports correctly.
- A teacher's login cannot read, write or infer the existence of a record for any section not in their `teacher_assignments`, verified by API tests rather than UI inspection.
- A student's login cannot retrieve another student's marks by guessing an identifier in a request.
- A fee receipt can be reversed with a reason, and the ledger still reconciles to the same total it did before the reversal.
- `audit_logs` cannot be modified or deleted using the application's own database credentials.
- A 1,500-student import completes with a dry-run report and applies in a single transaction.
- The installation is restored from backup onto a clean server by someone who did not create it, using only the supplied documentation.
- The installation is upgraded from 1.0 to 1.1 with the documented script and loses no data.
- Every printable document renders correctly with no internet connection.
- The admin footer displays the running version and the AMC expiry date.

---

## 12. Open items needing your decision

1. **Annual maintenance.** The plan lists it as optional. Bundling twelve months into the licence price and stating plainly that a 1.0 licensee does not receive 2.0 free is the difference between a product business and a one-off project business. **[recommended, not yet accepted]**
2. **Tier 1 website at ₹15,000.** Below the cost of the revision cycles a school website generates. Either raise it or label it explicitly as a customer-acquisition loss-leader with a fixed revision count.
3. **Transport and hostel.** Deferred here because the plan defers them. Confirm with the pilot school before committing — for many Indian private schools these are daily operational needs and a reason they buy an ERP at all. Do not build speculatively; ask.
4. **Pilot school identity.** The architecture, import templates and reports should be validated against one real school's actual workflows before Release 1.0 is quoted as a finished product.
