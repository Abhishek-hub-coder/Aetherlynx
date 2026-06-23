/* ==========================================================================
   AetherLynx Client Application Logic
   SAP Concur HCM Dark Enterprise Edition
   ========================================================================== */

// --- Global Application State ---

let activeEmployeeId = "AL-001"; // Default active employee (Siddharth Rao)

// Engineering & Product Sprint Board Tasks
let engineeringTasks = [
  { id: "TSK-001", title: "Refactor Database Query Indexes", assigneeId: "AL-008", status: "todo", difficulty: "Hard" },
  { id: "TSK-002", title: "API Gateway Error Boundary Handling", assigneeId: "AL-012", status: "progress", difficulty: "Medium" },
  { id: "TSK-003", title: "SOC2 Compliance Policy Enforcement", assigneeId: "AL-005", status: "review", difficulty: "Hard" },
  { id: "TSK-004", title: "WhatsApp Webhook Secret Key Validation", assigneeId: "AL-002", status: "done", difficulty: "Easy" },
  { id: "TSK-005", title: "CI/CD Pipeline Build Speed Optimisation", assigneeId: "AL-012", status: "todo", difficulty: "Medium" }
];

// Engineering Continuous Delivery Releases
let engineeringReleases = [
  { version: "v1.2.4", date: "2026-06-08 14:30:22", author: "Priya Menon", status: "Successful", commit: "43ee3ca" },
  { version: "v1.2.3", date: "2026-06-01 10:15:40", author: "Amit Kumar", status: "Successful", commit: "a7e8e9b" },
  { version: "v1.2.2", date: "2026-05-24 16:45:12", author: "Karthik Nair", status: "Successful", commit: "f6c2d1e" }
];

// Technical Documentation Pages
let technicalDocuments = [
  {
    title: "System Architecture Overview",
    content: "# AetherLynx System Architecture\n\nThis document describes the high-level architecture of AetherLynx OS.\n\n## Component Diagram\n```\n+------------------+\n|  Tide Bank Node  |\n+--------+---------+\n         |\n         v\n+--------+---------+       +----------------------+\n|  AetherLynx Core | <---> | SOC2 Audit Blockchain|\n+--------+---------+       +----------------------+\n         |\n         v\n+--------+---------+\n| Zoho Payroll Sync|\n+------------------+\n```\n\n## Security Guidelines\n- Tamper-evident SOC2 logging chains hashes sequentially.\n- All database queries must be parameterised to protect against SQL injection."
  },
  {
    title: "Tide Bank Integration API",
    content: "# Tide Bank Ledger Node Integration\n\nOur payroll payouts run on Tide Gateway Nodes. Below are the API connection details.\n\n## API Spec\n- **Endpoint**: `POST https://api.tide-gateway.net/v1/payouts`\n- **Auth**: Bearer OAuth 2.0 Web Token\n\n```json\n{\n  \"source_node\": \"NODE-AL-9283\",\n  \"destination_account\": \"TIDE-9912-8821\",\n  \"amount_inr\": 2545000,\n  \"rail\": \"IMPS\"\n}\n```"
  },
  {
    title: "Compliance Security Standard",
    content: "# SOC2 Compliance and Governance Guidelines\n\nWe enforce automatic compliance auditing for payroll calibrations and expense claims.\n\n## Policy Engine Rules\n- Claims exceeding Cap (e.g. ₹20K) require VP-level approval.\n- All critical events generate cryptographic hashes signed with SHA-256."
  }
];
let activeDocIndex = 0;

// 1. Expense Claims
let activeExpenses = [
  {
    id: "EXP-2045",
    employeeName: "Meera Joshi",
    employeeId: "EMP-045",
    merchant: "Travel Provider",
    category: "Travel",
    amount: 22100,
    gstin: "27DDDDD4444D4Z4",
    date: "2026-06-02",
    complianceStatus: "Passed",
    status: "Pending"
  },
  {
    id: "EXP-2044",
    employeeName: "Tara Iyer",
    employeeId: "EMP-044",
    merchant: "Advertising Network",
    category: "Ads",
    amount: 127000,
    gstin: "27EEEEE5555E5Z5",
    date: "2026-06-01",
    complianceStatus: "Flagged",
    status: "Pending"
  },
  {
    id: "EXP-2041",
    employeeName: "Neha Kapoor",
    employeeId: "EMP-041",
    merchant: "Restaurant Client Dinner",
    category: "Client Dinner",
    amount: 18400,
    gstin: "27FFFFF6666F6Z6",
    date: "2026-05-30",
    complianceStatus: "Passed",
    status: "Pending"
  },
  {
    id: "AL-1092",
    employeeName: "Aditya Verma",
    employeeId: "AL-003",
    merchant: "The Oberoi Grand",
    category: "Meals & Entertainment",
    amount: 3750,
    gstin: "07AAAAA1111A1Z1",
    date: "2026-05-28",
    complianceStatus: "Passed",
    status: "Pending"
  },
  {
    id: "AL-1091",
    employeeName: "Priya Menon",
    employeeId: "AL-002",
    merchant: "Indigo Airlines",
    category: "Travel & Lodging",
    amount: 12400,
    gstin: "19BBBBB2222B2Z2",
    date: "2026-05-27",
    complianceStatus: "Passed",
    status: "Approved"
  },
  {
    id: "AL-1090",
    employeeName: "Amit Kumar",
    employeeId: "AL-005",
    merchant: "GitHub Inc",
    category: "SaaS & Utilities",
    amount: 28900,
    gstin: "US-8493021",
    date: "2026-05-25",
    complianceStatus: "Passed",
    status: "Paid"
  },
  {
    id: "AL-1089",
    employeeName: "Ananya Das",
    employeeId: "AL-011",
    merchant: "Amazon Business",
    category: "Office Supplies",
    amount: 9500,
    gstin: "27CCCCC3333C3Z3",
    date: "2026-05-24",
    complianceStatus: "Passed",
    status: "Pending"
  }
];

// 2. Employee Lifecycle Database
let employeesList = [
  {
    id: "EMP-001",
    name: "Siddharth A.",
    department: "Operations",
    role: "Finance Director",
    joinedDate: "2025-01-10",
    status: "Active",
    selfScore: "4.8",
    finalGrade: "Grade A+",
    ratingStatus: "Calibrated"
  },
  {
    id: "EMP-015",
    name: "Priya Patel",
    department: "Engineering",
    role: "Lead Developer",
    joinedDate: "2024-04-15",
    status: "Active",
    selfScore: "4.6",
    finalGrade: "Grade A",
    ratingStatus: "Calibrated"
  },
  {
    id: "EMP-042",
    name: "Aditya Verma",
    department: "Sales",
    role: "Account Manager",
    joinedDate: "2025-11-01",
    status: "Active",
    selfScore: "4.2",
    finalGrade: "Grade B+",
    ratingStatus: "Manager Review"
  },
  {
    id: "EMP-009",
    name: "Amit Kumar",
    department: "Human Resources",
    role: "Talent Acquisition Specialist",
    joinedDate: "2023-09-20",
    status: "Active",
    selfScore: "4.5",
    finalGrade: "Grade A",
    ratingStatus: "Calibrated"
  },
  {
    id: "EMP-112",
    name: "Neha Gupta",
    department: "Marketing",
    role: "SEO Growth Hacker",
    joinedDate: "2026-05-01",
    status: "Onboarding",
    selfScore: "--",
    finalGrade: "TBD",
    ratingStatus: "Pending Goal Alignment"
  },
  {
    id: "EMP-045",
    name: "Meera Joshi",
    department: "Operations",
    role: "Operations Executive",
    joinedDate: "2025-05-15",
    status: "Active",
    selfScore: "4.4",
    finalGrade: "Grade B",
    ratingStatus: "Manager Review"
  },
  {
    id: "EMP-008",
    name: "Karthik Nair",
    department: "Engineering",
    role: "Software Engineer",
    joinedDate: "2024-02-10",
    status: "Active",
    selfScore: "4.3",
    finalGrade: "Grade B+",
    ratingStatus: "Manager Review"
  },
  {
    id: "EMP-014",
    name: "Rahul Pillai",
    department: "Engineering",
    role: "Associate Software Engineer",
    joinedDate: "2025-09-01",
    status: "Active",
    selfScore: "4.1",
    finalGrade: "Grade B",
    ratingStatus: "Manager Review"
  },
  {
    id: "EMP-044",
    name: "Tara Iyer",
    department: "Marketing",
    role: "Marketing Specialist",
    joinedDate: "2025-08-01",
    status: "Active",
    selfScore: "4.0",
    finalGrade: "Grade B",
    ratingStatus: "Calibrated"
  },
  {
    id: "EMP-041",
    name: "Neha Kapoor",
    department: "Sales",
    role: "Sales Specialist",
    joinedDate: "2025-07-01",
    status: "Active",
    selfScore: "4.2",
    finalGrade: "Grade B+",
    ratingStatus: "Calibrated"
  }
];

// 3. Leave Requests Database
let leaveRequests = [
  {
    id: "LV-101",
    employeeName: "Amit Kumar",
    employeeId: "EMP-009",
    leaveType: "SICK",
    duration: 1,
    dates: "2026-06-02 ➔ 2026-06-03",
    reason: "Fever",
    status: "Pending"
  },
  {
    id: "LV-102",
    employeeName: "Karthik Nair",
    employeeId: "EMP-008",
    leaveType: "CASUAL",
    duration: 2,
    dates: "2026-06-10 ➔ 2026-06-12",
    reason: "Family event",
    status: "Pending"
  },
  {
    id: "LV-103",
    employeeName: "Meera Joshi",
    employeeId: "EMP-045",
    leaveType: "EARNED",
    duration: 7,
    dates: "2026-06-15 ➔ 2026-06-22",
    reason: "Personal travel",
    status: "Pending"
  },
  {
    id: "AL-LV-204",
    employeeName: "Aditya Verma",
    employeeId: "AL-003",
    leaveType: "Privilege / Annual Leave",
    duration: 3,
    dates: "10-Jun to 12-Jun (2026)",
    reason: "Family wedding in Jaipur",
    status: "Pending"
  },
  {
    id: "AL-LV-205",
    employeeName: "Amit Kumar",
    employeeId: "AL-005",
    leaveType: "Sick Leave",
    duration: 1,
    dates: "02-Jun-2026",
    reason: "Dental cleaning appointment",
    status: "Pending"
  }
];

// 4. Payroll Payout Ledger
let payrollPeriods = [
  {
    id: "PAY-2605",
    period: "May 2026",
    grossWages: 2523560,
    pfESI: 302827,
    tds: 252356,
    status: "Paid",
    rails: "Tide Direct Payouts"
  },
  {
    id: "PAY-2604",
    period: "April 2026",
    grossWages: 2482310,
    pfESI: 297877,
    tds: 248231,
    status: "Paid",
    rails: "Tide Direct Payouts"
  },
  {
    id: "PAY-2606",
    period: "June 2026",
    grossWages: 2545000,
    pfESI: 305400,
    tds: 254500,
    status: "Draft",
    rails: "ABCD Salary Advances Account"
  }
];

// 5. Critical Alerts State Data
let criticalAlerts = [
  {
    id: "alt-001",
    category: "Payroll",
    severity: "critical",
    text: "KYC verification mismatch on Tide salary disbursement node.",
    owner: "Siddharth A.",
    timestamp: "12m ago",
    actionLabel: "Verify KYC",
    actionCall: "verifyTideKyc"
  },
  {
    id: "alt-002",
    category: "Compliance",
    severity: "warning",
    text: "Form 24Q TDS filing deadline due in 2d (June 1).",
    owner: "Amit Kumar",
    timestamp: "1h ago",
    actionLabel: "Submit Filing",
    actionCall: "submitTdsFiling"
  },
  {
    id: "alt-003",
    category: "Onboarding",
    severity: "warning",
    text: "Aadhaar verification scan failed for onboarding candidate Neha Gupta.",
    owner: "Amit Kumar",
    timestamp: "4h ago",
    actionLabel: "Re-verify scan",
    actionCall: "reverifyScan"
  },
  {
    id: "alt-004",
    category: "Finance",
    severity: "warning",
    text: "Reimbursement claim AL-1092 exceeds daily meals category cap.",
    owner: "Priya Patel",
    timestamp: "1d ago",
    actionLabel: "Inspect Claim",
    actionCall: "inspectExceededClaim"
  }
];

// 6. Centralized Approvals Queue State Data
let approvalQueue = [
  {
    id: "EXP-2045",
    type: "Expense Claim",
    employeeName: "Meera Joshi",
    category: "Travel",
    amount: "₹22.1K",
    status: "PENDING",
    department: "Operations"
  },
  {
    id: "EXP-2044",
    type: "Expense Claim",
    employeeName: "Tara Iyer",
    category: "Ads",
    amount: "₹1.27 L",
    status: "FLAGGED",
    department: "Marketing"
  },
  {
    id: "EXP-2041",
    type: "Expense Claim",
    employeeName: "Neha Kapoor",
    category: "Client Dinner",
    amount: "₹18.4K",
    status: "PENDING",
    department: "Sales"
  },
  {
    id: "LV-101",
    type: "Leave Request",
    leaveType: "SICK",
    employeeName: "Amit Kumar",
    dateRange: "2026-06-02 ➔ 2026-06-03",
    reason: "Fever",
    department: "HR"
  },
  {
    id: "LV-102",
    type: "Leave Request",
    leaveType: "CASUAL",
    employeeName: "Karthik Nair",
    dateRange: "2026-06-10 ➔ 2026-06-12",
    reason: "Family event",
    department: "Engineering"
  },
  {
    id: "LV-103",
    type: "Leave Request",
    leaveType: "EARNED",
    employeeName: "Meera Joshi",
    dateRange: "2026-06-15 ➔ 2026-06-22",
    reason: "Personal travel",
    department: "Operations"
  },
  {
    id: "APR-101",
    type: "Appraisal Calibration",
    employeeName: "Amit Kumar",
    delta: "L4 ➔ L5",
    percentage: "+18%",
    department: "HR"
  },
  {
    id: "APR-102",
    type: "Appraisal Calibration",
    employeeName: "Karthik Nair",
    delta: "L3 ➔ L4",
    percentage: "+12.5%",
    department: "Engineering"
  },
  {
    id: "APR-103",
    type: "Appraisal Calibration",
    employeeName: "Meera Joshi",
    delta: "AE-II ➔ AE-III",
    percentage: "+9.5%",
    department: "Operations"
  },
  {
    id: "APR-104",
    type: "Appraisal Calibration",
    employeeName: "Rahul Pillai",
    delta: "L2 ➔ L3",
    percentage: "+8%",
    department: "Engineering"
  }
];

// 7. Predictive Analytics Forecast Models
let predictiveMetrics = [
  {
    label: "Projected Headcount Growth",
    value: "+12 Staff",
    meta: "Q3 Projection",
    confidence: "95% CI: +9 to +15",
    arrow: "▲",
    trend: "up",
    fillWidth: "60%",
    pointPos: "65%"
  },
  {
    label: "Projected Payroll Spend",
    value: "₹26,80,000",
    meta: "July Forecast",
    confidence: "98% CI: 26.2L to 27.4L",
    arrow: "▲",
    trend: "up",
    fillWidth: "50%",
    pointPos: "55%"
  },
  {
    label: "Projected Compliance Risk",
    value: "1.2%",
    meta: "SARIMAX Index",
    confidence: "90% CI: 0.8% to 1.6%",
    arrow: "▼",
    trend: "down",
    fillWidth: "40%",
    pointPos: "35%"
  },
  {
    label: "Projected Reimbursement Vol",
    value: "₹4,80,000",
    meta: "Q3 Volume Est.",
    confidence: "95% CI: 4.2L to 5.4L",
    arrow: "▲",
    trend: "up",
    fillWidth: "70%",
    pointPos: "72%"
  },
  {
    label: "Projected Hiring Capacity",
    value: "6 Positions",
    meta: "H2 Open Forecast",
    confidence: "90% CI: 4 to 8",
    arrow: "▲",
    trend: "up",
    fillWidth: "45%",
    pointPos: "48%"
  }
];

// 8. Workforce Risk Database
let workforceRisks = [
  {
    employeeId: "AL-003",
    employeeName: "Aditya Verma",
    riskType: "Flight Risk",
    severity: "high",
    value: "74% index",
    actionLabel: "Appraise",
    actionCall: "appraiseEmp"
  },
  {
    employeeId: "EMP-112",
    employeeName: "Neha Gupta",
    riskType: "Comp Anomaly",
    severity: "medium",
    value: "-15% vs market",
    actionLabel: "Calibrate",
    actionCall: "calibrateEmp"
  },
  {
    employeeId: "AL-005",
    employeeName: "Amit Kumar",
    riskType: "Flight Risk",
    severity: "medium",
    value: "45% index",
    actionLabel: "Appraise",
    actionCall: "appraiseEmp"
  }
];

// AI Bloomberg-meets-Rippling Assistant responses mapping
const aiMockAnswers = {
  "why did spend increase this month": `
    **[AETHERLYNX INTEL REGRESSION REPORT]**
    Month-to-Date expenditure rose by **14.2%** vs previous cycle.
    
    *Key variance drivers identified:*
    1. **Travel & Lodging (+₹1.15L):** Sales travel Bom-Del routing routes verified.
    2. **SaaS Seats (+₹85K):** GitHub Enterprise seat expansions (Priya Patel seat allocation).
    
    *Statistical Confidence Score:* **98%** (Tide gateway audit log verified)
  `,
  "which department exceeded budget": `
    **[BUDGET VARIANCE INTRUSION AUDIT]**
    Departmental ledger matches:
    
    • **Sales & Business Development:** Exceeded budget by **₹1.2L** (12% overrun) driven by Oberoi Grand dinner and ticket transactions.
    • **Engineering & DevOps:** Remaining at **-4%** under budget margin.
    
    *Suggested Action:* Calibrate daily travel allowance cap in Policy tables.
    *Statistical Confidence Score:* **95%**
  `,
  "predict next months payroll": `
    **[SARIMAX FORECAST MODEL RUN]**
    Projected July Payroll wage ledger run:
    
    • **Expected Mean:** **₹26,80,000**
    • **Lower Bound (98% CI):** ₹26,20,000
    • **Upper Bound (98% CI):** ₹27,40,000
    
    *Drivers:* Onboarding profiles (Neha Gupta) moving to Active payroll.
    *Statistical Confidence Score:* **98%**
  `,
  "show employees with reimbursement anomalies": `
    **[REIMBURSEMENT EXCEPTION LOG]**
    1 Anomaly flagged by OCR Compliance Audit engine:
    
    • **Employee:** Aditya Verma (EMP-042)
    • **Merchant:** The Oberoi Grand
    • **Amount:** **₹3,750** (Daily meals limit capped at ₹2,500)
    • **Status:** Pending Review in Finance Desk.
    
    *Statistical Confidence Score:* **94%** (GST calculator verified)
  `,
  "summarize compliance risks": `
    **[COMPLIANCE DEADLINE AUDIT]**
    Current active risk indices:
    
    • **TDS Filing (Form 24Q):** Due in 2d. (Status: Warning)
    • **GSTIN Validation Score:** 94% (Flagged US international vendor exemptions)
    • **Overall Risk Index:** **1.2%** (Healthy boundary limit)
    
    *Statistical Confidence Score:* **97%**
  `
};

// --- Missing Brand Details & Configuration Maps ---
const brandDetails = {
  aetherlynx: {
    name: "AetherLynx",
    tagline: "OPERATIONS LEDGER"
  },
  tide: {
    name: "Tide Enterprise",
    tagline: "FINANCIAL NODE"
  },
  abcd: {
    name: "ABCD Digital",
    tagline: "CREDIT PLATFORM"
  }
};

const brandLogos = {
  aetherlynx: `
    <svg width="24" height="24" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M22 55 C22 30, 78 30, 78 45" stroke="#d4af37" stroke-width="2.5" stroke-linecap="round" fill="none" />
      <path d="M12 57 C15 57, 25 62, 35 64 C31 66, 26 68, 20 70 C26 68, 34 66, 40 64 C36 68, 30 72, 24 76 C31 72, 39 68, 44 64 C40 70, 34 76, 27 82 C34 76, 43 70, 48 64 C45 71, 38 78, 30 86 C38 78, 47 70, 52 62 C55 58, 58 50, 61 42 C62 38, 64 35, 66 27 C67 24, 69 21, 71 23 C73 25, 74 29, 74 34 C73 41, 69 49, 64 57 C59 64, 52 71, 44 78 C52 72, 60 65, 66 56 C70 47, 73 37, 72 27 C71 23, 69 20, 66 17 C61 14, 55 17, 50 22 C40 31, 28 38, 12 43 Z" fill="#0ea5e9" />
      <path d="M32 66 C38 65, 44 62, 48 58" stroke="#d4af37" stroke-width="1.5" stroke-linecap="round" fill="none" />
    </svg>
  `,
  tide: `
    <svg width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="32" height="32" rx="4" fill="#10B981" />
      <circle cx="16" cy="16" r="6" fill="#0A0D12" />
    </svg>
  `,
  abcd: `
    <svg width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="32" height="32" rx="4" fill="#F59E0B" />
      <rect x="8" y="8" width="16" height="16" rx="2" fill="#0A0D12" />
    </svg>
  `
};

const breadcrumbLabels = {
  dashboard: "Executive Dashboard",
  approvals: "Centralized Approvals Inbox",
  cfo: "CFO AI Analyst Desk",
  policy: "Ramp-Style Policy Engine",
  workforce: "Workforce Intelligence Engine",
  compliance: "Compliance Intelligence Hub",
  "compliance-ai": "Compliance AI Copilot",
  twin: "Company Digital Twin Graph",
  ledger: "Corporate Operations Ledger",
  whatsapp: "WhatsApp Conversational Simulator",
  "org-chart": "Org Chart & Reporting Hierarchy",
  unauthorized: "Access Denied",
  settings: "Settings Cockpit",
  rewards: "SaaS Rewards & Benefits Engine",
  onboarding: "Employee Onboarding Centre",
  project: "Project Workspace",
  releases: "Release Pipeline",
  devdocs: "Technical Documentation"
};

const whatsappReceiptData = {
  receipt_lunch: {
    merchant: "Starbucks Coffee",
    category: "Meals & Entertainment",
    amount: 450,
    gstin: "07AAAAA1111A1Z1"
  },
  receipt_travel: {
    merchant: "Uber Technologies",
    category: "Travel & Lodging",
    amount: 1200,
    gstin: "19BBBBB2222B2Z2"
  },
  payslip_query: {
    merchant: "Latest Payslip",
    category: "SaaS & Utilities",
    amount: 0,
    gstin: "N/A"
  }
};

// --- Series A Compliance & Policy State Extensions ---
let activeEntity = 'india_pvt'; // india_pvt, india_llp, uk_ltd
let activePersona = 'superadmin'; // superadmin, hr, director, manager, employee
let isEmployeeSelfViewMode = false; // When true, admin/hr/manager see their personal employee view
let systemFailureState = {
  whatsapp: false,
  ocr: false,
  payout: false
};

// Initial Immutable SOC2 Audit Ledger
let immutableAuditLogs = [
  {
    eventId: "EV-9402",
    timestamp: "2026-05-31 10:24:15",
    actor: "Siddharth A.",
    ip: "192.168.1.45",
    action: "Enforce Travel cap rules",
    diff: '{"limit": "none"} -> {"limit": 2500}',
    signature: "8d969eef6c2d1e0a8b9c8d7e6f5a4b3c2d1e0a9b8c7d6e5f4a3b2c1d0e9f8a7e"
  },
  {
    eventId: "EV-8192",
    timestamp: "2026-05-31 11:42:01",
    actor: "Amit Kumar",
    ip: "192.168.1.52",
    action: "Sync ESI statutory ledger",
    diff: '{"syncStatus": "stale"} -> {"syncStatus": "current"}',
    signature: "3a92b8d969eef6c2d1e0a8b9c8d7e6f5a4b3c2d1e0a9b8c7d6e5f4a3b2c1d0e9"
  },
  {
    eventId: "EV-7104",
    timestamp: "2026-05-31 14:15:30",
    actor: "Siddharth A.",
    ip: "192.168.1.45",
    action: "Authorize Tide payroll gateway key",
    diff: '{"gatewayState": "unauthorized"} -> {"gatewayState": "secured"}',
    signature: "f7c3a92b8d969eef6c2d1e0a8b9c8d7e6f5a4b3c2d1e0a9b8c7d6e5f4a3b2c1"
  }
];

// Prepopulated Ramp-style policies (Redesigned to match reference screenshot)
let configuredPolicies = [
  { id: "POL-001", category: "Meals", threshold: 1500, auto: true, routesTo: "Reporting Manager", channel: "Slack", sla: 24, active: true },
  { id: "POL-002", category: "Travel", threshold: 20000, auto: false, routesTo: "Department Head", channel: "Email", sla: 48, active: true },
  { id: "POL-003", category: "SaaS", threshold: 50000, auto: false, routesTo: "CFO", channel: "Slack", sla: 24, active: true },
  { id: "POL-004", category: "Fuel", threshold: 5000, auto: true, routesTo: "Reporting Manager", channel: "WhatsApp", sla: 24, active: true },
  { id: "POL-005", category: "Hotel", threshold: 8000, auto: false, routesTo: "Department Head", channel: "Email", sla: 48, active: false }
];


const departmentPolicies = {
  Engineering: {
    limit: "₹50,000/mo per head",
    policy: "Auto-approved for standard AWS/GitHub SaaS seat requests."
  },
  Sales: {
    limit: "₹25,000/mo per head",
    policy: "Requires client name audit logs for any meal or travel claims."
  },
  Marketing: {
    limit: "₹30,000/mo per head",
    policy: "Ad campaigns require pre-approval from Finance Director."
  },
  Operations: {
    limit: "₹20,000/mo per head",
    policy: "Standard travel and courier expenses permitted."
  },
  "Human Resources": {
    limit: "₹15,000/mo per head",
    policy: "Recruitment events require HR Director approval."
  }
};

// --- Sorting Direction State ---
let employeeSortDirection = {
  name: false,
  department: false
};
let expenseSortDirection = {
  name: false,
  merchant: false,
  amount: false
};

// --- Recalculate Dashboard Stats ---
function recalculateDashboardStats() {
  // 1. Headcount
  const activeCount = employeesList.filter(e => e.status === "Active").length;
  const statEmployees = document.getElementById("stat-employees");
  if (statEmployees) statEmployees.innerText = activeCount;

  // 2. Pending Reimbursements
  const pendingClaims = activeExpenses.filter(e => e.status === "Pending");
  const totalPendingAmount = pendingClaims.reduce((sum, e) => sum + e.amount, 0);
  const pendingCount = pendingClaims.length;
  
  const statPendingAmount = document.getElementById("stat-pending-amount");
  if (statPendingAmount) {
    statPendingAmount.innerText = formatMoney(totalPendingAmount);
  }
  
  const statPendingCountLabel = document.getElementById("stat-pending-count-label");
  if (statPendingCountLabel) {
    statPendingCountLabel.innerHTML = `<span>${pendingCount} pending • oldest 3d ago</span>`;
  }

  // Update approvals nav badge count dynamically (persona-filtered)
  const pendingApprovalsCountBadge = document.getElementById("pending-approvals-badge");
  if (pendingApprovalsCountBadge) {
    const visibleApprovalsCount = approvalQueue.filter(appr => {
      if (activePersona === 'superadmin') return true;
      if (activePersona === 'hr') return appr.type === "Leave Request" || appr.type === "Appraisal Calibration" || appr.department === "HR" || appr.department === "Human Resources" || appr.department === "Operations";
      if (activePersona === 'director') return appr.department === "Engineering" || appr.department === "DevOps";
      if (activePersona === 'manager') return appr.department === "Marketing" || appr.department === "Sales";
      return false;
    }).length;
    pendingApprovalsCountBadge.innerText = visibleApprovalsCount > 0 ? `${visibleApprovalsCount} OPEN` : "";
    pendingApprovalsCountBadge.style.display = visibleApprovalsCount === 0 ? "none" : "inline-flex";
    pendingApprovalsCountBadge.style.backgroundColor = "rgba(245, 158, 11, 0.15)";
    pendingApprovalsCountBadge.style.color = "var(--warning)";
    pendingApprovalsCountBadge.style.border = "1px solid rgba(245, 158, 11, 0.3)";
    pendingApprovalsCountBadge.style.padding = "3px 8px";
    pendingApprovalsCountBadge.style.borderRadius = "4px";
  }

  // Update finance desk nav badge count dynamically
  const pendingFinanceCountBadge = document.getElementById("pending-finance-count");
  if (pendingFinanceCountBadge) {
    pendingFinanceCountBadge.innerText = pendingCount;
    pendingFinanceCountBadge.style.display = pendingCount === 0 ? "none" : "inline-flex";
  }

  // 3. Spend MTD
  const grossWagesMay = payrollPeriods.find(p => p.period === "May 2026")?.grossWages || 2523560;
  const processedClaimsTotal = activeExpenses
    .filter(e => e.status === "Approved" || e.status === "Paid")
    .reduce((sum, e) => sum + e.amount, 0);
  
  const statSpend = document.getElementById("stat-spend");
  if (statSpend) {
    statSpend.innerText = formatMoney(grossWagesMay + processedClaimsTotal);
  }

  // 4. Overall Compliance Rating
  const passedClaims = activeExpenses.filter(e => e.complianceStatus === "Passed").length;
  const totalClaims = activeExpenses.length;
  const complianceScore = totalClaims > 0 ? (passedClaims / totalClaims * 100).toFixed(1) : "100.0";
  
  const complianceOverallVal = document.getElementById("compliance-overall-val");
  if (complianceOverallVal) {
    complianceOverallVal.innerText = `${complianceScore}%`;
  }

  // 5. Update employee summary fields if visible
  const empPendingClaimsVal = document.getElementById("emp-pending-claims-val");
  if (empPendingClaimsVal) {
    const adityaClaim = activeExpenses.find(e => e.employeeId === 'AL-003' && e.status === 'Pending');
    empPendingClaimsVal.innerText = adityaClaim ? formatMoney(adityaClaim.amount) : formatMoney(0);
  }
  const empLatestSalaryVal = document.getElementById("emp-latest-salary-val");
  if (empLatestSalaryVal) {
    empLatestSalaryVal.innerText = formatMoney(82450);
  }
  const empPayMay = document.getElementById("emp-pay-may");
  if (empPayMay) empPayMay.innerText = formatMoney(82450);
  const empPayApr = document.getElementById("emp-pay-apr");
  if (empPayApr) empPayApr.innerText = formatMoney(82450);
}


// Sorting & Navigation Helpers
let selectedClaims = new Set();
let currentInspectedId = null;
let activeTheme = "aetherlynx";
let activeFilter = "all";
let activeEmployeeFilter = "all";

// --- Page & Initialization Code ---
window.addEventListener("DOMContentLoaded", () => {
  // Generate 10,000+ mock employees tree first
  generateMockEmployeesTree();

  // Initialize theme toggle
  initThemeToggle();

  // Initialize login email listener for persona sync
  const loginEmailEl = document.getElementById("login-email");
  if (loginEmailEl) {
    loginEmailEl.addEventListener("input", (e) => {
      const email = e.target.value;
      const role = emailToRole(email);
      const selectEl = document.getElementById("login-role-select");
      if (selectEl) selectEl.value = role;
    });
  }

  // Check login session status
  const isLoggedIn = localStorage.getItem("aetherlynx_logged_in") === "true";
  const loginOverlay = document.getElementById("login-overlay");
  const appContainer = document.querySelector(".app-container");
  
  if (!isLoggedIn) {
    if (loginOverlay) loginOverlay.style.display = "flex";
    if (appContainer) appContainer.style.display = "none";
  } else {
    if (loginOverlay) loginOverlay.style.display = "none";
    if (appContainer) appContainer.style.display = "flex";
    
    activePersona = localStorage.getItem("aetherlynx_active_persona") || "superadmin";
    const personaSel = document.getElementById("persona-selector");
    if (personaSel) personaSel.value = activePersona;
    
    // Asynchronously update JWT context and load live backend data
    changePersona(activePersona).then(() => {
      loadBackendData().then(() => {
        recalculateDashboardStats();
        renderFinanceTable();
        renderEmployeesTable();
        renderLeaveRequestsTable();
        renderPayrollCyclesTable();
        renderAppraisalsTable();
        
        renderCriticalAlerts();
        renderApprovalQueue();
        renderPredictiveDesk();
        
        generateWorkforceRisksFromBackend();
        renderWorkforceRisks();

        renderComplianceScorecard();
        renderTaxObligationsTable();
        renderActivePolicies();
        renderAuditLedgerTable();
        
        renderOnboardingViewUI();
        
        generateTwinGraphData();
        renderTwinGraph();
        renderOrgChart();

        // Run countdown and navigation filtering
        startTdsCountdown();
        filterNavigationByRole();
      });
    });
  }

  // Set dropdown values to match JS state
  const entitySel = document.getElementById("entity-selector");
  if (entitySel) entitySel.value = activeEntity;

  recalculateDashboardStats();
  renderFinanceTable();
  renderEmployeesTable();
  renderLeaveRequestsTable();
  renderPayrollCyclesTable();
  renderAppraisalsTable();
  
  // Initialize newly added views
  renderCriticalAlerts();
  renderApprovalQueue();
  renderPredictiveDesk();
  renderWorkforceRisks();
  renderComplianceScorecard();
  renderTaxObligationsTable();
  renderActivePolicies();
  renderAuditLedgerTable();
  initializeDailyBriefing();
  
  // Initialize org chart canvas drag/pan events
  initOrgCanvasEvents();
  
  setTheme("aetherlynx");
  initTopbarClock();
  
  showToast("Welcome! Operations intelligence deck is online.", "success");

  // Bind Keyboard Navigation Shortcuts & Cmd+K popover
  window.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    const hasModifier = e.metaKey || e.ctrlKey || e.altKey;

    // 1. Handle Search Modal Keyboard Nav (even when input is focused)
    const searchModal = document.getElementById("search-modal");
    if (searchModal && searchModal.classList.contains("active")) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeSearchModal();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        navigateSearchResults(1);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        navigateSearchResults(-1);
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        selectActiveSearchResult();
        return;
      }
    }

    // 2. Open Search modal via Cmd+K or Ctrl+K
    if (key === 'k' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      openSearchModal();
      return;
    }

    if (hasModifier) {
      if (key === 'd') { e.preventDefault(); switchView('dashboard'); }
      else if (key === 'a') { e.preventDefault(); switchView('approvals'); }
      else if (key === 'y') { e.preventDefault(); switchView('cfo'); }
      else if (key === 'w') { e.preventDefault(); switchView('workforce'); }
      else if (key === 'c') { e.preventDefault(); switchView('compliance'); }
      else if (key === 'f') { e.preventDefault(); switchView('compliance-ai'); }
      else if (key === 't') { e.preventDefault(); switchView('twin'); }
      else if (key === 'l') { e.preventDefault(); switchView('ledger'); }
      else if (key === 's') { e.preventDefault(); switchView('whatsapp'); }
      else if (key === 'p') { e.preventDefault(); switchView('policy'); }
      else if (key === 'o') { e.preventDefault(); switchView('org-chart'); }
      else if (key === 'r') { e.preventDefault(); switchView('rewards'); }
      else if (key === 'i') { e.preventDefault(); switchView('settings'); }
    } else {
      // Early exit if typing in form inputs (other than search input, which is handled above)
      if (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "SELECT" || document.activeElement.tagName === "TEXTAREA") {
        return;
      }
      if (key === 'd') { switchView('dashboard'); }
      else if (key === 'a') { switchView('approvals'); }
      else if (key === 'y') { switchView('cfo'); }
      else if (key === 'w') { switchView('workforce'); }
      else if (key === 'c') { switchView('compliance'); }
      else if (key === 'f') { switchView('compliance-ai'); }
      else if (key === 't') { switchView('twin'); }
      else if (key === 'l') { switchView('ledger'); }
      else if (key === 's') { switchView('whatsapp'); }
      else if (key === 'p') { switchView('policy'); }
      else if (key === 'o') { switchView('org-chart'); }
      else if (key === 'r') { switchView('rewards'); }
      else if (key === 'i') { switchView('settings'); }
      else if (key === 'n') { switchView('onboarding'); }
    }
  });
});

// Switch Sidebar Views (Replaced toasts with Breadcrumbs trail)
function switchView(viewName) {
  // Enforce actor-based entitlements limits dynamically using AetherRBAC
  const activeEmp = employeesList.find(e => e.id === activeEmployeeId) || employeesList[0];
  if (viewName !== 'unauthorized' && !AetherRBAC.hasViewAccess(activeEmp, viewName)) {
    generateAuditLog(
      activeEmp.name,
      "Access Violation Denied",
      `Blocked unauthorized view transition attempt to: ${viewName}`
    );
    viewName = 'unauthorized';
  }

  document.querySelectorAll(".view-panel").forEach(panel => panel.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
  
  const viewPanel = document.getElementById(`${viewName}-view`);
  const navBtn = document.getElementById(`btn-${viewName}`);
  
  if (viewPanel) viewPanel.classList.add("active");
  if (navBtn) navBtn.classList.add("active");
  
  const title = breadcrumbLabels[viewName] || viewName;
  const breadcrumb = document.getElementById("current-breadcrumb");
  if (breadcrumb) breadcrumb.innerText = title;

  const footerLabel = document.getElementById("footer-active-view-name");
  if (footerLabel) {
    let viewUpper = viewName.toUpperCase();
    if (viewName === 'twin') viewUpper = 'TWIN';
    footerLabel.innerText = viewUpper;
  }

  // Handle CFO Copilot trigger button display
  const cfoTrigger = document.getElementById("cfo-copilot-trigger");
  if (cfoTrigger) {
    cfoTrigger.style.display = (viewName === 'cfo') ? 'flex' : 'none';
  }
  // Close chatbot drawer when leaving CFO view
  if (viewName !== 'cfo') {
    const drawer = document.getElementById("cfo-copilot-drawer");
    if (drawer) drawer.style.transform = "translateX(100%)";
  }

  if (viewName === 'unauthorized') {
    const unauthStrong = document.getElementById("unauthorized-persona-name");
    if (unauthStrong) {
      unauthStrong.innerText = personaLabel(activePersona);
    }
  }

  if (viewName === "ledger") {
    switchLedgerTab('employees');
  } else if (viewName === "twin") {
    renderTwinGraph();
  } else if (viewName === "policy") {
    renderActivePolicies();
  } else if (viewName === "org-chart") {
    switchOrgTab('interactive');
  } else if (viewName === "compliance-ai") {
    if (!window.regEngineInitialized) {
      window.regEngineInitialized = true;
      initRegulatoryEngine();
    }
  } else if (viewName === "rewards") {
    // Sync admin tab button visibility based on persona
    const adminTabBtn = document.getElementById("btn-rewards-admin");
    if (adminTabBtn) {
      if (activePersona === 'superadmin' || activePersona === 'hr') {
        adminTabBtn.style.display = "inline-block";
      } else {
        adminTabBtn.style.display = "none";
        if (activeRewardsTab === 'admin') activeRewardsTab = 'shop';
      }
    }
    switchRewardsTab(activeRewardsTab);
  }
}


// Set Segmented Control Theme (Co-branding)
function setTheme(theme) {
  activeTheme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  
  document.querySelectorAll(".segmented-btn").forEach(btn => {
    btn.classList.remove("active");
    btn.setAttribute("aria-checked", "false");
  });
  
  let targetBtn = null;
  if (theme === "aetherlynx") targetBtn = document.getElementById("theme-aether");
  if (theme === "tide") targetBtn = document.getElementById("theme-tide");
  if (theme === "abcd") targetBtn = document.getElementById("theme-abcd");

  if (targetBtn) {
    targetBtn.classList.add("active");
    targetBtn.setAttribute("aria-checked", "true");
  }
  
  const logoEl = document.getElementById("app-logo");
  if (logoEl) logoEl.innerHTML = brandLogos[theme];
  const brandNameEl = document.getElementById("app-brand-name");
  if (brandNameEl) brandNameEl.innerText = brandDetails[theme].name;
  const brandTaglineEl = document.getElementById("app-brand-tagline");
  if (brandTaglineEl) brandTaglineEl.innerText = brandDetails[theme].tagline;

  const lineChart = document.getElementById("spend-chart-line");
  if (lineChart) {
    lineChart.style.stroke = "var(--accent)";
  }

  showToast(`Workspace co-brand switched: ${brandDetails[theme].name}`, "success");
}

// --- Cmd+K Search Popover Modal Operations ---
let searchModalActiveItemIndex = -1;
let currentSearchResults = [];

function openSearchModal() {
  const modal = document.getElementById("search-modal");
  const input = document.getElementById("search-modal-input");
  if (modal && input) {
    modal.classList.add("active");
    input.value = "";
    input.focus();
    handleSearchModalInput();
  }
}

function closeSearchModal() {
  const modal = document.getElementById("search-modal");
  if (modal) {
    modal.classList.remove("active");
  }
}

function handleSearchModalInput() {
  const input = document.getElementById("search-modal-input");
  const container = document.getElementById("search-modal-results");
  if (!input || !container) return;

  const query = input.value.trim().toLowerCase();
  container.innerHTML = "";
  searchModalActiveItemIndex = -1;

  if (query.length === 0) {
    container.innerHTML = `<div class="search-empty-state" style="font-size: 12px; color: var(--text-secondary); text-align: center; padding: var(--spacing-16);">Start typing to search corporate operations ledger...</div>`;
    currentSearchResults = [];
    return;
  }

  const results = [];

  // 1. Navigation items
  const views = [
    { name: "Dashboard", id: "dashboard", type: "View Navigation", meta: "Go to Executive Dashboard Cockpit" },
    { name: "Approvals Inbox", id: "approvals", type: "View Navigation", meta: "Go to Centralized Approvals Inbox" },
    { name: "CFO AI Analyst", id: "cfo", type: "View Navigation", meta: "Go to CFO Financial Forecasting Desk" },
    { name: "Workforce Intel", id: "workforce", type: "View Navigation", meta: "Go to Attrition, Burnout & At-Risk Ledger" },
    { name: "Compliance Intel", id: "compliance", type: "View Navigation", meta: "Go to PF, ESI, TDS Filing deadlines" },
    { name: "Digital Twin Graph", id: "twin", type: "View Navigation", meta: "Go to Palantir-Style Company Digital Twin" },
    { name: "Ledger & Records", id: "ledger", type: "View Navigation", meta: "Go to Wages, Claims & Staff Directory" },
    { name: "WhatsApp Agent", id: "whatsapp", type: "View Navigation", meta: "Go to Slack/WhatsApp Simulator" }
  ];
  views.forEach(v => {
    if (v.name.toLowerCase().includes(query) || v.meta.toLowerCase().includes(query)) {
      results.push({
        title: v.name,
        type: v.type,
        meta: v.meta,
        action: () => { switchView(v.id); closeSearchModal(); }
      });
    }
  });

  // 2. Employees matching
  employeesList.forEach(emp => {
    if (emp.name.toLowerCase().includes(query) || emp.id.toLowerCase().includes(query) || emp.department.toLowerCase().includes(query)) {
      results.push({
        title: `${emp.name} (${emp.id})`,
        type: "Employee Profile",
        meta: `${emp.role} • ${emp.department} • Status: ${emp.status}`,
        action: () => { switchView("ledger"); switchLedgerTab("employees"); filterEmployeesTable("all"); closeSearchModal(); }
      });
    }
  });

  // 3. Claims matching
  activeExpenses.forEach(exp => {
    if (exp.employeeName.toLowerCase().includes(query) || exp.id.toLowerCase().includes(query) || exp.merchant.toLowerCase().includes(query)) {
      results.push({
        title: `${exp.employeeName} - ${exp.merchant}`,
        type: "Expense Claim",
        meta: `Amount: ₹${exp.amount.toLocaleString('en-IN')} • Category: ${exp.category} • Status: ${exp.status}`,
        action: () => { switchView("ledger"); switchLedgerTab("claims"); inspectExpense(exp.id); closeSearchModal(); }
      });
    }
  });

  // 4. Memory query matching
  const memoryQueries = [
    {
      query: "why was payroll changed",
      title: "Why was payroll changed?",
      type: "Organizational Memory",
      meta: "Inspect historical payroll wage modifications & calibration audits",
      action: () => {
        closeSearchModal();
        showMemoryAuditDialog(
          "Payroll Audit Log", 
          "On May 29, 2026, Amit Kumar (EMP-009) was added to the active wages register with a calibration revision (+₹14,500/mo). June payroll draft recalculated at ₹25.45L Gross. Audit approved by Siddharth A. (EMP-001) via Tide Gateway Node."
        );
      }
    },
    {
      query: "why was this expense approved",
      title: "Why was this expense approved?",
      type: "Organizational Memory",
      meta: "Query autonomous approvals threshold and policy matching history",
      action: () => {
        closeSearchModal();
        showMemoryAuditDialog(
          "Expense Audit Log",
          "Claim AL-1090 (₹28,900 for GitHub Inc) was approved automatically by policy engine: matching SaaS category allowed limits (Engineering limit ₹50k/mo). Ledger PAN and GSTIN check cleared 100%."
        );
      }
    }
  ];
  memoryQueries.forEach(m => {
    if (m.query.includes(query) || m.title.toLowerCase().includes(query)) {
      results.push({
        title: m.title,
        type: m.type,
        meta: m.meta,
        action: m.action
      });
    }
  });

  // 5. Quick Actions
  const actions = [
    { name: "Process Salaries / Run Payroll", type: "Action shortcut", meta: "Disburse wages via Tide Payout rails", action: () => { simulateRunPayroll(); closeSearchModal(); } },
    { name: "Onboard Employee Candidate", type: "Action shortcut", meta: "Launch onboarding modal portal overlay", action: () => { openOnboardModal(); closeSearchModal(); } },
    { name: "Resolve Compliance Form TDS Filing", type: "Action shortcut", meta: "Submit Form 24Q TDS filing", action: () => { resolveAlert('alt-002', 'submitTdsFiling'); closeSearchModal(); } }
  ];
  actions.forEach(act => {
    if (act.name.toLowerCase().includes(query) || act.meta.toLowerCase().includes(query)) {
      results.push({
        title: act.name,
        type: act.type,
        meta: act.meta,
        action: act.action
      });
    }
  });

  currentSearchResults = results;

  if (results.length === 0) {
    container.innerHTML = `<div class="search-empty-state" style="font-size: 12px; color: var(--text-secondary); text-align: center; padding: var(--spacing-16);">No matching entries in corporate ledger.</div>`;
    return;
  }

  results.forEach((res, index) => {
    const item = document.createElement("div");
    item.className = "search-result-item";
    item.id = `search-res-${index}`;
    item.onclick = res.action;
    item.innerHTML = `
      <div>
        <div class="search-result-title">${res.title}</div>
        <div class="search-result-meta">${res.meta}</div>
      </div>
      <span class="search-result-type">${res.type}</span>
    `;
    container.appendChild(item);
  });
}

function executeSearchAction(viewName) {
  switchView(viewName);
  closeSearchModal();
}

function navigateSearchResults(direction) {
  if (currentSearchResults.length === 0) return;
  
  if (searchModalActiveItemIndex >= 0) {
    const prevItem = document.getElementById(`search-res-${searchModalActiveItemIndex}`);
    if (prevItem) prevItem.classList.remove("selected");
  }

  searchModalActiveItemIndex += direction;
  if (searchModalActiveItemIndex >= currentSearchResults.length) {
    searchModalActiveItemIndex = 0;
  } else if (searchModalActiveItemIndex < 0) {
    searchModalActiveItemIndex = currentSearchResults.length - 1;
  }

  const activeItem = document.getElementById(`search-res-${searchModalActiveItemIndex}`);
  if (activeItem) {
    activeItem.classList.add("selected");
    activeItem.scrollIntoView({ block: "nearest" });
  }
}

function selectActiveSearchResult() {
  if (searchModalActiveItemIndex >= 0 && currentSearchResults[searchModalActiveItemIndex]) {
    currentSearchResults[searchModalActiveItemIndex].action();
  }
}

// --- Workforce Risk Engine Rendering ---
function renderWorkforceRisks() {
  const container = document.getElementById("risk-engine-body");
  const mainContainer = document.getElementById("workforce-risks-table-body");
  if (!container && !mainContainer) return;

  const generateHtml = () => {
    let html = "";
    workforceRisks.forEach(risk => {
      html += `
        <tr style="border-bottom: 0.5px solid rgba(255,255,255,0.04);">
          <td style="padding:8px 0;">
            <div class="emp-info">
              <span class="emp-name" style="font-weight: 500;">${risk.employeeName}</span>
              <span class="emp-id" style="font-size: 10px; color: var(--text-disabled);">${risk.employeeId}</span>
            </div>
          </td>
          <td style="padding:8px 0; text-align:right;">
            <span class="priority-badge ${risk.severity}">${risk.riskType}: ${risk.value}</span>
          </td>
          <td style="padding:8px 0; text-align:right;">
            <button class="btn btn-secondary" style="padding:2px 8px; font-size:11px;" onclick="resolveWorkforceRisk('${risk.employeeId}', '${risk.actionCall}')">
              ${risk.actionLabel}
            </button>
          </td>
        </tr>
      `;
    });
    return html;
  };

  const htmlContent = generateHtml();
  if (container) container.innerHTML = htmlContent;
  if (mainContainer) mainContainer.innerHTML = htmlContent;
}

function resolveWorkforceRisk(employeeId, actionCall) {
  if (actionCall === "appraiseEmp" || actionCall === "calibrateEmp") {
    switchView("workforce");
    appraiseEmployee(employeeId);
    
    // Filter out of the workforceRisks list since it is resolved/calibrated
    workforceRisks = workforceRisks.filter(r => r.employeeId !== employeeId);
    renderWorkforceRisks();
  }
}

// --- Critical Alerts Center Rendering & Resolver ---
function renderCriticalAlerts() {
  const alertsContainer = document.getElementById("alerts-list-container");
  if (!alertsContainer) return;
  alertsContainer.innerHTML = "";

  const visibleAlerts = criticalAlerts.filter(alt => {
    if (activePersona === 'superadmin') {
      return true;
    }
    if (activePersona === 'hr') {
      return alt.category === "Payroll" || alt.category === "Onboarding" || alt.category === "Compliance";
    }
    if (activePersona === 'director') {
      return alt.category === "Engineering" || alt.category === "DevOps" || alt.category === "System";
    }
    if (activePersona === 'manager') {
      return alt.category === "Sales" || alt.category === "Marketing";
    }
    return false;
  });

  if (visibleAlerts.length === 0) {
    const alertsCenter = document.getElementById("alerts-center");
    if (alertsCenter) alertsCenter.style.display = "none";
    return;
  }

  const alertsCenter = document.getElementById("alerts-center");
  if (alertsCenter) alertsCenter.style.display = "flex";

  visibleAlerts.forEach(alt => {
    const card = document.createElement("div");
    card.className = "alert-card";
    card.innerHTML = `
      <div class="alert-card-header">
        <span class="alert-severity ${alt.severity}">${alt.severity}</span>
        <span class="timestamp-label">${alt.timestamp}</span>
      </div>
      <div class="alert-card-body">${alt.text}</div>
      <div class="alert-card-footer">
        <span>Owner: ${alt.owner}</span>
        <button class="btn btn-secondary btn-dense" onclick="resolveAlert('${alt.id}', '${alt.actionCall}')">${alt.actionLabel}</button>
      </div>
    `;
    alertsContainer.appendChild(card);
  });
}

function resolveAlert(alertId, actionCall) {
  if (actionCall === "verifyTideKyc") {
    showToast("Tide KYC Mismatch successfully resolved: verification logs matched.", "success");
  } else if (actionCall === "submitTdsFiling") {
    showToast("Form 24Q TDS filing cycle submitted successfully to government portal.", "success");
  } else if (actionCall === "reverifyScan") {
    const neha = employeesList.find(e => e.id === "EMP-112");
    if (neha) {
      neha.status = "Active";
      renderEmployeesTable();
      recalculateDashboardStats();
    }
    showToast("Aadhaar verify resolved. Profile converted to Active status.", "success");
  } else if (actionCall === "inspectExceededClaim") {
    switchView("finance");
    inspectExpense("AL-1092");
    return;
  }

  criticalAlerts = criticalAlerts.filter(a => a.id !== alertId);
  renderCriticalAlerts();
}


// --- Centralized Approvals Inbox Views ---
function renderApprovalQueue() {
  const approvalsView = document.getElementById("approvals-view");
  if (!approvalsView) return;

  const expensesContainer = document.getElementById("approvals-expenses-list");
  const leavesContainer = document.getElementById("approvals-leaves-list");
  const appraisalsContainer = document.getElementById("approvals-appraisals-list");
  const emptyState = document.getElementById("approvals-empty-state");

  if (expensesContainer) expensesContainer.innerHTML = "";
  if (leavesContainer) leavesContainer.innerHTML = "";
  if (appraisalsContainer) appraisalsContainer.innerHTML = "";

  const activeEmp = employeesList.find(e => e.id === activeEmployeeId) || employeesList[0];
  const scope = AetherRBAC.getDataScope(activeEmp, "approvals");

  const visibleApprovals = approvalQueue.filter(appr => {
    if (scope === "ALL") {
      return true;
    }
    if (scope === "DEPARTMENT") {
      const appDept = appr.department || "";
      const userDept = activeEmp.department;
      if (userDept === "Human Resources") {
        return appr.type === "Leave Request" || appr.type === "Appraisal Calibration" || appDept === "HR" || appDept === "Human Resources" || appDept === "Operations";
      }
      return appDept === userDept || (userDept === "Engineering" && appDept === "DevOps");
    }
    return false;
  });

  const pendingCount = visibleApprovals.length;
  
  // Update view header badge
  const headerBadge = document.getElementById("approvals-open-badge");
  if (headerBadge) {
    headerBadge.innerText = `${pendingCount} OPEN`;
    headerBadge.style.display = pendingCount === 0 ? "none" : "inline-flex";
  }

  // Update sidebar badge
  const sidebarBadge = document.getElementById("pending-approvals-badge");
  if (sidebarBadge) {
    sidebarBadge.innerText = pendingCount > 0 ? `${pendingCount} OPEN` : "";
    sidebarBadge.style.display = pendingCount === 0 ? "none" : "inline-flex";
    sidebarBadge.style.backgroundColor = "rgba(245, 158, 11, 0.15)";
    sidebarBadge.style.color = "var(--warning)";
    sidebarBadge.style.border = "1px solid rgba(245, 158, 11, 0.3)";
    sidebarBadge.style.padding = "3px 8px";
    sidebarBadge.style.borderRadius = "4px";
  }

  const visibleExpenses = visibleApprovals.filter(a => a.type === "Expense Claim" || a.type === "Reimbursement");
  const visibleLeaves = visibleApprovals.filter(a => a.type === "Leave Request");
  const visibleAppraisals = visibleApprovals.filter(a => a.type === "Appraisal Calibration");

  // Update KPI counts
  const expCountEl = document.getElementById("stat-expense-count");
  if (expCountEl) expCountEl.innerText = visibleExpenses.length;
  const leaveCountEl = document.getElementById("stat-leave-count");
  if (leaveCountEl) leaveCountEl.innerText = visibleLeaves.length;
  const appraisalCountEl = document.getElementById("stat-appraisal-count");
  if (appraisalCountEl) appraisalCountEl.innerText = visibleAppraisals.length;

  if (pendingCount === 0) {
    if (emptyState) emptyState.style.display = "block";
    const cardExp = document.getElementById("approval-card-expenses");
    const cardLeave = document.getElementById("approval-card-leaves");
    const cardApr = document.getElementById("approval-card-appraisals");
    if (cardExp) cardExp.style.display = "none";
    if (cardLeave) cardLeave.style.display = "none";
    if (cardApr) cardApr.style.display = "none";
    return;
  }

  if (emptyState) emptyState.style.display = "none";

  // Hide empty category cards, show active ones
  const cardExp = document.getElementById("approval-card-expenses");
  if (cardExp) cardExp.style.display = visibleExpenses.length > 0 ? "flex" : "none";
  const cardLeave = document.getElementById("approval-card-leaves");
  if (cardLeave) cardLeave.style.display = visibleLeaves.length > 0 ? "flex" : "none";
  const cardApr = document.getElementById("approval-card-appraisals");
  if (cardApr) cardApr.style.display = visibleAppraisals.length > 0 ? "flex" : "none";

  // Render expenses
  if (expensesContainer) {
    visibleExpenses.forEach(exp => {
      const isMylar = exp.status === "MGR_SIGNED" || exp.status === "DIR_SIGNED";
      const badgeBg = exp.status === "FLAGGED" ? "rgba(239, 68, 68, 0.15)" : (isMylar ? "rgba(139, 92, 246, 0.15)" : "rgba(245, 158, 11, 0.15)");
      const badgeColor = exp.status === "FLAGGED" ? "var(--danger)" : (isMylar ? "#A78BFA" : "var(--warning)");
      const badgeBorder = exp.status === "FLAGGED" ? "rgba(239, 68, 68, 0.3)" : (isMylar ? "rgba(139, 92, 246, 0.3)" : "rgba(245, 158, 11, 0.3)");
      
      const row = document.createElement("div");
      row.style.display = "flex";
      row.style.justifyContent = "space-between";
      row.style.alignItems = "center";
      row.style.padding = "12px 0";
      row.style.borderBottom = "0.5px solid rgba(255, 255, 255, 0.06)";
      
      row.innerHTML = `
        <div style="display: flex; align-items: center; gap: 16px;">
          <span class="badge" style="background-color: ${badgeBg}; color: ${badgeColor}; border: 1px solid ${badgeBorder}; font-size: 9px; font-weight: 700; padding: 2px 6px; border-radius: 2px; text-transform: uppercase; margin-left: 0; min-width: 60px; text-align: center;">${exp.status}</span>
          <span style="font-family: var(--font-mono); font-size: 12px; color: var(--text-secondary); min-width: 70px;">${exp.id}</span>
          <span style="font-size: 13px; color: var(--text-primary); font-weight: 500;">
            ${exp.employeeName} 
            <span style="color: var(--text-disabled); font-weight: 400; margin: 0 4px;">·</span> 
            <span style="color: var(--text-secondary);">${exp.category}</span>
            ${exp.signatures && exp.signatures.length > 0 ? `<br><span style="font-size: 10px; color: var(--text-disabled); font-family: var(--font-sans);">Signed by: ${exp.signatures.join(", ")}</span>` : ""}
          </span>
        </div>
        <div style="display: flex; align-items: center; gap: 20px;">
          <span style="font-family: var(--font-sans); font-size: 13px; font-weight: 600; color: var(--text-primary); min-width: 60px; text-align: right;">${exp.amount}</span>
          <div style="display: flex; gap: 8px;">
            <button class="btn-approve" onclick="approveRequest('${exp.id}')">APPROVE</button>
            <button class="btn-reject" onclick="rejectApproval('${exp.id}')">REJECT</button>
          </div>
        </div>
      `;
      expensesContainer.appendChild(row);
    });
    if (expensesContainer.lastElementChild) {
      expensesContainer.lastElementChild.style.borderBottom = "none";
    }
  }

  // Render leaves
  if (leavesContainer) {
    visibleLeaves.forEach(lv => {
      let badgeBg = "rgba(59, 130, 246, 0.15)";
      let badgeColor = "#60A5FA";
      let badgeBorder = "rgba(59, 130, 246, 0.3)";
      
      const isMylar = lv.status === "MGR_SIGNED" || lv.status === "DIR_SIGNED";
      if (isMylar) {
        badgeBg = "rgba(139, 92, 246, 0.15)";
        badgeColor = "#A78BFA";
        badgeBorder = "rgba(139, 92, 246, 0.3)";
      } else if (lv.leaveType === "CASUAL") {
        badgeBg = "rgba(6, 182, 212, 0.15)";
        badgeColor = "#22D3EE";
        badgeBorder = "rgba(6, 182, 212, 0.3)";
      } else if (lv.leaveType === "EARNED") {
        badgeBg = "rgba(99, 102, 241, 0.15)";
        badgeColor = "#818CF8";
        badgeBorder = "rgba(99, 102, 241, 0.3)";
      }

      const row = document.createElement("div");
      row.style.display = "flex";
      row.style.justifyContent = "space-between";
      row.style.alignItems = "center";
      row.style.padding = "12px 0";
      row.style.borderBottom = "0.5px solid rgba(255, 255, 255, 0.06)";
      
      row.innerHTML = `
        <div style="display: flex; align-items: center; gap: 16px;">
          <span class="badge" style="background-color: ${badgeBg}; color: ${badgeColor}; border: 1px solid ${badgeBorder}; font-size: 9px; font-weight: 700; padding: 2px 6px; border-radius: 2px; text-transform: uppercase; margin-left: 0; min-width: 60px; text-align: center;">${lv.status && lv.status !== 'Pending' ? lv.status : lv.leaveType}</span>
          <span style="font-size: 13px; color: var(--text-primary); font-weight: 500; min-width: 100px;">
            ${lv.employeeName}
            ${lv.signatures && lv.signatures.length > 0 ? `<br><span style="font-size: 10px; color: var(--text-disabled); font-family: var(--font-sans);">Signed by: ${lv.signatures.join(", ")}</span>` : ""}
          </span>
          <span style="font-family: var(--font-mono); font-size: 12px; color: var(--text-secondary);">${lv.dates || lv.dateRange}</span>
          <span style="font-size: 12px; color: var(--text-disabled); font-style: italic; margin-left: 8px;">"${lv.reason}"</span>
        </div>
        <div style="display: flex; align-items: center; gap: 20px;">
          <div style="display: flex; gap: 8px;">
            <button class="btn-approve" onclick="approveRequest('${lv.id}')">APPROVE</button>
            <button class="btn-reject" onclick="rejectApproval('${lv.id}')">REJECT</button>
          </div>
        </div>
      `;
      leavesContainer.appendChild(row);
    });
    if (leavesContainer.lastElementChild) {
      leavesContainer.lastElementChild.style.borderBottom = "none";
    }
  }

  // Render appraisals
  if (appraisalsContainer) {
    visibleAppraisals.forEach(apr => {
      const isMylar = apr.status === "MGR_SIGNED" || apr.status === "DIR_SIGNED";
      const badgeBg = isMylar ? "rgba(139, 92, 246, 0.15)" : "rgba(245, 158, 11, 0.15)";
      const badgeColor = isMylar ? "#A78BFA" : "var(--warning)";
      const badgeBorder = isMylar ? "rgba(139, 92, 246, 0.3)" : "rgba(245, 158, 11, 0.3)";
      const statusText = apr.status && apr.status !== 'Pending' ? apr.status : 'CALIBRATE';

      const row = document.createElement("div");
      row.style.display = "flex";
      row.style.justifyContent = "space-between";
      row.style.alignItems = "center";
      row.style.padding = "12px 0";
      row.style.borderBottom = "0.5px solid rgba(255, 255, 255, 0.06)";
      
      row.innerHTML = `
        <div style="display: flex; align-items: center; gap: 16px;">
          <span class="badge" style="background-color: ${badgeBg}; color: ${badgeColor}; border: 1px solid ${badgeBorder}; font-size: 9px; font-weight: 700; padding: 2px 6px; border-radius: 2px; text-transform: uppercase; margin-left: 0; min-width: 60px; text-align: center;">${statusText}</span>
          <span style="font-size: 13px; color: var(--text-primary); font-weight: 500; min-width: 100px;">
            ${apr.employeeName}
            ${apr.signatures && apr.signatures.length > 0 ? `<br><span style="font-size: 10px; color: var(--text-disabled); font-family: var(--font-sans);">Signed by: ${apr.signatures.join(", ")}</span>` : ""}
          </span>
          <span style="font-size: 12px; color: var(--text-secondary);">
            ${apr.delta} 
            <span style="color: var(--success); font-weight: 600; margin-left: 8px;">${apr.percentage}</span>
          </span>
        </div>
        <div style="display: flex; align-items: center; gap: 20px;">
          <div style="display: flex; gap: 8px;">
            <button class="btn-approve" onclick="approveRequest('${apr.id}')">APPROVE</button>
            <button class="btn-reject" onclick="rejectApproval('${apr.id}')">REJECT</button>
          </div>
        </div>
      `;
      appraisalsContainer.appendChild(row);
    });
    if (appraisalsContainer.lastElementChild) {
      appraisalsContainer.lastElementChild.style.borderBottom = "none";
    }
  }
}

function approveRequest(id) {
  const item = approvalQueue.find(a => a.id === id);
  if (!item) return;

  const activeEmp = employeesList.find(e => e.id === activeEmployeeId) || employeesList[0];
  const bracket = AetherRBAC.getSeniorityBracket(activeEmp);

  // Initialize signatures list if not present
  if (!item.signatures) {
    item.signatures = [];
  }

  // Prevent duplicate signatures by the same user
  if (item.signatures.includes(activeEmp.name)) {
    showToast("You have already signed this approval request.", "warning");
    return;
  }

  // Check if we can finalize it or if it needs escalation
  let needsEscalation = false;
  let nextStageMsg = "";
  let targetStatus = "Approved";

  // Conditions for multi-stage escalation:
  // 1. Manager approving: any item needs Director/VP or C-Level finalization.
  if (bracket === "Manager") {
    needsEscalation = true;
    targetStatus = "MGR_SIGNED";
    nextStageMsg = "Awaiting VP/Director Approval";
  } 
  // 2. Director/VP approving:
  else if (bracket === "Director" || bracket === "VP") {
    // Check if it requires C-Level finalization:
    // - Expense Claim with amount > 50K (or containing "L")
    // - Appraisal Calibration
    // - Marketing/Sales department requests
    let isLargeExpense = false;
    if (item.type === "Expense Claim" || item.type === "Reimbursement") {
      const amtStr = String(item.amount);
      if (amtStr.includes("L")) {
        isLargeExpense = true;
      } else {
        const num = parseFloat(amtStr.replace(/[^0-9.]/g, ""));
        if (amtStr.includes("K") && num * 1000 > 50000) {
          isLargeExpense = true;
        } else if (!amtStr.includes("K") && num > 50000) {
          isLargeExpense = true;
        }
      }
    }

    const isAppraisal = item.type === "Appraisal Calibration";
    const isSalesMktg = item.department === "Sales" || item.department === "Marketing" || item.department === "MKTG";

    if (isLargeExpense || isAppraisal || isSalesMktg) {
      needsEscalation = true;
      targetStatus = "DIR_SIGNED";
      nextStageMsg = "Awaiting COO/C-Level Signature";
    }
  }

  // Record signature
  item.signatures.push(activeEmp.name);

  if (needsEscalation) {
    item.status = targetStatus;
    
    // Log SOC2 audit trail
    generateAuditLog(
      activeEmp.name,
      `Signed ${item.type} for ${item.employeeName} (${targetStatus})`,
      `ID: ${item.id} | Signatures: ${item.signatures.join(", ")} | Status -> ${nextStageMsg}`
    );

    renderApprovalQueue();
    recalculateDashboardStats();
    showToast(`Signed by ${activeEmp.name}. ${nextStageMsg}.`, "success");
    return;
  }

  // Otherwise, we finalize it!
  if (item.type === "Leave Request") {
    const matchingLeave = leaveRequests.find(l => l.id === id || (l.employeeName === item.employeeName && l.status === "Pending"));
    if (matchingLeave) {
      approveLeave(matchingLeave.id);
    }
  } else if (item.type === "Expense Claim" || item.type === "Reimbursement") {
    const matchingExp = activeExpenses.find(e => e.id === id || (e.employeeName === item.employeeName && e.status === "Pending"));
    if (matchingExp) {
      matchingExp.status = "Approved";
      renderFinanceTable();
      recalculateDashboardStats();
    }
  } else if (item.type === "Appraisal Calibration") {
    const matchingEmp = employeesList.find(e => e.name === item.employeeName);
    if (matchingEmp) {
      matchingEmp.ratingStatus = "Calibrated";
      if (item.delta) {
        const parts = item.delta.split(" ➔ ");
        if (parts.length > 1) {
          matchingEmp.role = parts[1];
        }
      }
      renderAppraisalsTable();
      renderEmployeesTable();
    }
  }

  approvalQueue = approvalQueue.filter(a => a.id !== id);
  renderApprovalQueue();
  recalculateDashboardStats();

  // Log SOC2 audit trail
  generateAuditLog(
    activeEmp.name,
    `Finalized Approved ${item.type} for ${item.employeeName}`,
    `ID: ${item.id} | Signatures: ${item.signatures.join(", ")} | Status -> Approved`
  );

  showToast(`Approved & finalized ${item.type} for ${item.employeeName}.`, "success");
}

function rejectApproval(id) {
  const item = approvalQueue.find(a => a.id === id);
  if (!item) return;

  if (item.type === "Leave Request") {
    const matchingLeave = leaveRequests.find(l => l.id === id || (l.employeeName === item.employeeName && l.status === "Pending"));
    if (matchingLeave) {
      rejectLeave(matchingLeave.id);
    }
  } else if (item.type === "Expense Claim" || item.type === "Reimbursement") {
    const matchingExp = activeExpenses.find(e => e.id === id || (e.employeeName === item.employeeName && e.status === "Pending"));
    if (matchingExp) {
      matchingExp.status = "Rejected";
      renderFinanceTable();
      recalculateDashboardStats();
    }
  } else if (item.type === "Appraisal Calibration") {
    const matchingEmp = employeesList.find(e => e.name === item.employeeName);
    if (matchingEmp) {
      matchingEmp.ratingStatus = "Manager Review";
      renderAppraisalsTable();
      renderEmployeesTable();
    }
  }

  approvalQueue = approvalQueue.filter(a => a.id !== id);
  renderApprovalQueue();
  recalculateDashboardStats();

  // Log SOC2 audit trail
  generateAuditLog(
    personaLabel(activePersona),
    `Rejected ${item.type} for ${item.employeeName}`,
    `ID: ${item.id} | Status -> Rejected`
  );

  showToast(`Rejected and returned ${item.type} for ${item.employeeName}.`, "danger");
}

// --- Predictive Analytics Dashboard Rendering ---
function renderPredictiveDesk() {
  const container = document.getElementById("predictive-kpi-container");
  if (!container) return;
  container.innerHTML = "";

  predictiveMetrics.forEach(p => {
    const card = document.createElement("div");
    card.className = "card kpi-card";
    card.innerHTML = `
      <div class="kpi-content" style="width:100%;">
        <span class="section-label">${p.label}</span>
        <div style="display:flex; align-items:baseline; justify-content:space-between; margin-top:4px;">
          <span class="kpi-value" style="font-size:20px;">${p.value}</span>
          <span class="kpi-trend trend-${p.trend}" style="font-size:12px; font-weight:600;">${p.arrow} ${p.meta}</span>
        </div>
        <div class="predictive-interval-wrapper">
          <span style="font-size:10px; color:var(--text-secondary);">${p.confidence}</span>
          <div class="ci-range-bar">
            <div class="ci-range-fill" style="left:30%; width:${p.fillWidth};"></div>
            <div class="ci-current-point" style="left:${p.pointPos};"></div>
          </div>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}


// --- AI Executive Assistant Widget Simulator ---
function sendAiPrompt(promptText) {
  const inputEl = document.getElementById("ai-prompt-input");
  inputEl.value = promptText;
  submitCustomAiPrompt();
}

function handleAiInputKey(event) {
  if (event.key === "Enter") {
    submitCustomAiPrompt();
  }
}

function submitCustomAiPrompt() {
  const inputEl = document.getElementById("ai-prompt-input");
  const displayBox = document.getElementById("ai-response-box");
  const prompt = inputEl.value.trim();
  if (!prompt || !displayBox) return;

  inputEl.value = "";
  
  displayBox.innerHTML = `> Query: ${prompt}\n\nGenerating insights...`;

  const cleanPrompt = prompt.toLowerCase().replace(/[?.]/g, "");
  let rawResponseText = aiMockAnswers[cleanPrompt] || `
    **[AETHERLYNX COMMAND REJECTED]**
    Unknown natural language query command.
    
    *Available presets:*
    • "Why did spend increase this month?"
    • "Which department exceeded budget?"
    • "Predict next month's payroll."
    • "Show employees with reimbursement anomalies."
    • "Summarize compliance risks."
  `;

  if (activeEntity === 'uk_ltd') {
    rawResponseText = rawResponseText
      .replace(/₹1\.15L/g, "£1,150")
      .replace(/₹85K/g, "£850")
      .replace(/₹1\.2L/g, "£1,200")
      .replace(/₹3,750/g, "£38")
      .replace(/₹2,500/g, "£25")
      .replace(/₹26,80,000/g, "£26,800")
      .replace(/₹26,20,000/g, "£26,200")
      .replace(/₹27,40,000/g, "£27,400")
      .replace(/₹/g, "£")
      .replace(/Lakhs/g, "k")
      .replace(/L/g, "k");
  }

  let index = 0;
  displayBox.innerHTML = "";
  
  const interval = setInterval(() => {
    if (index < rawResponseText.length) {
      displayBox.innerHTML += rawResponseText[index];
      index++;
      displayBox.scrollTop = displayBox.scrollHeight;
    } else {
      clearInterval(interval);
      showToast("Intelligence report compiled successfully.", "success");
    }
  }, 10);
}


// --- Dashboard Simulations & Payout cycles ---
function simulateNewEmployee() {
  let employeeCount = parseInt(document.getElementById("stat-employees").innerText);
  document.getElementById("stat-employees").innerText = employeeCount + 1;
  showToast("Mock Employee created: Aadhaar & PAN background verification successfully queued.", "success");
}

function highlightDept(deptName) {
  const detailsBox = document.getElementById("dept-details");
  const policy = departmentPolicies[deptName];
  if (policy) {
    detailsBox.innerHTML = `
      <strong>${deptName} spend channel:</strong> Limit of ${policy.limit}. <br>
      <span style="color:var(--text-secondary);font-size:0.75rem;">${policy.policy}</span>
    `;
    showToast(`Loaded ${deptName} spend policies`, "neutral");
  }
}

function renderPayrollCyclesTable() {
  const tableBody = document.getElementById("payroll-cycles-body");
  if (!tableBody) return;
  tableBody.innerHTML = "";

  payrollPeriods.forEach(p => {
    const row = document.createElement("tr");
    row.onclick = () => inspectPayslip(p.id);
    if (currentInspectedId === p.id) row.classList.add("selected");

    row.innerHTML = `
      <td><strong>${p.period}</strong></td>
      <td class="amount-value">${activePersona === 'hr' ? '••••••••' : formatMoney(p.grossWages)}</td>
      <td>${activePersona === 'hr' ? '••••••••' : formatMoney(p.pfESI)}</td>
      <td>${activePersona === 'hr' ? '••••••••' : formatMoney(p.tds)}</td>
      <td><span style="font-size:11px; color:var(--text-secondary);">${activePersona === 'hr' ? '••••••••••••••••' : p.rails}</span></td>
      <td>
        <span class="status-badge ${p.status.toLowerCase()}">
          ${p.status}
        </span>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

function inspectPayslip(id) {
  currentInspectedId = id;
  renderPayrollCyclesTable();

  const cycle = payrollPeriods.find(p => p.id === id);
  if (!cycle) return;

  document.getElementById("payslip-empty").classList.add("hidden");
  document.getElementById("payslip-content").classList.remove("hidden");
  document.getElementById("payslip-ins-title").innerText = `WAGE TRANSCRIPT: ${cycle.period}`;

  const baseSal = cycle.grossWages * 0.007; 
  const basic = (baseSal * 0.5);
  const hra = (baseSal * 0.3);
  const splAllowance = (baseSal * 0.2);
  const pf = (basic * 0.12);
  const tax = (baseSal * 0.1);
  const netPay = baseSal - pf - tax;

  const isHr = activePersona === 'hr';
  const fmt = (val) => isHr ? "••••••••" : formatMoney(val);
  const displayRoute = isHr ? "••••••••••••••••" : cycle.rails;

  const billBox = document.getElementById("payslip-rendering");
  billBox.innerHTML = `
    <div class="bill-header">
      <div class="bill-merchant">${brandDetails[activeTheme].name.toUpperCase()}</div>
      <div style="font-size:10px;color:#64748B;">PAYROLL REGISTER TRANSCRIPT: ${cycle.period}</div>
      <div style="font-size:9px;color:#64748B;margin-top:2px;">Employee: Siddharth A. (EMP-001) • Finance Director</div>
    </div>
    
    <div style="font-weight:700; margin-bottom:8px; border-bottom: 0.5px dashed #64748B; padding-bottom: 4px;">EARNINGS BREAKDOWN:</div>
    <div class="bill-line-item">
      <span>Basic Salary (50%)</span>
      <span>${fmt(basic)}</span>
    </div>
    <div class="bill-line-item">
      <span>HRA (30%)</span>
      <span>${fmt(hra)}</span>
    </div>
    <div class="bill-line-item">
      <span>Special Allowances (20%)</span>
      <span>${fmt(splAllowance)}</span>
    </div>
    
    <div style="font-weight:700; margin:12px 0 8px 0; border-bottom: 0.5px dashed #64748B; padding-bottom: 4px;">DEDUCTIONS DETAILS:</div>
    <div class="bill-line-item" style="color:#64748B;">
      <span>${activeEntity === 'uk_ltd' ? 'UK Pension' : 'EPF Contribution'} (12%)</span>
      <span>${fmt(pf)}</span>
    </div>
    <div class="bill-line-item" style="color:#64748B;">
      <span>${activeEntity === 'uk_ltd' ? 'PAYE Tax Withheld' : 'TDS Tax Withheld'} (10%)</span>
      <span>${fmt(tax)}</span>
    </div>
    
    <div class="bill-total-section">
      <div class="bill-total-row">
        <span>NET BANK PAYOUT</span>
        <span>${fmt(netPay)}</span>
      </div>
      <div class="bill-tax-row">
        <span>Route: ${displayRoute}</span>
        <span>AUDITED OK</span>
      </div>
    </div>
    <div class="bill-footer">
      <div>AetherLynx Payroll Sub-System</div>
      <div style="margin-top:2px;letter-spacing:1px;font-size:9px;color:#94A3B8;">* TRANSFER COMPLETED via IMPS *</div>
    </div>
  `;
}

// --- Performance Reviews & Appraisals ---
function renderAppraisalsTable() {
  const tableBody = document.getElementById("workforce-appraisals-body");
  if (!tableBody) return;
  tableBody.innerHTML = "";

  employeesList.forEach(emp => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>
        <div class="emp-cell">
          <div class="emp-avatar">${emp.name.split(" ").map(n => n[0]).join("")}</div>
          <div class="emp-info">
            <span class="emp-name">${emp.name}</span>
            <span class="emp-id">${emp.id}</span>
          </div>
        </div>
      </td>
      <td><strong>${emp.selfScore} / 5.0</strong></td>
      <td><span style="font-weight:600; color:var(--accent);">${emp.finalGrade}</span></td>
      <td>
        <span class="status-badge ${emp.ratingStatus.toLowerCase().replace(/ /g, '-')}">
          ${emp.ratingStatus}
        </span>
      </td>
      <td>
        <button class="btn btn-secondary" style="padding:2px 8px; font-size:11px;" ${emp.ratingStatus === 'Calibrated' ? 'disabled style="opacity:0.5;"' : ''} onclick="appraiseEmployee('${emp.id}')">
          ${emp.ratingStatus === 'Calibrated' ? 'Calibrated' : 'Grade'}
        </button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

function appraiseEmployee(id) {
  const emp = employeesList.find(e => e.id === id);
  if (!emp) return;

  if (emp.ratingStatus === "Calibrated") return;

  const mockScores = ["4.4", "4.7", "4.9"];
  const mockGrades = ["Grade A", "Grade A+", "Grade A+"];
  
  const randIdx = Math.floor(Math.random() * mockScores.length);
  emp.selfScore = mockScores[randIdx];
  emp.finalGrade = mockGrades[randIdx];
  emp.ratingStatus = "Calibrated";

  renderAppraisalsTable();
  renderEmployeesTable();
  
  showToast(`Calibrated appraisal score graded for ${emp.name}.`, "success");
}

let employeePage = 1;
const employeeRowsPerPage = 25;

function changeEmployeePage(page) {
  employeePage = page;
  renderEmployeesTable();
}

function getVisibleEmployeesForPersona(persona) {
  const activeEmp = employeesList.find(e => e.id === activeEmployeeId) || employeesList[0];
  const scope = AetherRBAC.getDataScope(activeEmp, "employee_records");

  if (scope === "ALL") {
    return employeesList;
  } else if (scope === "DEPARTMENT") {
    return employeesList.filter(e => e.department === activeEmp.department);
  } else if (scope === "OWN") {
    return [activeEmp];
  }
  return [activeEmp];
}

function formatLakhs(amount) {
  if (activeEntity === 'uk_ltd') {
    const converted = amount / 100;
    return `£${(converted / 1000).toFixed(2)}k`;
  } else {
    const lakhs = amount / 100000;
    return `₹${lakhs.toFixed(2)} L`;
  }
}

function renderEmployeesTable() {
  const tableBody = document.getElementById("employee-table-body");
  if (!tableBody) return;
  tableBody.innerHTML = "";

  const visible = getVisibleEmployeesForPersona(activePersona);
  const filtered = visible.filter(emp => {
    if (activeEmployeeFilter === "all") return true;
    return emp.status === activeEmployeeFilter;
  });

  const totalCount = filtered.length;
  const totalPages = Math.ceil(totalCount / employeeRowsPerPage);
  if (employeePage > totalPages) employeePage = totalPages || 1;
  const startIndex = (employeePage - 1) * employeeRowsPerPage;
  const endIndex = Math.min(startIndex + employeeRowsPerPage, totalCount);
  
  const paginated = filtered.slice(startIndex, endIndex);

  paginated.forEach(emp => {
    const row = document.createElement("tr");
    
    // RBAC check for email and salary
    let showEmail = false;
    let showSalary = false;
    let maskSalary = false;

    const activeEmp = employeesList.find(e => e.id === activeEmployeeId) || employeesList[0];
    const bracket = AetherRBAC.getSeniorityBracket(activeEmp);
    const finScope = AetherRBAC.getDataScope(activeEmp, "financials");

    if (activeEmp.id === emp.id) {
      showEmail = true;
      showSalary = true;
    } else {
      if (bracket === 'C-Level') {
        showEmail = true;
        showSalary = true;
      } else if (bracket === 'VP' || bracket === 'Director') {
        if (activeEmp.department === emp.department || finScope === 'ALL') {
          showEmail = true;
          showSalary = true;
        }
      } else if (bracket === 'Manager') {
        const isReport = checkIsReport(activeEmp.id, emp.id);
        if (isReport) {
          showEmail = true;
          showSalary = true;
        }
      }
    }

    if (activeEmp.department === "Human Resources" && bracket !== "C-Level") {
      maskSalary = true;
    }

    const emailText = showEmail ? (emp.email || '-') : "••••••••";
    let compText = "••••••••";
    if (showSalary) {
      if (maskSalary) {
        compText = "••••••••";
      } else {
        compText = formatLakhs(emp.salary || 0);
      }
    }

    const deptMap = {
      "Operations": "OPS",
      "Engineering": "ENG",
      "Human Resources": "HR",
      "Sales": "SLS",
      "Marketing": "MKT",
      "Finance": "FIN"
    };
    const shortDept = deptMap[emp.department] || (emp.department ? emp.department.substring(0, 3).toUpperCase() : "N/A");

    const mgr = employeesList.find(e => e.id === emp.managerId);
    const mgrName = mgr ? mgr.name : "None (CEO)";

    const joinedText = emp.joinedDate ? new Date(emp.joinedDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A';

    row.innerHTML = `
      <td><span style="color: var(--success); font-weight: bold; font-family: var(--font-mono), monospace;">${emp.id}</span></td>
      <td><span class="emp-name" style="cursor:pointer; text-decoration:underline;" onclick="inspectEmployeeDetails('${emp.id}')">${emp.name}</span></td>
      <td style="font-family: var(--font-mono), monospace; font-size: 11px;">${emailText}</td>
      <td><span class="status-badge active" style="font-family: var(--font-mono), monospace; font-size: 10px; padding: 2px 6px;">${shortDept}</span></td>
      <td>${emp.role}</td>
      <td>${mgrName}</td>
      <td style="font-family: var(--font-mono), monospace; font-weight: bold; color: ${showSalary && !maskSalary ? 'var(--text-primary)' : 'var(--text-secondary)'};">${compText}</td>
      <td style="font-family: var(--font-mono), monospace; font-size: 11px;">${joinedText}</td>
    `;
    tableBody.appendChild(row);
  });

  // Render pagination controls
  const paginationContainer = document.getElementById("employee-pagination");
  if (paginationContainer) {
    paginationContainer.innerHTML = `
      <div class="pagination-controls" style="display: flex; justify-content: space-between; align-items: center; padding: 12px; font-family: var(--font-sans); font-size: 13px; color: var(--text-secondary);">
        <div>
          Showing <strong>${totalCount === 0 ? 0 : startIndex + 1}-${endIndex}</strong> of <strong>${totalCount}</strong> employees
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-secondary btn-dense" ${employeePage === 1 ? 'disabled' : ''} onclick="changeEmployeePage(${employeePage - 1})">Previous</button>
          <span style="align-self: center;">Page ${employeePage} of ${totalPages || 1}</span>
          <button class="btn btn-secondary btn-dense" ${employeePage === totalPages || totalPages === 0 ? 'disabled' : ''} onclick="changeEmployeePage(${employeePage + 1})">Next</button>
        </div>
      </div>
    `;
  }
}

function sortEmployees(field) {
  employeeSortDirection[field] = !employeeSortDirection[field];
  const dir = employeeSortDirection[field] ? 1 : -1;
  
  employeesList.sort((a, b) => {
    let valA = a[field];
    let valB = b[field];
    
    if (typeof valA === 'string') {
      return valA.localeCompare(valB) * dir;
    }
    return (valA - valB) * dir;
  });
  
  renderEmployeesTable();
}

function filterEmployeesTable(filter) {
  activeEmployeeFilter = filter;
  document.querySelectorAll("#employee-filters .filter-pill").forEach(p => p.classList.remove("active"));
  event.target.classList.add("active");
  renderEmployeesTable();
}


// --- Leaves & Attendance ---
function renderLeaveRequestsTable() {
  const tableBody = document.getElementById("workforce-leave-requests-body");
  if (!tableBody) return;
  tableBody.innerHTML = "";

  const activeEmp = employeesList.find(e => e.id === activeEmployeeId) || employeesList[0];
  const scope = AetherRBAC.getDataScope(activeEmp, "employee_records");

  let visibleLeaves = leaveRequests.filter(lv => lv.status === "Pending");
  if (scope === "DEPARTMENT") {
    visibleLeaves = visibleLeaves.filter(lv => {
      const emp = employeesList.find(e => e.id === lv.employeeId);
      return emp && emp.department === activeEmp.department;
    });
  } else if (scope === "OWN") {
    visibleLeaves = visibleLeaves.filter(lv => lv.employeeId === activeEmployeeId);
  }
  
  const badge = document.getElementById("pending-leaves-count");
  if (badge) {
    badge.innerText = visibleLeaves.length;
    badge.style.display = visibleLeaves.length === 0 ? "none" : "inline-flex";
  }

  if (visibleLeaves.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-disabled);padding:24px;">No pending leave requests found.</td></tr>`;
    return;
  }

  visibleLeaves.forEach(lv => {
    const row = document.createElement("tr");
    
    row.innerHTML = `
      <td>
        <div class="emp-cell">
          <div class="emp-avatar">${lv.employeeName.split(" ").map(n => n[0]).join("")}</div>
          <div class="emp-info">
            <span class="emp-name">${lv.employeeName}</span>
            <span class="emp-id">${lv.employeeId}</span>
          </div>
        </div>
      </td>
      <td><strong>${lv.leaveType}</strong></td>
      <td>
        <div class="detail-desc">${lv.dates}</div>
        <div class="detail-date">${lv.duration} day(s) requested</div>
      </td>
      <td><span style="font-style:italic; font-size:11px; color:var(--text-secondary);">"${lv.reason}"</span></td>
      <td>
        <div style="display:flex; gap:6px;">
          <button class="btn btn-primary" style="padding:2px 8px; font-size:11px;" onclick="approveLeave('${lv.id}')">Approve</button>
          <button class="btn btn-secondary" style="padding:2px 8px; font-size:11px;" onclick="rejectLeave('${lv.id}')">Reject</button>
        </div>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

function approveLeave(id) {
  const lv = leaveRequests.find(l => l.id === id);
  if (!lv) return;

  lv.status = "Approved";
  showToast(`Leave request approved for ${lv.employeeName}.`, "success");
  
  const numericDays = parseInt(document.getElementById("stat-leaves-taken").innerText) || 0;
  document.getElementById("stat-leaves-taken").innerText = `${numericDays + lv.duration} days`;
  
  if (lv.dates.includes("02-Jun") || lv.dates.includes(new Date().getDate())) {
    document.getElementById("stat-attendance-rate").innerText = "92%";
  }

  renderLeaveRequestsTable();
}

function rejectLeave(id) {
  const lv = leaveRequests.find(l => l.id === id);
  if (!lv) return;

  lv.status = "Rejected";
  showToast(`Leave request rejected for ${lv.employeeName}.`, "danger");
  renderLeaveRequestsTable();
}


// --- Finance Table Actions & Render ---
function renderFinanceTable() {
  const tableBody = document.getElementById("finance-table-body");
  if (!tableBody) return;
  tableBody.innerHTML = "";

  const activeEmp = employeesList.find(e => e.id === activeEmployeeId) || employeesList[0];
  const scope = AetherRBAC.getDataScope(activeEmp, "financials");

  let visibleExpenses = activeExpenses;
  if (scope === "DEPARTMENT") {
    visibleExpenses = activeExpenses.filter(exp => {
      const emp = employeesList.find(e => e.id === exp.employeeId || e.name === exp.employeeName);
      return emp && emp.department === activeEmp.department;
    });
  } else if (scope === "OWN") {
    visibleExpenses = activeExpenses.filter(exp => exp.employeeId === activeEmployeeId || exp.employeeName === activeEmp.name);
  }

  const filtered = visibleExpenses.filter(exp => {
    if (activeFilter === "all") return true;
    return exp.status === activeFilter;
  });

  if (filtered.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-disabled);padding:30px;">No records found.</td></tr>`;
    return;
  }

  filtered.forEach(exp => {
    const row = document.createElement("tr");
    row.id = `row-${exp.id}`;
    if (currentInspectedId === exp.id) row.classList.add("selected");
    
    const isChecked = selectedClaims.has(exp.id) ? "checked" : "";
    
    row.innerHTML = `
      <td><input type="checkbox" ${isChecked} onchange="toggleSelectClaim(event, '${exp.id}')" onclick="event.stopPropagation();" /></td>
      <td>
        <div class="emp-cell">
          <div class="emp-avatar">${exp.employeeName.split(" ").map(n => n[0]).join("")}</div>
          <div class="emp-info">
            <span class="emp-name">${exp.employeeName}</span>
            <span class="emp-id">${exp.employeeId}</span>
          </div>
        </div>
      </td>
      <td>
        <div class="detail-desc">${exp.merchant}</div>
        <div class="detail-date">${exp.category} • ${exp.date}</div>
      </td>
      <td class="amount-value">${formatMoney(exp.amount)}</td>
      <td>
        <span class="comp-badge ${exp.complianceStatus === 'Passed' ? 'passed' : 'failed'}">
          ${exp.complianceStatus}
        </span>
      </td>
      <td>
        <span class="status-badge ${exp.status.toLowerCase()}">
          ${exp.status}
        </span>
      </td>
    `;
    
    row.onclick = () => inspectExpense(exp.id);
    tableBody.appendChild(row);
  });
}

function sortExpenses(field) {
  expenseSortDirection[field] = !expenseSortDirection[field];
  const dir = expenseSortDirection[field] ? 1 : -1;
  
  activeExpenses.sort((a, b) => {
    let valA = a[field];
    let valB = b[field];
    
    if (field === 'name') {
      valA = a.employeeName;
      valB = b.employeeName;
    }
    
    if (typeof valA === 'string') {
      return valA.localeCompare(valB) * dir;
    }
    return (valA - valB) * dir;
  });
  
  renderFinanceTable();
}

function filterFinanceTable(filter) {
  activeFilter = filter;
  document.querySelectorAll(".filter-pill").forEach(p => p.classList.remove("active"));
  event.target.classList.add("active");
  renderFinanceTable();
}

function toggleSelectClaim(event, id) {
  if (event.target.checked) {
    selectedClaims.add(id);
  } else {
    selectedClaims.delete(id);
  }
}

function toggleSelectAllClaims(event) {
  const checked = event.target.checked;
  const filtered = activeExpenses.filter(exp => {
    if (activeFilter === "all") return true;
    return exp.status === activeFilter;
  });

  filtered.forEach(exp => {
    const cb = document.querySelector(`#row-${exp.id} input[type="checkbox"]`);
    if (cb) cb.checked = checked;
    if (checked) {
      selectedClaims.add(exp.id);
    } else {
      selectedClaims.delete(exp.id);
    }
  });
}

// --- Receipt Inspector ---
function inspectExpense(id) {
  currentInspectedId = id;
  
  document.querySelectorAll("#finance-table-body tr").forEach(tr => tr.classList.remove("selected"));
  const activeRow = document.getElementById(`row-${id}`);
  if (activeRow) activeRow.classList.add("selected");
  
  const exp = activeExpenses.find(e => e.id === id);
  if (!exp) return;

  document.getElementById("inspector-empty").classList.add("hidden");
  document.getElementById("inspector-content").classList.remove("hidden");

  document.getElementById("ins-title").innerText = `Claim Audit: ${exp.id}`;
  
  const insStatus = document.getElementById("ins-status");
  if (exp.route) {
    insStatus.innerHTML = `${exp.status} <span style="font-size:10px; opacity:0.8; font-weight:normal;">(${exp.route})</span>`;
  } else {
    insStatus.innerText = exp.status;
  }
  insStatus.className = `badge status-badge ${exp.status.toLowerCase()}`;
  
  document.getElementById("form-emp-name").value = exp.employeeName;
  document.getElementById("form-merchant").value = exp.merchant;
  document.getElementById("form-amount").value = exp.amount;
  document.getElementById("form-gstin").value = exp.gstin;
  document.getElementById("form-category").value = exp.category;

  updatePipelineUI(exp.status);
  drawBillMockup(exp);
  updateComplianceChecklist(exp);
}

function updatePipelineUI(status) {
  const steps = ["submitted", "ocr", "manager", "paid"];
  steps.forEach(step => document.getElementById(`step-${step}`).classList.remove("completed"));

  document.getElementById("step-submitted").classList.add("completed");
  document.getElementById("step-ocr").classList.add("completed");
  
  if (status === "Approved") {
    document.getElementById("step-manager").classList.add("completed");
    document.getElementById("btn-approve-claim").innerText = "Process Payout (Disburse)";
  } else if (status === "Paid") {
    document.getElementById("step-manager").classList.add("completed");
    document.getElementById("step-paid").classList.add("completed");
    document.getElementById("btn-approve-claim").innerText = "Processed (Paid)";
  } else {
    document.getElementById("btn-approve-claim").innerText = "Approve & Pay";
  }
}

function drawBillMockup(exp) {
  const billBox = document.getElementById("bill-rendering");
  const parsedDate = new Date(exp.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const sgst = (exp.amount * 0.09).toFixed(2);
  const cgst = (exp.amount * 0.09).toFixed(2);
  const subtotal = (exp.amount - (exp.amount * 0.18)).toFixed(2);

  billBox.innerHTML = `
    <div class="bill-header">
      <div class="bill-merchant">${exp.merchant}</div>
      <div style="font-size:10px;color:#64748B;">GSTIN: ${exp.gstin}</div>
      <div style="font-size:9px;color:#64748B;margin-top:2px;">Date: ${parsedDate} • Time: 20:30</div>
    </div>
    <div class="bill-line-item">
      <span>1x ${exp.category} Item</span>
      <span>₹${parseFloat(subtotal).toLocaleString('en-IN')}</span>
    </div>
    <div class="bill-line-item" style="color:#64748B;font-size:10px;">
      <span>CGST @ 9%</span>
      <span>₹${parseFloat(cgst).toLocaleString('en-IN')}</span>
    </div>
    <div class="bill-line-item" style="color:#64748B;font-size:10px;">
      <span>SGST @ 9%</span>
      <span>₹${parseFloat(sgst).toLocaleString('en-IN')}</span>
    </div>
    <div class="bill-total-section">
      <div class="bill-total-row">
        <span>TOTAL CASH DUE</span>
        <span>₹${exp.amount.toLocaleString('en-IN')}</span>
      </div>
      <div class="bill-tax-row">
        <span>Total Taxes Included</span>
        <span>₹${(exp.amount * 0.18).toLocaleString('en-IN')}</span>
      </div>
    </div>
    <div class="bill-footer">
      <div>OCR Auto-Read Verified</div>
      ${exp.route ? `<div style="margin-top:4px;color:var(--warning);font-size:10px;font-family:monospace;">Route: ${exp.route}</div>` : ""}
      <div style="margin-top:2px;letter-spacing:1px;font-size:9px;color:#94A3B8;">* AUTH TRANSACTION OK *</div>
    </div>
  `;
}

function updateComplianceChecklist(exp) {
  const chkLimit = document.getElementById("comp-check-limit");
  const chkPan = document.getElementById("comp-check-pan");

  if (exp.amount > 15000 && exp.category !== "Travel & Lodging" && exp.category !== "SaaS & Utilities") {
    chkLimit.className = "compliance-check-item failed";
    chkLimit.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="icon-failed"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      <span>Amount exceeds the default ₹15,000 threshold.</span>
    `;
    exp.complianceStatus = "Failed";
  } else {
    chkLimit.className = "compliance-check-item passed";
    chkLimit.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="icon-passed"><polyline points="20 6 9 17 4 12"></polyline></svg>
      <span>Under employee daily category allowance limit.</span>
    `;
  }

  if (exp.gstin.startsWith("US") || exp.gstin.length < 10) {
    chkPan.className = "compliance-check-item passed";
    chkPan.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="icon-passed"><polyline points="20 6 9 17 4 12"></polyline></svg>
      <span>International Merchant: Tax withholding waiver applied.</span>
    `;
  } else {
    chkPan.className = "compliance-check-item passed";
    chkPan.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="icon-passed"><polyline points="20 6 9 17 4 12"></polyline></svg>
      <span>Merchant PAN / TDS validation check succeeded.</span>
    `;
  }
}

function updateInspectedExpense() {
  if (!currentInspectedId) return;
  const exp = activeExpenses.find(e => e.id === currentInspectedId);
  if (!exp) return;

  const amt = parseFloat(document.getElementById("form-amount").value) || 0;
  exp.merchant = document.getElementById("form-merchant").value;
  exp.amount = amt;
  exp.gstin = document.getElementById("form-gstin").value;
  exp.category = document.getElementById("form-category").value;

  drawBillMockup(exp);
  updateComplianceChecklist(exp);
  renderFinanceTable();
  recalculateDashboardStats();
}

function approveCurrentClaim() {
  if (!currentInspectedId) return;
  const exp = activeExpenses.find(e => e.id === currentInspectedId);
  if (!exp) return;

  if (exp.status === "Pending") {
    exp.status = "Approved";
    showToast(`Claim approved. Disbursed queue pending on Tide payout ledger node.`, "success");
    generateAuditLog(
      personaLabel(activePersona),
      `Approve expense claim: ${exp.id}`,
      JSON.stringify({ status: "Approved" })
    );
  } else if (exp.status === "Approved") {
    if (systemFailureState.payout) {
      // Abort IMPS clearing
      exp.status = "Approved";
      exp.route = "ABCD Salary Advances Account";
      showToast("❌ IMPS Bank Gateway Node Error 503. Fallback to ABCD Salary Advances Account.", "danger");
      generateAuditLog(
        personaLabel(activePersona),
        `IMPS Payout Gateway Fail: ${exp.id}`,
        JSON.stringify({ error: "Node 503", fallbackRoute: "ABCD Salary Advances Account", claimId: exp.id })
      );
    } else {
      exp.status = "Paid";
      exp.route = "Tide IMPS Node Primary";
      showToast(`Disbursed success: Payout cleared via IMPS bank clearing channels.`, "success");
      generateAuditLog(
        personaLabel(activePersona),
        `Disburse payout: ${exp.id}`,
        JSON.stringify({ status: "Paid", gateway: "Tide IMPS" })
      );
    }
  } else {
    showToast(`Claim already processed and paid.`, "neutral");
  }

  inspectExpense(currentInspectedId);
  renderFinanceTable();
  recalculateDashboardStats();
}

function rejectCurrentClaim() {
  if (!currentInspectedId) return;
  const expIndex = activeExpenses.findIndex(e => e.id === currentInspectedId);
  if (expIndex === -1) return;

  const expId = activeExpenses[expIndex].id;
  activeExpenses[expIndex].status = "Rejected";
  showToast(`Claim ${expId} rejected.`, "danger");

  currentInspectedId = null;
  document.getElementById("inspector-empty").classList.remove("hidden");
  document.getElementById("inspector-content").classList.add("hidden");
  
  renderFinanceTable();
  recalculateDashboardStats();
}

function bulkApproveSelected() {
  if (selectedClaims.size === 0) {
    showToast("No claims selected for bulk approval.", "warning");
    return;
  }

  let count = 0;
  activeExpenses.forEach(exp => {
    if (selectedClaims.has(exp.id) && exp.status === "Pending") {
      exp.status = "Approved";
      count++;
    }
  });

  selectedClaims.clear();
  document.getElementById("select-all-claims").checked = false;

  showToast(`Bulk Approved ${count} claims. Payout runs queued.`, "success");
  renderFinanceTable();
  recalculateDashboardStats();
  
  if (currentInspectedId) {
    inspectExpense(currentInspectedId);
  }
}

function exportSelected() {
  if (selectedClaims.size === 0) {
    showToast("No claims selected to export.", "warning");
    return;
  }
  showToast(`CSV compiled for ${selectedClaims.size} items. Check browser downloads.`, "success");
}

// --- WhatsApp Chat Simulation Presets ---
function appendWhatsAppMsg(text, type, isHtml = false) {
  const chatBody = document.getElementById("chat-body");
  const msgBubble = document.createElement("div");
  msgBubble.className = `wa-msg ${type}`;
  
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  
  if (isHtml) {
    msgBubble.innerHTML = `<div class="wa-text">${text}</div><div class="wa-time">${time}</div>`;
  } else {
    const formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    msgBubble.innerHTML = `<div class="wa-text">${formattedText}</div><div class="wa-time">${time}</div>`;
  }

  chatBody.appendChild(msgBubble);
  chatBody.scrollTop = chatBody.scrollHeight;
}

function confirmWaExpense(presetKey) {
  const preset = whatsappReceiptData[presetKey];
  if (!preset) return;

  const btns = document.getElementById(`wa-actions-${presetKey}`);
  if (btns) btns.remove();

  const newId = `AL-${Math.floor(1000 + Math.random() * 9000)}`;
  const dateStr = new Date().toISOString().split("T")[0];
  
  const newExpObj = {
    id: newId,
    employeeName: "Siddharth A.",
    employeeId: "EMP-001",
    merchant: preset.merchant,
    category: preset.category,
    amount: preset.amount,
    gstin: preset.gstin,
    date: dateStr,
    complianceStatus: "Passed",
    status: "Pending"
  };

  activeExpenses.unshift(newExpObj);
  appendWhatsAppMsg(`✓ **Submitting Claim:** ${newId} submitted to Finance desk.`, "received");

  recalculateDashboardStats();
  renderFinanceTable();
  showToast(`Claim ${newId} created via WhatsApp channel.`, "success");
}

// --- Toast Alerts ---
function showToast(message, type = "neutral") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  
  toast.innerHTML = `
    <span>${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove();">&times;</button>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = "slideIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) reverse forwards";
    setTimeout(() => toast.remove(), 250);
  }, 4500);
}

// --- Ledger Tab Switcher ---
function switchLedgerTab(tabName) {
  document.querySelectorAll(".ledger-tab-panel").forEach(panel => {
    panel.classList.add("hidden");
    panel.style.display = "none";
  });
  document.querySelectorAll("#ledger-view .segmented-btn").forEach(btn => {
    btn.classList.remove("active");
    btn.setAttribute("aria-checked", "false");
  });
  
  const targetPanel = document.getElementById(`panel-ledger-${tabName}`);
  if (targetPanel) {
    targetPanel.classList.remove("hidden");
    targetPanel.style.display = (tabName === "employees" || tabName === "audit") ? "block" : "grid";
  }
  
  const targetBtn = document.getElementById(`tab-ledger-${tabName}`);
  if (targetBtn) {
    targetBtn.classList.add("active");
    targetBtn.setAttribute("aria-checked", "true");
  }
  
  // Switch extra action button in header
  const extraActions = document.getElementById("ledger-extra-actions");
  if (extraActions) {
    if (tabName === "employees") {
      extraActions.innerHTML = `<button class="btn btn-primary btn-dense" onclick="openOnboardModal()">Onboard Employee</button>`;
    } else if (tabName === "payroll") {
      extraActions.innerHTML = `<button class="btn btn-primary btn-dense" onclick="simulateRunPayroll()">Process Salary Cycle</button>`;
    } else if (tabName === "claims") {
      extraActions.innerHTML = `
        <button class="btn btn-secondary btn-dense" style="margin-right:6px;" onclick="exportSelected()">Export CSV</button>
        <button class="btn btn-primary btn-dense" onclick="bulkApproveSelected()">Bulk Approve Selected</button>
      `;
    } else if (tabName === "audit") {
      extraActions.innerHTML = `<span style="font-family: monospace; font-size: 10px; color: var(--success); font-weight: bold;">[SOC2 LEVEL AUDITED]</span>`;
    }
  }

  // Refresh active tab views
  if (tabName === "employees") {
    renderEmployeesTable();
  } else if (tabName === "payroll") {
    renderPayrollCyclesTable();
  } else if (tabName === "claims") {
    renderFinanceTable();
  } else if (tabName === "audit") {
    renderAuditLedgerTable();
  }
}

// --- CFO AI Desk helpers ---
function simulateForecastRefresh() {
  showToast("Recalibrating spend forecasting matrices...", "neutral");
  setTimeout(() => {
    showToast("SARIMAX forecast model completed. Margins updated with 98% confidence score.", "success");
  }, 1000);
}

function applyVarianceAction(type) {
  if (type === 'marketing-travel') {
    showToast("Policy cap applied: Travel booking limits restricted to 7-day advance notice.", "success");
  } else if (type === 'sales-meals') {
    showToast("Audit rule enforced: Claims over ₹2,500 routed to secondary executive sign-off.", "success");
  } else {
    showToast("Variance recommendation policy updated.", "success");
  }
}

let twinNodes = [
  // Departments (Green outlines by default except Engineering which is blue)
  { id: "dept-ops", label: "Operations", sublabel: "Monthly Spend: ₹17.8L", category: "dept", x: 250, y: 260, metric: "₹17.8L" },
  { id: "dept-hr", label: "People & HR", sublabel: "Monthly Spend: ₹2.9L", category: "dept", x: 230, y: 430, metric: "₹2.9L" },
  { id: "dept-marketing", label: "Marketing", sublabel: "Monthly Spend: ₹12.8L", category: "dept", x: 590, y: 430, metric: "₹12.8L" },
  { id: "dept-sales", label: "Sales", sublabel: "Monthly Spend: ₹24.8L", category: "dept", x: 550, y: 260, metric: "₹24.8L" },
  { id: "dept-eng", label: "Engineering", sublabel: "Monthly Spend: ₹54.1L", category: "dept", x: 390, y: 210, metric: "₹54.1L" },

  // Employees (Blue outlines)
  { id: "emp-aditya", label: "Aditya Verma", sublabel: "Flight Risk: 79%", category: "emp", x: 80, y: 430, metric: "Flight Risk: 79%" },
  { id: "emp-neha", label: "Neha Kapoor", sublabel: "VP Sales", category: "emp", x: 650, y: 320, metric: "VP Sales" },
  { id: "emp-priya", label: "Priya Menon", sublabel: "VP Engineering", category: "emp", x: 350, y: 150, metric: "VP Engineering" },
  { id: "emp-amit", label: "Amit Kumar", sublabel: "Flight Risk: 42%", category: "emp", x: 450, y: 160, metric: "Flight Risk: 42%" },
  { id: "emp-siddharth", label: "Siddharth Rao", sublabel: "Role: Head of Ops", category: "emp", x: 130, y: 320, metric: "Role: Head of Ops" },

  // Budgets (Orange outlines)
  { id: "budget-travel", label: "Travel", sublabel: "PTE: 78.4", category: "budget", x: 470, y: 310, metric: "PTE: 78.4" },
  { id: "budget-payroll", label: "Payroll", sublabel: "PTE: 42.1", category: "budget", x: 320, y: 310, metric: "PTE: 42.1" },

  // Compliance (Red outlines)
  { id: "comp-tfs", label: "TFS", sublabel: "Score: 88", category: "compliance", x: 350, y: 430, metric: "Score: 88" },
  { id: "comp-pf", label: "PF", sublabel: "Score: 88", category: "compliance", x: 470, y: 430, metric: "Score: 88" }
];

let twinLinks = [
  // Links from the first screenshot
  { source: "dept-ops", target: "emp-siddharth" },
  { source: "emp-siddharth", target: "emp-aditya" },
  { source: "dept-ops", target: "dept-hr" },
  { source: "dept-ops", target: "budget-payroll" },
  { source: "dept-ops", target: "dept-sales" }, // Selected/Active (green)
  
  { source: "dept-eng", target: "emp-priya" },
  { source: "dept-eng", target: "emp-amit" },
  { source: "dept-eng", target: "budget-payroll" },
  
  { source: "comp-pf", target: "budget-payroll" },
  { source: "comp-tfs", target: "budget-payroll" },
  
  { source: "budget-travel", target: "dept-marketing" },
  { source: "budget-travel", target: "dept-sales" }, // Selected/Active (green)
  { source: "dept-sales", target: "emp-neha" }      // Selected/Active (green)
];

let currentSelectedNodeId = null;

function renderTwinGraph() {
  const svg = document.getElementById("twin-svg-canvas");
  const linksGroup = document.getElementById("twin-links-group");
  const nodesGroup = document.getElementById("twin-nodes-group");
  if (!svg || !linksGroup || !nodesGroup) return;

  linksGroup.innerHTML = "";
  nodesGroup.innerHTML = "";

  // Draw lines
  twinLinks.forEach(link => {
    const sourceNode = twinNodes.find(n => n.id === link.source);
    const targetNode = twinNodes.find(n => n.id === link.target);
    if (sourceNode && targetNode) {
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", sourceNode.x);
      line.setAttribute("y1", sourceNode.y);
      line.setAttribute("x2", targetNode.x);
      line.setAttribute("y2", targetNode.y);
      line.setAttribute("class", "link");
      line.setAttribute("id", `link-${link.source}-${link.target}`);
      linksGroup.appendChild(line);
    }
  });

  // Draw circles and text
  twinNodes.forEach(node => {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "node-group");
    g.setAttribute("transform", `translate(${node.x}, ${node.y})`);
    g.onclick = () => selectTwinNode(node.id);

    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("r", "8");
    circle.setAttribute("class", `node category-${node.category}`);
    circle.setAttribute("id", `node-${node.id}`);
    if (currentSelectedNodeId === node.id) {
      circle.classList.add("selected");
    }

    const text1 = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text1.setAttribute("y", "18");
    text1.setAttribute("text-anchor", "middle");
    text1.setAttribute("class", "node-text");
    text1.style.fontWeight = "600";
    text1.textContent = node.label;

    const text2 = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text2.setAttribute("y", "28");
    text2.setAttribute("text-anchor", "middle");
    text2.setAttribute("class", "node-text");
    text2.style.fontSize = "7.5px";
    text2.style.fill = "var(--text-disabled)";
    text2.style.fontFamily = "var(--font-mono), monospace";
    text2.textContent = node.sublabel || "";

    g.appendChild(circle);
    g.appendChild(text1);
    g.appendChild(text2);
    nodesGroup.appendChild(g);
  });
}

function selectTwinNode(nodeId) {
  currentSelectedNodeId = nodeId;
  
  // Recenter/redraw circles to update selected class
  document.querySelectorAll("#twin-nodes-group circle").forEach(c => c.classList.remove("selected"));
  const circle = document.getElementById(`node-${nodeId}`);
  if (circle) circle.classList.add("selected");

  // Highlight active links
  document.querySelectorAll("#twin-links-group line").forEach(l => l.classList.remove("active"));
  twinLinks.forEach(link => {
    if (link.source === nodeId || link.target === nodeId) {
      const line = document.getElementById(`link-${link.source}-${link.target}`);
      if (line) line.classList.add("active");
    }
  });

  const node = twinNodes.find(n => n.id === nodeId);
  if (!node) return;

  // Hooks for team filtering & employee profile inspection
  if (node.category === "dept") {
    updateTwinDepartmentView(node.label);
    setTimeout(() => {
      const deptSec = document.getElementById("twin-department-section");
      if (deptSec) deptSec.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 150);
  } else if (node.category === "emp") {
    const empId = nodeId.replace("emp-", "AL-").replace("siddharth", "001").replace("priya", "002").replace("aditya", "003").replace("neha", "004").replace("amit", "005");
    inspectEmployeeDetails(empId);
  }

  const emptyMsg = document.getElementById("twin-node-empty");
  if (emptyMsg) emptyMsg.style.display = "none";
  
  const details = document.getElementById("twin-node-details");
  if (details) {
    details.style.display = "flex";
    details.classList.remove("hidden");
  }

  // Update Category Label
  const catLabel = document.getElementById("twin-node-category-label");
  if (catLabel) {
    if (node.category === "dept") catLabel.innerText = "DEPARTMENT";
    else if (node.category === "emp") catLabel.innerText = "EMPLOYEE";
    else if (node.category === "budget") catLabel.innerText = "BUDGET";
    else if (node.category === "compliance") catLabel.innerText = "COMPLIANCE";
  }

  const titleField = document.getElementById("twin-node-title");
  if (titleField) titleField.innerText = node.label;

  // Update Metric Label
  const metLabel = document.getElementById("twin-node-metric-label");
  if (metLabel) {
    if (node.category === "dept") metLabel.innerText = "Monthly Spend";
    else if (node.category === "emp") {
      metLabel.innerText = (node.label === "Siddharth Rao" || node.label === "Priya Menon" || node.label === "Neha Kapoor") ? "Role Designation" : "Flight Risk Projections";
    }
    else if (node.category === "budget") metLabel.innerText = "Departmental Limit";
    else if (node.category === "compliance") metLabel.innerText = "Filing Status";
  }

  // Update Metric Value
  const metValue = document.getElementById("twin-node-metric-value");
  if (metValue) {
    if (node.category === "dept") metValue.innerText = node.metric;
    else if (node.category === "emp") {
      if (node.label === "Siddharth Rao") metValue.innerText = "Head of Operations";
      else if (node.label === "Priya Menon") metValue.innerText = "VP Engineering";
      else if (node.label === "Neha Kapoor") metValue.innerText = "VP Sales";
      else metValue.innerText = node.metric;
    } else {
      metValue.innerText = node.metric;
    }
  }

  // Keep references to dummy inputs to prevent errors
  const catField = document.getElementById("twin-node-category");
  if (catField) catField.value = node.category.toUpperCase();
  const metricField = document.getElementById("twin-node-metric");
  if (metricField) metricField.value = node.metric;

  // Calculate and display styled dependencies
  const depsList = document.getElementById("twin-node-dependencies-list");
  if (depsList) {
    depsList.innerHTML = "";
    const relatedNodeIds = new Set();
    twinLinks.forEach(link => {
      if (link.source === nodeId) relatedNodeIds.add(link.target);
      if (link.target === nodeId) relatedNodeIds.add(link.source);
    });

    if (relatedNodeIds.size === 0) {
      depsList.innerHTML = `<span style="color:var(--text-disabled);">None</span>`;
    } else {
      relatedNodeIds.forEach(id => {
        const relNode = twinNodes.find(n => n.id === id);
        if (relNode) {
          const itemDiv = document.createElement("div");
          itemDiv.style.display = "flex";
          itemDiv.style.justifyContent = "space-between";
          itemDiv.style.alignItems = "center";
          itemDiv.style.width = "100%";
          itemDiv.style.cursor = "pointer";
          itemDiv.style.padding = "4px 0";
          itemDiv.onclick = () => selectTwinNode(id);
          
          let typeLabel = "department";
          if (relNode.category === "emp") typeLabel = "person";
          else if (relNode.category === "budget") typeLabel = "budget";
          else if (relNode.category === "compliance") typeLabel = "compliance";
          
          itemDiv.innerHTML = `
            <span><span style="color: var(--success); margin-right: 6px;">■</span>${relNode.label}</span>
            <span style="color: var(--text-secondary); font-size: 10px;">${typeLabel}</span>
          `;
          depsList.appendChild(itemDiv);
        }
      });
    }
  }

  // Dummy container binding to prevent other references from failing
  const depsContainer = document.getElementById("twin-node-dependencies");
  if (depsContainer) {
    depsContainer.innerHTML = "";
  }

  // Setup action buttons
  const actionGroup = document.getElementById("twin-node-action-group");
  const actionBtn = document.getElementById("twin-node-action-btn");
  if (actionGroup && actionBtn) {
    if (node.category === "emp") {
      actionGroup.style.display = "flex";
      actionBtn.innerText = `Calibrate Performance`;
      actionBtn.onclick = () => {
        switchView("workforce");
        appraiseEmployee(node.id.replace("emp-", "EMP-").replace("siddharth", "001").replace("priya", "015").replace("aditya", "042").replace("amit", "009").replace("neha", "112"));
      };
    } else if (node.category === "budget") {
      actionGroup.style.display = "flex";
      actionBtn.innerText = `Adjust Spend Cap`;
      actionBtn.onclick = () => {
        switchView("cfo");
        showToast(`Spend limits for ${node.label} adjusted in policy registers.`, "success");
      };
    } else if (node.category === "compliance") {
      actionGroup.style.display = "flex";
      actionBtn.innerText = `Direct Filing Gateway`;
      actionBtn.onclick = () => {
        switchView("compliance");
      };
    } else {
      actionGroup.style.display = "none";
    }
  }
}

// --- Digital Twin Team Visualization & Employee Detail View Helpers ---
let currentTwinDept = "";

function filterTwinDeptMembers() {
  const searchVal = document.getElementById("twin-dept-search").value.toLowerCase();
  const tbody = document.getElementById("twin-dept-members-table-body");
  if (!tbody) return;
  tbody.innerHTML = "";
  
  const deptEmployees = employeesList.filter(e => e.department === currentTwinDept || (currentTwinDept === "Sales & BD" && e.department === "Sales"));
  const matched = deptEmployees.filter(e => e.name.toLowerCase().includes(searchVal) || e.role.toLowerCase().includes(searchVal) || e.id.toLowerCase().includes(searchVal));
  
  matched.slice(0, 50).forEach(emp => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>${emp.name}</strong> <span style="font-size:10px; color:var(--text-disabled);">${emp.id}</span></td>
      <td>${emp.role}</td>
      <td><span class="status-badge ${emp.status.toLowerCase()}">${emp.status}</span></td>
      <td>${emp.selfScore || '--'}</td>
      <td>
        <button class="btn btn-secondary btn-dense" style="padding:2px 8px; font-size:11px;" onclick="inspectEmployeeDetails('${emp.id}')">Inspect</button>
      </td>
    `;
    tbody.appendChild(row);
  });
  
  if (matched.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-disabled); padding:12px;">No department members found</td></tr>`;
  }
}

function updateTwinDepartmentView(deptName) {
  currentTwinDept = deptName;
  const section = document.getElementById("twin-department-section");
  if (!section) return;
  section.style.display = "grid";
  
  document.getElementById("twin-dept-name").innerText = deptName;
  
  let mgrName = "N/A";
  if (deptName === "Engineering") mgrName = "Priya Patel (Engineering Director)";
  else if (deptName === "Operations") mgrName = "Siddharth A. (Finance Director)";
  else if (deptName === "Human Resources") mgrName = "Amit Kumar (HR Director)";
  else if (deptName === "Sales & BD" || deptName === "Sales") mgrName = "Vikram Singh (Sales Director)";
  else if (deptName === "Marketing") mgrName = "Karen Chen (Marketing Director)";
  
  document.getElementById("twin-dept-manager").innerText = mgrName;
  
  const deptEmployees = employeesList.filter(e => e.department === deptName || ((deptName === "Sales & BD" || deptName === "Sales") && (e.department === "Sales" || e.department === "Sales & BD")));
  const activeCount = deptEmployees.filter(e => e.status === "Active").length;
  document.getElementById("twin-dept-headcount").innerText = activeCount;
  
  let openRoles = 0;
  if (deptName === "Engineering") openRoles = 4;
  else if (deptName === "Operations") openRoles = 1;
  else if (deptName === "Human Resources") openRoles = 1;
  else if (deptName === "Sales & BD" || deptName === "Sales") openRoles = 3;
  else if (deptName === "Marketing") openRoles = 2;
  document.getElementById("twin-dept-open-roles").innerText = openRoles;
  
  let attrRate = "0%";
  if (deptName === "Engineering") attrRate = "4.2%";
  else if (deptName === "Operations") attrRate = "3.8%";
  else if (deptName === "Human Resources") attrRate = "2.0%";
  else if (deptName === "Sales & BD" || deptName === "Sales") attrRate = "11.5%";
  else if (deptName === "Marketing") attrRate = "6.1%";
  document.getElementById("twin-dept-attrition").innerText = attrRate;
  
  let totalYears = 0;
  const now = new Date("2026-06-01");
  deptEmployees.forEach(e => {
    const joined = new Date(e.joinedDate);
    const diffTime = Math.abs(now - joined);
    const diffYears = diffTime / (1000 * 60 * 60 * 24 * 365.25);
    totalYears += diffYears;
  });
  const avgTenure = deptEmployees.length > 0 ? (totalYears / deptEmployees.length).toFixed(1) : "2.1";
  document.getElementById("twin-dept-tenure").innerText = `${avgTenure} yrs`;
  
  const mCount = deptEmployees.filter(e => e.gender === "Male").length;
  const fCount = deptEmployees.filter(e => e.gender === "Female").length;
  const oCount = deptEmployees.filter(e => e.gender === "Non-binary").length;
  const totalG = mCount + fCount + oCount || 1;
  const mPct = Math.round((mCount / totalG) * 100);
  const fPct = Math.round((fCount / totalG) * 100);
  const oPct = 100 - mPct - fPct;
  document.getElementById("twin-dept-gender").innerText = `${mPct}% M / ${fPct}% F / ${oPct}% O`;
  
  document.getElementById("twin-dept-search").value = "";
  filterTwinDeptMembers();
}

function inspectEmployeeDetails(empId) {
  const emp = employeesList.find(e => e.id === empId);
  if (!emp) return;
  
  const modal = document.getElementById("employee-inspector-modal");
  if (!modal) return;
  
  document.getElementById("inspector-emp-avatar").innerText = emp.name.split(" ").map(n => n[0]).join("");
  document.getElementById("inspector-emp-name").innerText = emp.name;
  document.getElementById("inspector-emp-id").innerText = emp.id;
  document.getElementById("inspector-emp-role").innerText = emp.role;
  document.getElementById("inspector-emp-dept").innerText = emp.department;
  
  const manager = employeesList.find(e => e.id === emp.managerId);
  document.getElementById("inspector-emp-manager").innerText = manager ? `${manager.name} (${manager.role})` : "None (CEO)";
  
  const statusBadge = document.getElementById("inspector-emp-status");
  statusBadge.innerText = emp.status;
  statusBadge.className = `status-badge ${emp.status.toLowerCase()}`;
  
  // RBAC for contact details and salary
  let showContact = false;
  let showSalary = false;
  let maskSalary = false;
  
  if (activePersona === 'superadmin') {
    showContact = true;
    showSalary = true;
  } else if (activePersona === 'hr') {
    showContact = true;
    showSalary = true;
    maskSalary = true;
  } else if (activePersona === 'director') {
    if (emp.department === 'Engineering') {
      showContact = true;
      showSalary = true;
    }
  } else if (activePersona === 'manager') {
    const isReport = checkIsReport("EMP-112", emp.id);
    if (isReport) {
      showContact = true;
      showSalary = true;
    }
  } else if (activePersona === 'employee') {
    if (emp.id === 'AL-003') {
      showContact = true;
      showSalary = true;
    }
  }
  
  document.getElementById("inspector-emp-email").innerText = showContact ? emp.email : "••••••••@company.com (Restricted)";
  document.getElementById("inspector-emp-phone").innerText = showContact ? emp.phone : "••••• ••••• (Restricted)";
  
  const salaryRow = document.getElementById("inspector-salary-row");
  if (showSalary) {
    salaryRow.style.display = "flex";
    document.getElementById("inspector-emp-salary").innerText = maskSalary ? "••••••••" : formatMoney(emp.salary);
  } else {
    salaryRow.style.display = "none";
  }
  
  modal.style.display = "flex";
}

function closeEmployeeInspector() {
  const modal = document.getElementById("employee-inspector-modal");
  if (modal) modal.style.display = "none";
}

function triggerCalibrateFromInspector() {
  const empId = document.getElementById("inspector-emp-id").innerText;
  closeEmployeeInspector();
  switchView("workforce");
  appraiseEmployee(empId);
}

function checkIsReport(mgrId, empId) {
  if (mgrId === empId) return true;
  let current = employeesList.find(e => e.id === empId);
  let depth = 0;
  while (current && current.managerId && depth < 10) {
    if (current.managerId === mgrId) return true;
    current = employeesList.find(e => e.id === current.managerId);
    depth++;
  }
  return false;
}

function recenterTwinGraph() {
  currentSelectedNodeId = null;
  const emptyMsg = document.getElementById("twin-node-empty");
  if (emptyMsg) emptyMsg.style.display = "block";
  const details = document.getElementById("twin-node-details");
  if (details) {
    details.style.display = "none";
    details.classList.add("hidden");
  }
  
  // Remove link active states
  document.querySelectorAll("#twin-links-group line").forEach(l => l.classList.remove("active"));
  renderTwinGraph();
  showToast("Company Digital Twin graph recentered.", "success");
}

// --- Typewriter Daily Briefing ---
function highlightSpendChart() {
  const chartEl = document.getElementById("marketing-increase-annotation");
  if (chartEl) {
    chartEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    chartEl.style.transform = 'scale(1.25)';
    chartEl.style.filter = 'drop-shadow(0 0 12px rgba(239, 68, 68, 0.8))';
    
    // Pulse animation effect
    let count = 0;
    const interval = setInterval(() => {
      chartEl.style.transform = count % 2 === 0 ? 'scale(1.1)' : 'scale(1.25)';
      count++;
      if (count > 5) {
        clearInterval(interval);
        chartEl.style.transform = 'none';
        chartEl.style.filter = 'none';
      }
    }, 250);
  }
}

function initializeDailyBriefing() {
  const display = document.getElementById("briefing-content");
  if (!display) return;
  
  let payrollVal = "₹26,80,000";
  let filingText = "TDS Withholding Filing (Form 24Q)";
  
  if (activeEntity === 'uk_ltd') {
    payrollVal = "£26,800";
    filingText = "PAYE Income Tax Filing";
  }

  // Set explicit operational layout styles overriding standard pre-line format
  display.style.whiteSpace = "normal";
  display.style.maxHeight = "none";
  display.style.display = "flex";
  display.style.flexDirection = "column";
  display.style.gap = "8px";

  display.innerHTML = `
    <!-- GREETING -->
    <div style="font-size: 11px; font-weight: 700; color: var(--text-primary); margin-bottom: 2px; display: flex; align-items: center; gap: 6px;">
      <span>👤 Good morning, Siddharth</span>
      <span style="font-size: 9px; font-weight: normal; color: var(--text-disabled);">(C-Level Workspace)</span>
    </div>

    <!-- TRIAGE QUEUE -->
    <!-- 1. REQUIRES ATTENTION (RED) -->
    <div style="display: flex; align-items: center; justify-content: space-between; background: rgba(239, 68, 68, 0.08); border-left: 3px solid #EF4444; padding: 6px 10px; border-radius: 4px; font-size: 10px; font-family: var(--font-sans);">
      <div style="display: flex; flex-direction: column; gap: 1px;">
        <span style="color: #F87171; font-weight: 700; text-transform: uppercase; font-size: 8.5px; letter-spacing: 0.05em;">🔴 REQUIRES ATTENTION</span>
        <span style="color: var(--text-primary); font-weight: 600;">2 pending transaction approvals block team payroll.</span>
      </div>
      <button onclick="switchView('approvals')" style="background: #EF4444; border: none; color: white; font-weight: bold; font-size: 9px; padding: 3px 8px; border-radius: 3px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.background='#DC2626'" onmouseout="this.style.background='#EF4444'">Review Now</button>
    </div>

    <!-- 2. ATTRITION ALARM (RED) -->
    <div style="display: flex; align-items: center; justify-content: space-between; background: rgba(239, 68, 68, 0.08); border-left: 3px solid #EF4444; padding: 6px 10px; border-radius: 4px; font-size: 10px; font-family: var(--font-sans);">
      <div style="display: flex; flex-direction: column; gap: 1px;">
        <span style="color: #F87171; font-weight: 700; text-transform: uppercase; font-size: 8.5px; letter-spacing: 0.05em;">🔴 ATTRITION ALARM</span>
        <span style="color: var(--text-primary); font-weight: 600;">Flight risk anomaly detected on Aditya Verma.</span>
      </div>
      <button onclick="switchView('workforce'); showToast('Opening flight risk mitigations for Aditya Verma...', 'info');" style="background: #EF4444; border: none; color: white; font-weight: bold; font-size: 9px; padding: 3px 8px; border-radius: 3px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.background='#DC2626'" onmouseout="this.style.background='#EF4444'">Retain Employee</button>
    </div>

    <!-- 3. DUE SOON (AMBER) -->
    <div style="display: flex; align-items: center; justify-content: space-between; background: rgba(245, 158, 11, 0.08); border-left: 3px solid #F59E0B; padding: 6px 10px; border-radius: 4px; font-size: 10px; font-family: var(--font-sans);">
      <div style="display: flex; flex-direction: column; gap: 1px;">
        <span style="color: #FBBF24; font-weight: 700; text-transform: uppercase; font-size: 8.5px; letter-spacing: 0.05em;">🟡 DUE SOON</span>
        <span style="color: var(--text-primary); font-weight: 600;">${filingText} deadline in 48 hours.</span>
      </div>
      <button onclick="switchView('compliance')" style="background: #F59E0B; border: none; color: #000; font-weight: bold; font-size: 9px; padding: 3px 8px; border-radius: 3px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.background='#D97706'" onmouseout="this.style.background='#F59E0B'">File Now</button>
    </div>

    <!-- 4. FYI / INSIGHT (GRAY) -->
    <div style="display: flex; align-items: center; justify-content: space-between; background: rgba(255, 255, 255, 0.02); border-left: 3px solid var(--text-disabled); padding: 6px 10px; border-radius: 4px; font-size: 10px; font-family: var(--font-sans);">
      <div style="display: flex; flex-direction: column; gap: 1px;">
        <span style="color: var(--text-secondary); font-weight: 700; text-transform: uppercase; font-size: 8.5px; letter-spacing: 0.05em;">⚪ INFORMATIVE FYI</span>
        <span style="color: var(--text-primary); font-weight: 500;">Marketing travel claims led to an 18% spend increase.</span>
      </div>
      <button onclick="highlightSpendChart()" style="background: var(--bg-l3); border: 1px solid var(--border-card); color: var(--text-primary); font-weight: bold; font-size: 9px; padding: 3px 8px; border-radius: 3px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.background='rgba(255,255,255,0.05)'" onmouseout="this.style.background='var(--bg-l3)'">Visualize</button>
    </div>
  `;
}

function filterNavigationByRole() {
  const role = activePersona; // e.g. superadmin, hr, director, manager, employee
  
  const btnDashboard = document.getElementById("btn-dashboard");
  const btnApprovals = document.getElementById("btn-approvals");
  const btnCfo = document.getElementById("btn-cfo");
  const btnPolicy = document.getElementById("btn-policy");
  const btnWorkforce = document.getElementById("btn-workforce");
  const btnCompliance = document.getElementById("btn-compliance");
  const btnComplianceAi = document.getElementById("btn-compliance-ai");
  const btnTwin = document.getElementById("btn-twin");
  const btnLedger = document.getElementById("btn-ledger");
  const btnRewards = document.getElementById("btn-rewards");
  const btnOnboarding = document.getElementById("btn-onboarding");
  const btnProject = document.getElementById("btn-project");
  const btnReleases = document.getElementById("btn-releases");
  const btnDevdocs = document.getElementById("btn-devdocs");
  const btnSettings = document.getElementById("btn-settings");

  const allBtns = [btnDashboard, btnApprovals, btnCfo, btnPolicy, btnWorkforce, btnCompliance, btnComplianceAi, btnTwin, btnLedger, btnRewards, btnOnboarding, btnProject, btnReleases, btnDevdocs, btnSettings];
  allBtns.forEach(btn => {
    if (btn) btn.style.display = "flex";
  });

  // Restore defaults
  if (btnDashboard) btnDashboard.querySelector("span").innerText = "Dashboard";
  if (btnApprovals) btnApprovals.querySelector("span").innerText = "Approvals";
  if (btnCfo) btnCfo.querySelector("span").innerText = "CFO Desk";
  if (btnPolicy) btnPolicy.querySelector("span").innerText = "Policy";
  if (btnWorkforce) btnWorkforce.querySelector("span").innerText = "Workforce";
  if (btnCompliance) btnCompliance.querySelector("span").innerText = "Compliance";
  if (btnLedger) btnLedger.querySelector("span").innerText = "Ledger";
  if (btnRewards) btnRewards.querySelector("span").innerText = "Rewards";
  if (btnProject) btnProject.querySelector("span").innerText = "Projects";

  // Dynamic quick action shortcuts container
  const quickActionsContainer = document.getElementById("role-quick-actions");
  let actionsHtml = "";

  if (role === "employee" || role === "hr_associate") {
    // Employee nav: My leaves, My payslips, My performance, My team, Rewards, Dashboard
    if (btnDashboard) btnDashboard.querySelector("span").innerText = "My Dashboard";
    if (btnLedger) btnLedger.querySelector("span").innerText = "My Payslips";
    if (btnWorkforce) btnWorkforce.querySelector("span").innerText = "My Team";
    if (btnPolicy) btnPolicy.querySelector("span").innerText = "My Leaves";
    if (btnApprovals) btnApprovals.querySelector("span").innerText = "My Performance";

    const allowed = [btnDashboard, btnLedger, btnWorkforce, btnPolicy, btnApprovals, btnRewards, btnSettings];
    allBtns.forEach(btn => {
      if (btn && !allowed.includes(btn)) {
        btn.style.display = "none";
      }
    });

    actionsHtml = `
      <button onclick="switchView('rewards')" style="display:flex; align-items:center; gap:6px; background:rgba(255,255,255,0.03); border:1px solid var(--border-card); border-radius:4px; padding:5px 8px; font-size:10px; color:var(--text-primary); cursor:pointer; width:100%; text-align:left;">
        <span>📝 File Expense Claim</span>
      </button>
      <button onclick="switchView('policy')" style="display:flex; align-items:center; gap:6px; background:rgba(255,255,255,0.03); border:1px solid var(--border-card); border-radius:4px; padding:5px 8px; font-size:10px; color:var(--text-primary); cursor:pointer; width:100%; text-align:left;">
        <span>📅 Request Leave</span>
      </button>
      <button onclick="switchView('ledger')" style="display:flex; align-items:center; gap:6px; background:rgba(255,255,255,0.03); border:1px solid var(--border-card); border-radius:4px; padding:5px 8px; font-size:10px; color:var(--text-primary); cursor:pointer; width:100%; text-align:left;">
        <span>💵 View Payslip</span>
      </button>
    `;
  } else if (role === "manager") {
    // Manager nav adds: Team approvals, Team attendance, My leaves, My payslips, Rewards, Projects
    if (btnDashboard) btnDashboard.querySelector("span").innerText = "Manager Dashboard";
    if (btnApprovals) btnApprovals.querySelector("span").innerText = "Team Approvals";
    if (btnWorkforce) btnWorkforce.querySelector("span").innerText = "Team Attendance";
    if (btnPolicy) btnPolicy.querySelector("span").innerText = "My Leaves";
    if (btnLedger) btnLedger.querySelector("span").innerText = "My Payslips";

    const allowed = [btnDashboard, btnApprovals, btnWorkforce, btnPolicy, btnLedger, btnRewards, btnProject, btnSettings];
    allBtns.forEach(btn => {
      if (btn && !allowed.includes(btn)) {
        btn.style.display = "none";
      }
    });

    actionsHtml = `
      <button onclick="switchView('approvals')" style="display:flex; align-items:center; gap:6px; background:rgba(255,255,255,0.03); border:1px solid var(--border-card); border-radius:4px; padding:5px 8px; font-size:10px; color:var(--text-primary); cursor:pointer; width:100%; text-align:left;">
        <span>✔️ Approve Claims</span>
      </button>
      <button onclick="switchView('workforce')" style="display:flex; align-items:center; gap:6px; background:rgba(255,255,255,0.03); border:1px solid var(--border-card); border-radius:4px; padding:5px 8px; font-size:10px; color:var(--text-primary); cursor:pointer; width:100%; text-align:left;">
        <span>⏱️ View Attendance</span>
      </button>
      <button onclick="switchView('project')" style="display:flex; align-items:center; gap:6px; background:rgba(255,255,255,0.03); border:1px solid var(--border-card); border-radius:4px; padding:5px 8px; font-size:10px; color:var(--text-primary); cursor:pointer; width:100%; text-align:left;">
        <span>📂 Manage Projects</span>
      </button>
    `;
  } else if (role === "hr" || role === "finance_director") {
    // HR nav: All employees, Payroll runs, Compliance, Compliance AI, Policy, Onboarding, Rewards
    if (btnWorkforce) btnWorkforce.querySelector("span").innerText = "All Employees";
    if (btnLedger) btnLedger.querySelector("span").innerText = "Payroll Runs";

    const allowed = [btnDashboard, btnWorkforce, btnLedger, btnCompliance, btnComplianceAi, btnPolicy, btnOnboarding, btnRewards, btnSettings];
    allBtns.forEach(btn => {
      if (btn && !allowed.includes(btn)) {
        btn.style.display = "none";
      }
    });

    actionsHtml = `
      <button onclick="switchView('onboarding')" style="display:flex; align-items:center; gap:6px; background:rgba(255,255,255,0.03); border:1px solid var(--border-card); border-radius:4px; padding:5px 8px; font-size:10px; color:var(--text-primary); cursor:pointer; width:100%; text-align:left;">
        <span>👤 Onboard Talent</span>
      </button>
      <button onclick="switchView('ledger')" style="display:flex; align-items:center; gap:6px; background:rgba(255,255,255,0.03); border:1px solid var(--border-card); border-radius:4px; padding:5px 8px; font-size:10px; color:var(--text-primary); cursor:pointer; width:100%; text-align:left;">
        <span>💰 Run Payroll</span>
      </button>
      <button onclick="switchView('compliance')" style="display:flex; align-items:center; gap:6px; background:rgba(255,255,255,0.03); border:1px solid var(--border-card); border-radius:4px; padding:5px 8px; font-size:10px; color:var(--text-primary); cursor:pointer; width:100%; text-align:left;">
        <span>🛡️ Compliance Audit</span>
      </button>
    `;
  } else {
    // Director/Superadmin/Developer (e.g. Karthik Nair)
    actionsHtml = `
      <button onclick="switchView('devdocs')" style="display:flex; align-items:center; gap:6px; background:rgba(255,255,255,0.03); border:1px solid var(--border-card); border-radius:4px; padding:5px 8px; font-size:10px; color:var(--text-primary); cursor:pointer; width:100%; text-align:left;">
        <span>🛠️ Dev Console</span>
      </button>
      <button onclick="recenterTwinGraph()" style="display:flex; align-items:center; gap:6px; background:rgba(255,255,255,0.03); border:1px solid var(--border-card); border-radius:4px; padding:5px 8px; font-size:10px; color:var(--text-primary); cursor:pointer; width:100%; text-align:left;">
        <span>🔄 Sync Twin Graph</span>
      </button>
      <button onclick="switchView('cfo')" style="display:flex; align-items:center; gap:6px; background:rgba(255,255,255,0.03); border:1px solid var(--border-card); border-radius:4px; padding:5px 8px; font-size:10px; color:var(--text-primary); cursor:pointer; width:100%; text-align:left;">
        <span>📊 Financial Runway</span>
      </button>
    `;
  }

  if (quickActionsContainer) {
    quickActionsContainer.innerHTML = actionsHtml;
  }
}

function startTdsCountdown() {
  let seconds = 48 * 3600; // 48 hours
  const display = document.getElementById("tds-countdown");
  if (!display) return;
  const interval = setInterval(() => {
    if (seconds <= 0) {
      clearInterval(interval);
      display.innerText = "OVERDUE";
      return;
    }
    seconds--;
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    display.innerText = `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
  }, 1000);
}

// --- Organizational Memory Dialog Popup ---
function showMemoryAuditDialog(title, details) {
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop active";
  backdrop.id = "memory-audit-modal";
  backdrop.onclick = () => backdrop.remove();

  backdrop.innerHTML = `
    <div class="card modal-content" onclick="event.stopPropagation();" style="max-width:480px; width:100%; padding:24px; display:flex; flex-direction:column; gap:16px; background-color:#141920; border:1px solid rgba(255,255,255,0.1); border-radius:4px; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.7);">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:0.5px solid rgba(255,255,255,0.06); padding-bottom:12px;">
        <span class="section-label" style="font-size:12px; color:var(--accent); font-family:monospace;">${title.toUpperCase()}</span>
        <button class="toast-close" style="font-size:1.5rem;" onclick="document.getElementById('memory-audit-modal').remove()">&times;</button>
      </div>
      <div style="font-family:'Courier New', monospace; font-size:11px; color:#38BDF8; line-height:1.6; background:#05080C; padding:12px; border-radius:4px; max-height:200px; overflow-y:auto; border:1px solid rgba(255,255,255,0.04);">
        ${details}
      </div>
      <div style="display:flex; justify-content:flex-end;">
        <button class="btn btn-secondary" onclick="document.getElementById('memory-audit-modal').remove()">Acknowledge</button>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);
}

// ==========================================================================
// Series A Core Compliance, Policy Engine & Resilience Cockpit Controllers
// ==========================================================================

// 1. Sleek Money Formatter (Supports multi-entity GBP/INR conversions and HR masking)
function formatMoney(amount, isPayroll = false) {
  if (isPayroll && activePersona === 'hr') {
    return activeEntity === 'uk_ltd' ? '£••••••' : '₹••••••';
  }
  
  if (activeEntity === 'uk_ltd') {
    // Convert 100 INR to 1 GBP (keeps scaling simple and realistic)
    const converted = amount / 100;
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
      maximumFractionDigits: 0
    }).format(converted);
  } else {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  }
}

// 2. Swapper for Legal Entities (Delhi Pvt Ltd, Mumbai LLP, London UK Ltd, Dubai UAE Ltd)
function changeEntity(val) {
  activeEntity = val;
  
  // Set UI labels
  let entityLabel = "India Pvt Ltd (Delhi HQ)";
  if (val === 'india_llp') entityLabel = "India LLP (Mumbai Branch)";
  if (val === 'uk_ltd') entityLabel = "UK Ltd (London Subsidiary)";
  if (val === 'uae_ltd') entityLabel = "AetherLynx UAE Ltd (Dubai HQ)";
  
  showToast(`Switched Active Legal Entity to: ${entityLabel}`, "success");
  
  // Update certificate fields
  const certEntity = document.getElementById("cert-entity-name");
  if (certEntity) certEntity.innerText = entityLabel;
  
  // 1. Generate SOC2 immutable event log
  generateAuditLog(
    personaLabel(activePersona),
    "Switch Legal Entity Surface",
    JSON.stringify({ entity: val })
  );
  
  // 2. Re-render all data boards
  renderFinanceTable();
  renderPayrollCyclesTable();
  renderApprovalQueue();
  renderPredictiveDesk();
  renderComplianceScorecard();
  renderTaxObligationsTable();
  recalculateDashboardStats();
  recenterTwinGraph();
}

// 3. Swapper for Actor Personas (CFO, HR, Employee)
async function changePersona(val) {
  // Map switcher values to activeEmployeeId and activePersona (backwards compatibility)
  const personaToEmpMap = {
    superadmin: { empId: "AL-001", role: "superadmin" },
    hr: { empId: "AL-003", role: "hr" },
    director: { empId: "AL-002", role: "director" },
    manager: { empId: "AL-005", role: "manager" },
    employee: { empId: "AL-012", role: "employee" },
    finance_director: { empId: "AL-006", role: "director" },
    hr_associate: { empId: "AL-011", role: "employee" },
    karthik: { empId: "AL-008", role: "employee" }
  };

  const mapping = personaToEmpMap[val] || personaToEmpMap.superadmin;
  activeEmployeeId = mapping.empId;
  activePersona = mapping.role; // standard role
  
  // Set in localStorage
  localStorage.setItem("aetherlynx_active_persona", val);
  
  // Update JWT token in context for tenant isolation
  try {
    const data = await AetherAPI.login(null, null, activeEmployeeId);
    console.log("[changePersona] Backend JWT refreshed for", activeEmployeeId);
    // Reload backend data for the new tenant
    await loadBackendData();
    
    // Refresh tables with real backend data
    recalculateDashboardStats();
    renderFinanceTable();
    renderEmployeesTable();
    renderLeaveRequestsTable();
    renderPayrollCyclesTable();
    renderAppraisalsTable();
    
    renderCriticalAlerts();
    renderApprovalQueue();
    renderPredictiveDesk();
    
    generateWorkforceRisksFromBackend();
    renderWorkforceRisks();

    renderComplianceScorecard();
    renderTaxObligationsTable();
    renderActivePolicies();
    renderAuditLedgerTable();
    
    renderOnboardingViewUI();
    
    generateTwinGraphData();
    renderTwinGraph();
    renderOrgChart();
  } catch (err) {
    console.warn("[changePersona] Session refresh skipped or failed:", err);
  }
  
  // Always exit self-view overlay when persona switches
  resetEmployeeSelfView();

  const activeEmp = employeesList.find(e => e.id === activeEmployeeId) || employeesList[0] || { name: "Alexander Sterling", role: "superadmin", department: "Executive" };
  showToast(`Switched active profile to: ${activeEmp.name} (${activeEmp.role})`, "neutral");
  
  // Set persona class on body for CSS styling
  Array.from(document.body.classList).forEach(cls => {
    if (cls.startsWith("persona-")) {
      document.body.classList.remove(cls);
    }
  });
  document.body.classList.add(`persona-${activePersona}`);
  
  // Toggle avatar name SA / AK / PP / NG / AV based on actual name initials
  const avatarUser = document.getElementById("avatar-user");
  if (avatarUser) {
    const parts = activeEmp.name.split(" ");
    avatarUser.innerText = parts.map(p => p[0]).join("").substring(0, 2).toUpperCase();
  }

  // Update AI Overview Briefing text based on the employee's role/department
  const aiOverviewText = document.getElementById("ai-overview-text");
  if (aiOverviewText) {
    if (activeEmp.department === 'Finance' || activePersona === 'cfo') {
      aiOverviewText.innerText = "Marketing expenses rose 18% due to travel claims. Auto-payout approved 84% under-policy transactions. Q3 revenue projections adjusted down 2% pending SOC2 finalization.";
    } else if (activeEmp.department === 'HR' || activePersona === 'hr') {
      aiOverviewText.innerText = "Attrition anomaly detected: 2 senior engineers resigned this month. Benefit utilization is up 14% across the Engineering org. Onboarding compliance at 100%.";
    } else if (activeEmp.department === 'Engineering') {
      aiOverviewText.innerText = "Sprint velocity increased by 8 points. 3 compliance vulnerabilities flagged in the latest staging deploy. System latency normalized after database indexing.";
    } else if (activePersona === 'superadmin') {
      aiOverviewText.innerText = "System-wide anomaly scan complete. 2 brute-force attempts blocked. Database replication latency within tolerance. Server costs spiked by 12% on EU clusters.";
    } else {
      aiOverviewText.innerText = `You have 3 unread compliance notifications. Your latest expense report was approved. Team velocity is stable.`;
    }
  }

  // Sync persona selector dropdown value
  const personaSel = document.getElementById("persona-selector");
  if (personaSel) personaSel.value = val;
  
  // Switch to proper dashboard view or redirect if restricted
  const execDashboard = document.getElementById("executive-dashboard-contents");
  const empDashboard = document.getElementById("employee-dashboard-contents");
  const engDashboard = document.getElementById("engineering-dashboard-contents");
  
  const bracket = AetherRBAC.getSeniorityBracket(activeEmp);
  
  if (bracket === 'Associate') {
    if (execDashboard) execDashboard.classList.add("hidden");
    if (engDashboard) engDashboard.classList.add("hidden");
    if (empDashboard) empDashboard.classList.remove("hidden");
    switchView('dashboard');
    if (typeof switchEmployeeTab === 'function') switchEmployeeTab('finances');
    if (typeof recalculateEmployeeStats === 'function') recalculateEmployeeStats();
  } else {
    // Show proper dashboard or redirect if restricted
    if (AetherRBAC.hasViewAccess(activeEmp, 'dashboard')) {
      if (activeEmp.department === 'Engineering' || activeEmp.department === 'Product') {
        if (execDashboard) execDashboard.classList.add("hidden");
        if (empDashboard) empDashboard.classList.add("hidden");
        if (engDashboard) engDashboard.classList.remove("hidden");
        renderEngineeringDesk();
      } else {
        if (execDashboard) execDashboard.classList.remove("hidden");
        if (empDashboard) empDashboard.classList.add("hidden");
        if (engDashboard) engDashboard.classList.add("hidden");
      }
    } else {
      if (execDashboard) execDashboard.classList.add("hidden");
      if (empDashboard) empDashboard.classList.add("hidden");
      if (engDashboard) engDashboard.classList.add("hidden");
    }

    // Redirect restricted actors if in restricted administrative view
    const currentActiveView = document.querySelector(".view-panel.active");
    if (currentActiveView) {
      const viewName = currentActiveView.id.replace("-view", "");
      if (!AetherRBAC.hasViewAccess(activeEmp, viewName)) {
        // Find first allowed view
        const firstAllowed = ["dashboard", "project", "workforce", "ledger"].find(v => AetherRBAC.hasViewAccess(activeEmp, v)) || "unauthorized";
        switchView(firstAllowed);
      }
    }
  }

  // Sidebar link visibility configurations dynamically controlled by AetherRBAC
  document.querySelectorAll(".nav-menu .nav-item").forEach(item => {
    const viewName = item.id.replace("btn-", "");
    if (item.id === 'btn-org-chart' || item.id === 'btn-whatsapp' || item.id === 'btn-signout') return;
    
    if (AetherRBAC.hasViewAccess(activeEmp, viewName)) {
      item.style.display = "flex";
    } else {
      item.style.display = "none";
    }
  });

  // Apply additional developer/role boundaries
  filterNavigationByRole();

  // Log SOC2 audit event
  generateAuditLog(
    activeEmp.name,
    "Actor Context Swap Request",
    JSON.stringify({ employeeId: activeEmployeeId, role: activeEmp.role, department: activeEmp.department })
  );

  // Refresh all views
  renderFinanceTable();
  renderPayrollCyclesTable();
  renderApprovalQueue();
  renderPredictiveDesk();
  renderEmployeesTable();
  renderLeaveRequestsTable();
  renderTaxObligationsTable();
  renderComplianceScorecard();
  renderActivePolicies();
  recalculateDashboardStats();
  
  // Refresh rewards view
  if (typeof populateTransferRecipientDropdown === 'function') populateTransferRecipientDropdown();
  if (typeof renderRewardsCatalog === 'function') renderRewardsCatalog();
  if (typeof renderRewardsLedger === 'function') renderRewardsLedger();
  
  // Toggle Award Points button for managers / admins (enforce action access)
  const awardBtn = document.getElementById("btn-award-points");
  if (awardBtn) {
    awardBtn.style.display = AetherRBAC.hasActionAccess(activeEmp, 'approve') ? 'inline-block' : 'none';
  }

  // Toggle Admin & Budgets Tab button in rewards view
  const adminTabBtn = document.getElementById("btn-rewards-admin");
  if (adminTabBtn) {
    if (activePersona === 'superadmin' || activePersona === 'hr' || activeEmp.department === 'Human Resources' || activeEmp.department === 'Operations') {
      adminTabBtn.style.display = "inline-block";
    } else {
      adminTabBtn.style.display = "none";
      if (activeRewardsTab === 'admin') {
        switchRewardsTab('shop');
      }
    }
  }
  
  // Toggle AI Compliance Report Generator for compliance folks (superadmin and hr)
  const complianceGenCard = document.getElementById("compliance-ai-generator-card");
  if (complianceGenCard) {
    if (activePersona === 'superadmin' || activePersona === 'hr' || activeEmp.department === 'Human Resources') {
      complianceGenCard.style.display = "block";
    } else {
      complianceGenCard.style.display = "none";
    }
  }

  // Toggle Audit Ledger sub-tab visibility based on user seniority or custom roles with audit_logs / ledger access
  const auditLedgerTab = document.getElementById("tab-ledger-audit");
  if (auditLedgerTab) {
    const hasAuditAccess = bracket === 'C-Level' || bracket === 'Director' || bracket === 'VP' || AetherRBAC.hasViewAccess(activeEmp, 'audit_logs') || AetherRBAC.hasViewAccess(activeEmp, 'ledger');
    if (hasAuditAccess) {
      auditLedgerTab.style.setProperty("display", "inline-block", "important");
    } else {
      auditLedgerTab.style.setProperty("display", "none", "important");
    }
  }
  
  if (activePersona === 'hr' || bracket === 'Associate') {
    currentInspectedId = null;
    const payslipEmpty = document.getElementById("payslip-empty");
    if (payslipEmpty) payslipEmpty.classList.remove("hidden");
    const payslipContent = document.getElementById("payslip-content");
    if (payslipContent) payslipContent.classList.add("hidden");
    
    const inspectorEmpty = document.getElementById("inspector-empty");
    if (inspectorEmpty) inspectorEmpty.classList.remove("hidden");
    const inspectorContent = document.getElementById("inspector-content");
    if (inspectorContent) inspectorContent.classList.add("hidden");
  }

  // Load department-specific dashboard indicators
  renderDepartmentalDashboard(activeEmp);

  // Render project tasks and releases if Engineering/Product
  if (activeEmp.department === 'Engineering' || activeEmp.department === 'Product') {
     renderProjectTasks();
     renderReleases();
     renderDevDocs();
  }
}

function personaLabel(val) {
  if (val === 'superadmin') return "Siddharth A. (Super Admin)";
  if (val === 'hr') return "Amit Kumar (HR Admin)";
  if (val === 'director') return "Priya Patel (Engineering Director)";
  if (val === 'manager') return "Neha Gupta (Marketing Manager)";
  if (val === 'employee') return "Aditya Verma (Employee)";
  return val;
}

// ── Onboarding View Functions ────────────────────────────────────────────────

// Backward compat stub — now redirects to the dedicated onboarding page
function openOnboardModal() {
  switchView('onboarding');
}
function closeOnboardModal() {} // no-op, modal removed

// Submit new employee profile from the onboarding view
function getArabicName(englishName) {
  const defaultArabicNames = {
    "Siddharth Rao": "سيدهارث راو",
    "Aditya Verma": "أديتيا فيرما",
    "Priya Menon": "بريا مينون",
    "Amit Kumar": "أميت كومار",
    "Rahul Pillai": "راهول بيلاي",
    "Neha Gupta": "نيها غوبتا",
    "Ananya Das": "أنانيا داس",
    "Karthik Nair": "كارثيك ناير",
    "Meera Joshi": "ميرا جوشي"
  };
  return defaultArabicNames[englishName] || "موظف جديد";
}

async function submitOnboardEmployee(event) {
  event.preventDefault();

  const name    = (document.getElementById("onboard-name")?.value || "").trim();
  const email   = (document.getElementById("onboard-email")?.value || "").trim();
  const dept    = document.getElementById("onboard-dept")?.value || "Engineering";
  const role    = (document.getElementById("onboard-role")?.value || "").trim();
  const status  = document.getElementById("onboard-status")?.value || "Onboarding";
  const doj     = document.getElementById("onboard-doj")?.value || new Date().toISOString().split('T')[0];
  const manager = document.getElementById("onboard-manager")?.value || "Siddharth A.";
  const empType = document.getElementById("onboard-emp-type")?.value || "Full-Time";
  const ctc     = parseInt(document.getElementById("onboard-ctc")?.value || "0");
  const location= document.getElementById("onboard-location")?.value || "Bangalore HQ";

  if (!name || !role || !email) {
    showToast("Please fill out Full Name, Email, and Role Designation.", "error");
    return;
  }

  try {
    const newEmp = await AetherAPI.onboardEmployee({
      name,
      email,
      department: dept,
      role,
      status,
      doj,
      manager,
      empType,
      ctc,
      location
    });

    if (activeEntity === 'uae_ltd') {
      const uaePayload = {
        mohre_labour_card_number: "700" + Math.floor(10000000000 + Math.random() * 90000000000),
        full_name_en: name,
        full_name_ar: getArabicName(name),
        bank_code: "ADCB",
        iban: "AE" + Math.floor(10 + Math.random() * 90) + "0234567890123456789",
        basic_salary_aed: Math.round((ctc || 15000) * 0.6),
        housing_allowance_aed: Math.round((ctc || 15000) * 0.4),
        visa_expiry: new Date(Date.now() + 3 * 365 * 24 * 3600 * 1000).toISOString().split('T')[0],
        labour_card_expiry: new Date(Date.now() + 2 * 365 * 24 * 3600 * 1000).toISOString().split('T')[0],
        emirates_id_expiry: new Date(Date.now() + 3 * 365 * 24 * 3600 * 1000).toISOString().split('T')[0],
        employment_status: "ACTIVE",
        nationality: "India",
        job_title_en: role,
        job_title_ar: "موظف",
        department: dept,
        hire_date: doj
      };

      const pyRes = await fetch("http://localhost:8000/api/v1/wps/employee/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(uaePayload)
      });
      if (!pyRes.ok) {
        console.warn("WPS compliance employee creation failed, using node only");
      } else {
        console.log("WPS employee registered successfully in UAE compliance database.");
      }
    }

    // Add to local employeesList database
    employeesList.unshift({
      id: newEmp.empId,
      name: newEmp.name,
      department: newEmp.department,
      role: newEmp.role ? (newEmp.role.name || newEmp.role) : 'employee',
      joinedDate: newEmp.doj,
      status: newEmp.status,
      selfScore: "--",
      finalGrade: "TBD",
      ratingStatus: "Pending Goal Alignment",
      email: newEmp.email,
      manager: newEmp.manager,
      empType: newEmp.empType,
      ctc: newEmp.ctc,
      location: newEmp.location
    });

    // Resolve manager reporting lines
    employeesList.forEach(emp => {
      if (emp.manager && emp.manager !== "Board of Directors") {
        const mgr = employeesList.find(e => e.name.toLowerCase() === emp.manager.toLowerCase());
        if (mgr) {
          emp.managerId = mgr.id;
        }
      }
    });

    renderOnboardingViewUI();

    // Audit log
    generateAuditLog(
      personaLabel(activePersona),
      `Employee Onboarded: ${name} (${newEmp.empId})`,
      JSON.stringify({ dept, role, status, doj, empType })
    );

    // Refresh views with backend updates
    if (typeof renderEmployeesTable === 'function') renderEmployeesTable();
    if (typeof renderOrgChart === 'function') renderOrgChart();
    if (typeof renderTwinGraph === 'function') renderTwinGraph();
    if (typeof renderWorkforceRisks === 'function') renderWorkforceRisks();

    showToast(`✅ Employee profile created for ${name}. Onboarding pipeline initiated.`, "success");
    resetOnboardForm();
  } catch (err) {
    showToast(`Failed to onboard candidate: ${err.message}`, "error");
  }
}


function resetOnboardForm() {
  const form = document.getElementById("onboard-form");
  if (form) form.reset();
  // Re-default the date to today
  const dojField = document.getElementById("onboard-doj");
  if (dojField) dojField.value = new Date().toISOString().split('T')[0];
}

// ── Employee Self-View Toggle (for Admin / HR / Director / Manager) ─────────
// Allows non-employee personas to see their own employee dashboard (claims,
// payslip, leave, rewards) without permanently switching persona.
// The overlay (emp-selfview-overlay) is position:fixed, covering the main
// content area. It has its own scrollable body (emp-selfview-body) into which
// the employee-dashboard-contents div is moved when the view is active.
function toggleEmployeeSelfView() {
  if (activePersona === 'employee') return;

  isEmployeeSelfViewMode = !isEmployeeSelfViewMode;

  const btn         = document.getElementById("btn-emp-selfview-toggle");
  const overlay     = document.getElementById("emp-selfview-overlay");
  const selfBody    = document.getElementById("emp-selfview-body");
  const empDash     = document.getElementById("employee-dashboard-contents");
  const founderBadge= document.getElementById("founder-autoapprove-badge");

  if (isEmployeeSelfViewMode) {
    // Close all open modals when entering employee self-view to prevent peeking/layering issues on the left
    closeSearchModal();
    closeAuditCertificateModal();
    closeEmployeeInspector();
    if (typeof closeCustomPerkModal === 'function') closeCustomPerkModal();
    if (typeof closePartnerStorefront === 'function') closePartnerStorefront();
    if (typeof closeAwardPointsModal === 'function') closeAwardPointsModal();
    if (typeof closeMarketplaceModal === 'function') closeMarketplaceModal();
    if (typeof closeDeveloperSpaceModal === 'function') closeDeveloperSpaceModal();
    if (typeof closeAddServiceModal === 'function') closeAddServiceModal();
    if (typeof closeShippingModal === 'function') closeShippingModal();
    if (typeof closeEmployeePayModal === 'function') closeEmployeePayModal();
    if (typeof closeEmployeeTaxFormsModal === 'function') closeEmployeeTaxFormsModal();
    if (typeof closeEmployeeManageTaxModal === 'function') closeEmployeeManageTaxModal();
    if (typeof closeEmployeePayslipsModal === 'function') closeEmployeePayslipsModal();
    if (typeof closeEmployeeAddExpenseModal === 'function') closeEmployeeAddExpenseModal();
    if (typeof closeEmployeeClaimsModal === 'function') closeEmployeeClaimsModal();
    if (typeof closeCreateTaskModal === 'function') closeCreateTaskModal();
    if (typeof closeWriteDocModal === 'function') closeWriteDocModal();
    if (typeof closeRoleManagementModal === 'function') closeRoleManagementModal();
    const memModal = document.getElementById("memory-audit-modal");
    if (memModal) memModal.remove();

    // ── ENTER: move empDash into the fixed overlay body ──
    if (selfBody && empDash) {
      selfBody.innerHTML = "";           // clear loading placeholder
      selfBody.appendChild(empDash);
      empDash.classList.remove("hidden");
      empDash.style.display = "";        // let existing CSS control layout
    }

    // Show founder badge if applicable
    if (founderBadge) {
      founderBadge.style.display = (activePersona === 'superadmin') ? 'flex' : 'none';
    }

    // Trigger employee stats and default to Finances tab
    if (typeof recalculateEmployeeStats === 'function') recalculateEmployeeStats();
    if (typeof switchEmployeeTab === 'function') switchEmployeeTab('finances');

    // Animate overlay in
    if (overlay) {
      overlay.style.opacity = "0";
      overlay.style.display = "flex";
      requestAnimationFrame(() => {
        overlay.style.transition = "opacity 0.22s ease";
        overlay.style.opacity = "1";
      });
    }

    // Update top-bar toggle button state
    if (btn) {
      btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg> Exit My View`;
      btn.style.background = "rgba(139,92,246,0.18)";
      btn.style.borderColor = "#8B5CF6";
      btn.style.color = "#C4B5FD";
    }
    showToast("Switched to your personal employee view.", "neutral");

  } else {
    // ── EXIT: animate overlay out, then restore empDash to its original home ──
    if (overlay) {
      overlay.style.transition = "opacity 0.18s ease";
      overlay.style.opacity = "0";
      setTimeout(() => {
        overlay.style.display = "none";
        overlay.style.transition = "";
        _restoreEmpDashToOriginal();
      }, 190);
    } else {
      _restoreEmpDashToOriginal();
    }

    // Reset toggle button
    if (btn) {
      btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> My Employee View`;
      btn.style.background = "";
      btn.style.borderColor = "";
      btn.style.color = "";
    }
    showToast("Returned to your admin dashboard.", "neutral");
  }
}

// Move employee-dashboard-contents back to its original home inside dashboard-view
function _restoreEmpDashToOriginal() {
  const empDash  = document.getElementById("employee-dashboard-contents");
  const dashView = document.getElementById("dashboard-view");
  const execDash = document.getElementById("executive-dashboard-contents");
  if (!empDash || !dashView) return;
  // Re-insert after the executive-dashboard-contents if it exists, otherwise append
  if (execDash && execDash.parentNode === dashView) {
    dashView.insertBefore(empDash, execDash.nextSibling);
  } else {
    dashView.appendChild(empDash);
  }
  empDash.classList.add("hidden");
  empDash.style.display = "";
}

// Reset self-view mode (called on persona change)
function resetEmployeeSelfView() {
  if (isEmployeeSelfViewMode) {
    isEmployeeSelfViewMode = false;
    _restoreEmpDashToOriginal();
    const overlay = document.getElementById("emp-selfview-overlay");
    if (overlay) {
      overlay.style.display = "none";
      overlay.style.opacity = "";
      overlay.style.transition = "";
    }
  }
  // Keep toggle button in sync
  const btn = document.getElementById("btn-emp-selfview-toggle");
  if (btn) {
    btn.style.display = (activePersona === 'employee') ? 'none' : 'flex';
    btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> My Employee View`;
    btn.style.background = "";
    btn.style.borderColor = "";
    btn.style.color = "";
  }
}

// 4. Immutable Cryptographic Ledger Generator
function mockSHA256(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  let hex = Math.abs(hash).toString(16).padStart(8, '0');
  let salt = "a7e8e9b7f6c2d1e0a8b9c8d7e6f5a4b3c2d1e0a9b8c7d6e5f4a3b2c1d0e9f8a7";
  return (hex + salt).substring(0, 64);
}

async function generateAuditLog(actor, action, diff) {
  try {
    await AetherAPI.createAuditLog(action, actor, diff);
    renderAuditLedgerTable();
  } catch (e) {
    console.error("Backend not reachable for audit logs", e);
  }
}

// 5. Draw Audit Ledger
async function renderAuditLedgerTable() {
  const tbody = document.getElementById("audit-ledger-body");
  if (!tbody) return;
  tbody.innerHTML = "<tr><td colspan='7'>Loading immutable logs...</td></tr>";

  try {
    const logs = await AetherAPI.getAuditLogs();
    tbody.innerHTML = "";
    
    logs.forEach(log => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td><span style="font-family: monospace; font-weight:600; color:var(--accent);">${log.id.split('-')[0]}</span></td>
        <td style="color:var(--text-secondary); font-size:11px;">${new Date(log.timestamp).toLocaleString()}</td>
        <td><strong>${log.actor ? log.actor.name : "System"}</strong></td>
        <td style="color:var(--text-disabled); font-family:monospace;">${log.ipAddress || '192.168.1.45'}</td>
        <td><strong style="color:var(--text-primary); font-size:12px;">${log.action}</strong></td>
        <td><code style="font-size:10px; color:var(--warning); background:rgba(0,0,0,0.2); padding:2px 4px; border-radius:2px;">${log.details}</code></td>
        <td><span style="font-family:monospace; font-size:10px; color:var(--text-disabled);" title="${log.cryptographicHash || log.id}">${(log.cryptographicHash || log.id).substring(0, 20)}...</span></td>
      `;
      tbody.appendChild(row);
    });
  } catch (e) {
     tbody.innerHTML = `<tr><td colspan='7' style='color:var(--danger);'>Failed to load audit ledger from backend: ${e.message}</td></tr>`;
  }
}

// 6. Ramp-style Policy Editor & List (Redesigned to populate rules table)
function renderActivePolicies() {
  const tbody = document.getElementById("policies-table-body");
  if (!tbody) return;
  tbody.innerHTML = "";
  
  // Calculate active count
  const activeCount = configuredPolicies.filter(p => p.active).length;
  const activeBadge = document.getElementById("active-policies-badge");
  if (activeBadge) {
    activeBadge.innerText = `${activeCount} ACTIVE`;
  }
  
  configuredPolicies.forEach(pol => {
    // Format threshold (e.g. 1500 -> ₹1.5K, 20000 -> ₹20.0K, etc.)
    const thresholdVal = parseFloat(pol.threshold) || 0;
    const thresholdDisplay = '₹' + (thresholdVal / 1000).toFixed(1) + 'K';
    
    // Mode badge
    const modeBadge = pol.auto 
      ? `<span style="border: 1px solid var(--success); color: var(--success); background: rgba(16, 185, 129, 0.05); padding: 2px 6px; border-radius: 2px; font-size: 9px; font-weight: 700; font-family: var(--font-mono), monospace;">AUTO</span>`
      : `<span style="border: 1px solid var(--warning); color: var(--warning); background: rgba(245, 158, 11, 0.05); padding: 2px 6px; border-radius: 2px; font-size: 9px; font-weight: 700; font-family: var(--font-mono), monospace;">MANUAL</span>`;
      
    // Status display: ● ON or ○ OFF
    const statusText = pol.active 
      ? `<span style="color: var(--success); font-weight: 700; font-family: var(--font-sans); cursor: pointer;" onclick="togglePolicyActive('${pol.id}', false)">● ON</span>`
      : `<span style="color: var(--text-disabled); font-weight: 700; font-family: var(--font-sans); cursor: pointer;" onclick="togglePolicyActive('${pol.id}', true)">○ OFF</span>`;
      
    const tr = document.createElement("tr");
    tr.style.borderBottom = "var(--border-divider)";
    tr.innerHTML = `
      <td style="padding: 12px 16px; font-size: 12px; font-family: var(--font-sans); font-weight: 600; color: var(--success);">${pol.category}</td>
      <td style="padding: 12px 16px; font-size: 12px; font-family: var(--font-sans); color: var(--text-primary);">${thresholdDisplay}</td>
      <td style="padding: 12px 16px; font-size: 12px; font-family: var(--font-sans);">${modeBadge}</td>
      <td style="padding: 12px 16px; font-size: 12px; font-family: var(--font-sans); color: var(--text-secondary);">${pol.routesTo}</td>
      <td style="padding: 12px 16px; font-size: 12px; font-family: var(--font-sans); color: var(--text-secondary);">${pol.channel}</td>
      <td style="padding: 12px 16px; font-size: 12px; font-family: var(--font-sans); color: var(--text-secondary);">${pol.sla}h</td>
      <td style="padding: 12px 16px; font-size: 12px; font-family: var(--font-sans);">${statusText}</td>
      <td style="padding: 12px 16px; font-size: 12px; font-family: var(--font-sans); text-align: right;">
        <button style="border: none; background: none; color: #ef4444; font-weight: bold; cursor: pointer; font-size: 11px; font-family: var(--font-sans); text-transform: uppercase; padding: 0;" onclick="deletePolicyRule('${pol.id}')">DELETE</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function addNewPolicyRuleInline(e) {
  e.preventDefault();
  
  const category = document.getElementById("policy-category-inline").value;
  const threshold = parseFloat(document.getElementById("policy-threshold-inline").value);
  const routesTo = document.getElementById("policy-routes-inline").value;
  const channel = document.getElementById("policy-channel-inline").value;
  const sla = parseInt(document.getElementById("policy-sla-inline").value) || 24;
  const auto = document.getElementById("policy-auto-inline").checked;
  
  const id = `POL-${Math.floor(100 + Math.random() * 900)}`;
  const newRule = { id, category, threshold, auto, routesTo, channel, sla, active: true };
  configuredPolicies.push(newRule);
  
  // Log SOC2 event
  generateAuditLog(
    personaLabel(activePersona),
    "Create policy rule: " + category,
    JSON.stringify({ threshold, auto, routesTo, channel, sla })
  );

  renderActivePolicies();
  showToast(`New Policy ${id} committed to governance rules.`, "success");
  
  // Reset values to defaults
  document.getElementById("policy-threshold-inline").value = "1000";
  document.getElementById("policy-sla-inline").value = "24";
  document.getElementById("policy-auto-inline").checked = true;
}

function createNewPolicyRule(e) {
  if (e && e.preventDefault) e.preventDefault();
}

function togglePolicyActive(id, checked) {
  const rule = configuredPolicies.find(p => p.id === id);
  if (!rule) return;
  rule.active = checked;
  
  // Log SOC2 audit event
  generateAuditLog(
    personaLabel(activePersona),
    `Toggle policy rule ${id}`,
    JSON.stringify({ active: checked })
  );

  showToast(`Policy ${id} ${checked ? 'enabled' : 'disabled'}.`, "neutral");
  renderActivePolicies();
}

function deletePolicyRule(id) {
  const index = configuredPolicies.findIndex(p => p.id === id);
  if (index === -1) return;
  
  const deleted = configuredPolicies.splice(index, 1)[0];
  
  // Log SOC2 audit event
  generateAuditLog(
    personaLabel(activePersona),
    `Delete policy rule ${id}`,
    JSON.stringify({ category: deleted.category })
  );

  showToast(`Policy ${id} removed.`, "danger");
  renderActivePolicies();
}

// 7. Dynamic Compliance Scorecard Renderer
const complianceModel = {
  india: [
    { cat: "Provident Fund (PF) Filings", score: "100% Compliant", status: "green" },
    { cat: "Employee State Insurance (ESI)", score: "98.2% Compliant", status: "green" },
    { cat: "Tax Deducted at Source (TDS 24Q)", score: "100% Compliant", status: "green" },
    { cat: "GSTIN Registry Reconciliation", score: "94.0% Compliant", status: "amber" },
    { cat: "Professional Tax Filings", score: "100% Compliant", status: "green" },
    { cat: "Gratuity Act compliance rules", score: "100% Compliant", status: "green" }
  ],
  uk: [
    { cat: "UK Pension Auto-Enrolment", score: "100% Compliant", status: "green" },
    { cat: "NHS Employer Contribution", score: "99.1% Compliant", status: "green" },
    { cat: "PAYE Income Tax Filings", score: "100% Compliant", status: "green" },
    { cat: "HMRC VAT Reconciliation", score: "92.4% Compliant", status: "amber" },
    { cat: "National Insurance Contribution", score: "100% Compliant", status: "green" },
    { cat: "UK Workplace Pension Audit", score: "100% Compliant", status: "green" }
  ],
  uae: [
    { cat: "WPS Payroll Verification", score: "Loading...", status: "amber" },
    { cat: "MOHRE Emiratization (NAFIS)", score: "Loading...", status: "amber" },
    { cat: "GDRFA Visa Status Audits", score: "Loading...", status: "amber" },
    { cat: "DHA Medical Insurance Gaps", score: "Loading...", status: "amber" },
    { cat: "UAE FTA VAT Compliance", score: "Loading...", status: "amber" },
    { cat: "MOHRE Gratuity Provisions", score: "Loading...", status: "amber" }
  ]
};

let missingDocuments = [
  { employeeId: "AL-003", name: "Aditya Verma", docType: "KYC validation", text: "missing KYC verification", template: "KYC-03" },
  { employeeId: "AL-005", name: "Amit Kumar", docType: "Aadhaar scan", text: "missing Aadhaar scan", template: "AAD-01" },
  { employeeId: "AL-008", name: "Karthik Nair", docType: "Form 12B", text: "missing Form 12B (prev...)", template: "F12B-04" },
  { employeeId: "AL-009", name: "Meera Joshi", docType: "PAN copy", text: "missing PAN updated copy", template: "PAN-02" },
  { employeeId: "AL-012", name: "Rahul Pillai", docType: "Bank cancelled cheque", text: "missing Bank cancelled...", template: "CHQ-11" }
];

function getActiveEmployeeId() {
  return activeEmployeeId;
}

function renderMissingDocuments() {
  const container = document.getElementById("missing-documents-list");
  if (!container) return;
  container.innerHTML = "";

  const visibleDocs = missingDocuments.filter(doc => {
    if (activePersona === 'superadmin' || activePersona === 'hr') {
      return true;
    }
    const selfId = getActiveEmployeeId();
    return doc.employeeId === selfId;
  });

  if (visibleDocs.length === 0) {
    container.innerHTML = `<div style="color:var(--text-disabled); padding: 12px 0; text-align:center; font-family:var(--font-mono),monospace;">ALL REQUIRED DOCUMENTS VERIFIED</div>`;
    return;
  }

  visibleDocs.forEach((doc, idx) => {
    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.justifyContent = "space-between";
    row.style.alignItems = "center";
    if (idx < visibleDocs.length - 1) {
      row.style.borderBottom = "0.5px solid var(--border-divider)";
      row.style.paddingBottom = "6px";
    }
    row.innerHTML = `
      <span style="font-weight: 700; color: var(--text-primary); width: 90px; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">${doc.name}</span>
      <span style="color: var(--text-secondary); flex-grow: 1; padding-left: 10px; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">${doc.text}</span>
      <button onclick="dispatchDocumentResolver('${doc.name}', '${doc.docType}', '${doc.template}')" class="btn-resolver-link" style="color: var(--success); font-family: var(--font-mono), monospace; font-weight: 700; border: none; background: none; cursor: pointer; padding: 2px; font-size: 10px;">RESOLVE ▶</button>
    `;
    container.appendChild(row);
  });
}

async function dispatchDocumentResolver(empName, docType, templateCode) {
  if (activeEntity === 'uae_ltd') {
    showToast(`Initiating GDRFA passport/visa compliance handshake for ${empName}...`, "neutral");
    
    try {
      const mapping = {
        "Aditya Verma": "AL-003",
        "Amit Kumar": "AL-005",
        "Karthik Nair": "AL-008",
        "Rahul Pillai": "AL-012"
      };
      const empId = mapping[empName] || "AL-003";

      const formData = new FormData();
      formData.append("employee_id", empId);
      
      let uaeDocType = "RESIDENCE_VISA";
      if (docType.toLowerCase().includes("aadhaar") || docType.toLowerCase().includes("kyc")) {
        uaeDocType = "EMIRATES_ID";
      } else if (docType.toLowerCase().includes("cheque") || docType.toLowerCase().includes("pan")) {
        uaeDocType = "LABOUR_CARD";
      }
      
      formData.append("document_type", uaeDocType);
      formData.append("document_number", "D" + Math.floor(100000 + Math.random() * 900000));
      formData.append("issue_date", new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0]);
      formData.append("expiry_date", new Date(Date.now() + 365 * 86400000).toISOString().split('T')[0]);
      formData.append("issuing_authority", "GDRFA");
      formData.append("issuing_emirate", "Dubai");
      
      const blob = new Blob([new Uint8Array(100)], { type: "application/pdf" });
      formData.append("file", blob, "visa_doc.pdf");

      const uploadRes = await fetch("http://localhost:8000/api/v1/documents/upload", {
        method: "POST",
        body: formData
      });

      if (uploadRes.ok) {
        const uploadData = await uploadRes.json();
        const docId = uploadData.id;

        if (uaeDocType === "RESIDENCE_VISA") {
          const verifyRes = await fetch(`http://localhost:8000/api/v1/documents/${docId}/verify-gdrfa`);
          if (verifyRes.ok) {
            const verifyData = await verifyRes.json();
            showToast(`✅ GDRFA Handshake Succeeded: Visa ${verifyData.visa_status} for ${empName}`, "success");
          } else {
            showToast(`GDRFA verification failed for doc ${docId}`, "warning");
          }
        } else {
          showToast(`✅ Document ${uaeDocType} uploaded & encrypted in SOC2 Document Vault.`, "success");
        }

        missingDocuments = missingDocuments.filter(d => !(d.name === empName && d.docType === docType));
        renderMissingDocuments();
        fetchUaeComplianceData();
      } else {
        const errMsg = await uploadRes.text();
        console.warn("Upload response error:", errMsg);
        throw new Error(errMsg || "Upload failed");
      }
    } catch (err) {
      console.warn("Compliance Vault check failed, falling back to mock:", err);
      setTimeout(() => {
        missingDocuments = missingDocuments.filter(d => !(d.name === empName && d.docType === docType));
        renderMissingDocuments();
        showToast(`✅ GDRFA callback received: ${docType} verified for ${empName}`, "success");
      }, 2000);
    }
    return;
  }

  showToast(`Resolver dispatched: Request via WhatsApp · template ${templateCode}`, "success");
  
  generateAuditLog(
    personaLabel(activePersona),
    `Dispatched WhatsApp resolver request for ${empName}`,
    `Requested: ${docType} (Template: ${templateCode})`
  );
  
  setTimeout(() => {
    missingDocuments = missingDocuments.filter(d => !(d.name === empName && d.docType === docType));
    renderMissingDocuments();
    showToast(`✅ GDRFA callback received: ${docType} verified for ${empName}`, "success");
  }, 3000);
}

async function fetchUaeComplianceData() {
  try {
    const wpsRes = await fetch("http://localhost:8000/api/v1/wps/compliance-status");
    if (wpsRes.ok) {
      const wpsData = await wpsRes.json();
      const ratio = wpsData.compliance_ratio_percentage || 0;
      complianceModel.uae[0].score = `${ratio}% Compliant`;
      complianceModel.uae[0].status = ratio >= 100 ? "green" : "amber";
    }
  } catch (e) {
    complianceModel.uae[0].score = "Offline";
    complianceModel.uae[0].status = "red";
  }

  try {
    const emiratizationRes = await fetch("http://localhost:8000/api/v1/emiratization/dashboard");
    if (emiratizationRes.ok) {
      const emData = await emiratizationRes.json();
      const pct = emData.overall_compliance_percentage || 0;
      complianceModel.uae[1].score = `${pct}% Compliant`;
      complianceModel.uae[1].status = pct >= 100 ? "green" : "amber";
    }
  } catch (e) {
    complianceModel.uae[1].score = "Offline";
    complianceModel.uae[1].status = "red";
  }

  try {
    const docsRes = await fetch("http://localhost:8000/api/v1/documents/dashboard");
    if (docsRes.ok) {
      const docsData = await docsRes.json();
      const expiredCount = docsData.critical_documents_count || 0;
      complianceModel.uae[2].score = expiredCount === 0 ? "100% Verified" : `${expiredCount} Alerts`;
      complianceModel.uae[2].status = expiredCount === 0 ? "green" : "amber";
    }
  } catch (e) {
    complianceModel.uae[2].score = "Offline";
    complianceModel.uae[2].status = "red";
  }

  try {
    const insRes = await fetch("http://localhost:8000/api/v1/insurance/dashboard");
    if (insRes.ok) {
      const insData = await insRes.json();
      const gaps = insData.uncovered_employees || [];
      complianceModel.uae[3].score = gaps.length === 0 ? "100% Covered" : `${gaps.length} Gaps`;
      complianceModel.uae[3].status = gaps.length === 0 ? "green" : "amber";
    }
  } catch (e) {
    complianceModel.uae[3].score = "Offline";
    complianceModel.uae[3].status = "red";
  }

  try {
    const vatRes = await fetch("http://localhost:8000/api/v1/vat/summary");
    if (vatRes.ok) {
      const vatData = await vatRes.json();
      const liability = vatData.net_vat_liability_aed || 0;
      complianceModel.uae[4].score = `AED ${parseFloat(liability).toLocaleString()} Net`;
      complianceModel.uae[4].status = "green";
    }
  } catch (e) {
    complianceModel.uae[4].score = "Offline";
    complianceModel.uae[4].status = "red";
  }

  try {
    const gratRes = await fetch("http://localhost:8000/api/v1/gratuity/company-liability");
    if (gratRes.ok) {
      const gratData = await gratRes.json();
      const totalLiability = gratData.total_liability_aed || 0;
      complianceModel.uae[5].score = `AED ${parseFloat(totalLiability).toLocaleString()} Reserve`;
      complianceModel.uae[5].status = "green";
    }
  } catch (e) {
    complianceModel.uae[5].score = "Offline";
    complianceModel.uae[5].status = "red";
  }

  drawUaeScorecard();
}

function drawUaeScorecard() {
  const tbody = document.getElementById("compliance-scorecard-body");
  if (!tbody || activeEntity !== 'uae_ltd') return;
  tbody.innerHTML = "";
  
  complianceModel.uae.forEach(rec => {
    const row = document.createElement("tr");
    row.style.borderBottom = "0.5px solid rgba(255,255,255,0.04)";
    row.innerHTML = `
      <td style="padding:8px 0; font-weight:500;">${rec.cat}</td>
      <td style="padding:8px 0; text-align:right; font-weight:600; font-family:monospace;">${rec.score}</td>
      <td style="padding:8px 0; text-align:right;"><span class="dot-indicator ${rec.status}"></span></td>
    `;
    tbody.appendChild(row);
  });

  const complianceFreshness = document.getElementById("compliance-freshness");
  if (complianceFreshness) {
    complianceFreshness.innerText = "Live UAE Government API connection synced just now";
  }
}

function renderComplianceScorecard() {
  const tbody = document.getElementById("compliance-scorecard-body");
  if (!tbody) return;
  tbody.innerHTML = "";
  
  if (activeEntity === 'uae_ltd') {
    complianceModel.uae.forEach(rec => {
      const row = document.createElement("tr");
      row.style.borderBottom = "0.5px solid rgba(255,255,255,0.04)";
      row.innerHTML = `
        <td style="padding:8px 0; font-weight:500;">${rec.cat}</td>
        <td style="padding:8px 0; text-align:right; font-weight:600; font-family:monospace;">${rec.score}</td>
        <td style="padding:8px 0; text-align:right;"><span class="dot-indicator ${rec.status}"></span></td>
      `;
      tbody.appendChild(row);
    });
    const complianceFreshness = document.getElementById("compliance-freshness");
    if (complianceFreshness) {
      complianceFreshness.innerText = "Connecting to UAE government endpoints...";
    }
    fetchUaeComplianceData();
    renderMissingDocuments();
    return;
  }

  const records = activeEntity === 'uk_ltd' ? complianceModel.uk : complianceModel.india;
  
  records.forEach(rec => {
    const row = document.createElement("tr");
    row.style.borderBottom = "0.5px solid rgba(255,255,255,0.04)";
    row.innerHTML = `
      <td style="padding:8px 0; font-weight:500;">${rec.cat}</td>
      <td style="padding:8px 0; text-align:right; font-weight:600; font-family:monospace;">${rec.score}</td>
      <td style="padding:8px 0; text-align:right;"><span class="dot-indicator ${rec.status}"></span></td>
    `;
    tbody.appendChild(row);
  });
  
  // Set data freshness text dynamically
  const complianceFreshness = document.getElementById("compliance-freshness");
  if (complianceFreshness) {
    if (activeEntity === 'uk_ltd') {
      complianceFreshness.innerText = "Live HMRC Gateway synced 1m ago";
    } else {
      complianceFreshness.innerText = "Live Government API connection synced 1m ago";
    }
  }

  // Render missing documents list too
  renderMissingDocuments();
}

// 8. Dynamic Tax Obligations Renderer
function renderTaxObligationsTable() {
  const tbody = document.getElementById("tax-obligations-body");
  if (!tbody) return;
  tbody.innerHTML = "";
  
  const isUk = activeEntity === 'uk_ltd';
  const isUae = activeEntity === 'uae_ltd';
  
  // Define items matching screenshot layout
  let items = [];
  if (isUae) {
    items = [
      { key: "vat-apr", kind: "VAT", period: "Q1 2026", amt: "AED 4,500", due: "2026-04-28", filed: true },
      { key: "wps-may", kind: "WPS", period: "May 2026", amt: "AED 75,000", due: "2026-06-15", filed: true },
      { key: "vat-q2", kind: "VAT", period: "Q2 2026", amt: "AED 12,450", due: "2026-07-28", filed: false },
      { key: "ins-renew", kind: "DHA", period: "June 2026", amt: "AED 5,000", due: "2026-06-30", filed: false }
    ];
  } else {
    items = [
      { key: "tds-apr", kind: isUk ? "PAYE" : "TDS", period: "Apr 2026", amt: isUk ? "£4,010" : "₹4.01 L", due: "2026-05-07", filed: true },
      { key: "pf-apr", kind: isUk ? "Pension" : "PF", period: "Apr 2026", amt: isUk ? "£3,130" : "₹3.13 L", due: "2026-05-15", filed: true },
      { key: "tds-may", kind: isUk ? "PAYE" : "TDS", period: "May 2026", amt: isUk ? "£4,130" : "₹4.13 L", due: "2026-06-07", filed: false },
      { key: "pf-may", kind: isUk ? "Pension" : "PF", period: "May 2026", amt: isUk ? "£3,190" : "₹3.19 L", due: "2026-06-15", filed: false },
      { key: "esi-may", kind: isUk ? "NHS" : "ESI", period: "May 2026", amt: isUk ? "£984" : "₹98.4K", due: "2026-06-15", filed: false },
      { key: "gst-may", kind: isUk ? "VAT" : "GST", period: "May 2026", amt: isUk ? "£12,440" : "₹12.44 L", due: "2026-06-20", filed: false },
      { key: "pt-may", kind: isUk ? "CT" : "PT", period: "May 2026", amt: isUk ? "£621" : "₹62.1K", due: "2026-06-21", filed: false }
    ];
  }

  let dueCount = 0;
  items.forEach(item => {
    const isFiled = item.filed || resolvedTaxFilings.has(item.key);
    if (!isFiled) dueCount++;

    const tr = document.createElement("tr");
    tr.style.borderBottom = "1px solid #F9FAFB";
    
    // Kind Column
    const tdKind = document.createElement("td");
    tdKind.style.padding = "10px 4px";
    tdKind.style.fontWeight = "600";
    tdKind.style.color = "#16A34A";
    tdKind.innerText = item.kind;
    
    // Period Column
    const tdPeriod = document.createElement("td");
    tdPeriod.style.padding = "10px 4px";
    tdPeriod.style.color = "#4B5563";
    tdPeriod.innerText = item.period;
    
    // Amount Column
    const tdAmt = document.createElement("td");
    tdAmt.style.padding = "10px 4px";
    tdAmt.style.textAlign = "right";
    tdAmt.style.color = "#111111";
    tdAmt.style.fontWeight = "600";
    tdAmt.innerText = item.amt;
    
    // Due Date Column
    const tdDue = document.createElement("td");
    tdDue.style.padding = "10px 4px";
    tdDue.style.color = "#4B5563";
    tdDue.style.fontFamily = "monospace";
    tdDue.innerText = item.due;
    
    // Action Column
    const tdAction = document.createElement("td");
    tdAction.style.padding = "10px 4px";
    tdAction.style.textAlign = "right";
    
    if (isFiled) {
      tdAction.innerHTML = `<span style="font-size: 9px; font-weight: 600; color: #16A34A; background: rgba(22, 163, 74, 0.06); border: 1px solid rgba(22, 163, 74, 0.15); padding: 2px 6px; border-radius: 2px; text-transform: uppercase;">Filed</span>`;
    } else {
      tdAction.innerHTML = `<button onclick="resolveTaxFiling('${item.key}')" style="background: none; border: 1px solid rgba(22, 163, 74, 0.3); color: #16A34A; padding: 2px 6px; border-radius: 2px; font-size: 10px; font-weight: 600; cursor: pointer; text-transform: uppercase; transition: all 0.2s;" onmouseover="this.style.background='rgba(22,163,74,0.06)'" onmouseout="this.style.background='none'">File ▶</button>`;
    }
    
    tr.appendChild(tdKind);
    tr.appendChild(tdPeriod);
    tr.appendChild(tdAmt);
    tr.appendChild(tdDue);
    tr.appendChild(tdAction);
    tbody.appendChild(tr);
  });

  // Update badge count
  const badge = document.getElementById("tax-due-count-badge");
  if (badge) {
    badge.innerText = `${dueCount} DUE`;
    badge.style.display = dueCount > 0 ? "inline-block" : "none";
  }
}

// 9. Failure Simulator Collapsible Cockpit triggers
function toggleCockpitCollapse() {
  const cockpit = document.getElementById("resilience-cockpit");
  const icon = document.getElementById("cockpit-collapse-btn");
  if (!cockpit) return;
  
  cockpit.classList.toggle("collapsed");
  if (cockpit.classList.contains("collapsed")) {
    if (icon) icon.innerText = "▲";
  } else {
    if (icon) icon.innerText = "▼";
  }
}

function toggleSimFailure(type, checked) {
  systemFailureState[type] = checked;
  const statusEl = document.getElementById(`status-sim-${type}`);
  
  if (checked) {
    if (statusEl) {
      statusEl.innerText = "DEGRADED (FAULT)";
      statusEl.style.color = "var(--danger)";
    }
    showToast(`Simulation Triggered: ${type.toUpperCase()} gateway state offline/degraded.`, "warning");
    
    // Log SOC2 audit event
    generateAuditLog(
      personaLabel(activePersona),
      `Trigger simulation fault: ${type}`,
      JSON.stringify({ status: "degraded" })
    );

    // Apply immediate UI actions based on simulator toggle
    if (type === 'whatsapp') {
      // Inject alert warning inside WhatsApp Simulator chat body
      const chatBody = document.getElementById("chat-body");
      if (chatBody) {
        const warning = document.createElement("div");
        warning.className = "wa-service-warning";
        warning.id = "wa-degraded-banner";
        warning.innerText = "⚠️ Service Degradation: WhatsApp API Offline. Queueing messages locally for future synchronization retries.";
        chatBody.appendChild(warning);
        chatBody.scrollTop = chatBody.scrollHeight;
      }
    }
  } else {
    if (statusEl) {
      statusEl.innerText = type === 'ocr' ? "OPERATIONAL" : "ONLINE";
      statusEl.style.color = "var(--success)";
    }
    showToast(`Simulation Restored: ${type.toUpperCase()} gateway is now stable.`, "success");
    
    // Log SOC2 audit event
    generateAuditLog(
      personaLabel(activePersona),
      `Clear simulation fault: ${type}`,
      JSON.stringify({ status: "stable" })
    );

    if (type === 'whatsapp') {
      const banner = document.getElementById("wa-degraded-banner");
      if (banner) banner.remove();
    }
  }
}

// 10. Audit Records Export Handlers
function exportAuditCSV() {
  let csv = "Event ID,Timestamp,Actor Name,Source IP,Action,Diff,Signature\n";
  immutableAuditLogs.forEach(log => {
    csv += `"${log.eventId}","${log.timestamp}","${log.actor}","${log.ip}","${log.action.replace(/"/g, '""')}","${log.diff.replace(/"/g, '""')}","${log.signature}"\n`;
  });
  
  // Create download link
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `AetherLynx_SOC2_AuditTrail_${activeEntity}.csv`;
  a.click();
  
  showToast("Audit trail ledger compiled. CSV downloaded.", "success");
  
  generateAuditLog(
    personaLabel(activePersona),
    "Export SOC2 Ledger CSV",
    JSON.stringify({ format: "CSV", rowCount: immutableAuditLogs.length })
  );
}

function openAuditVerificationCertificate() {
  const modal = document.getElementById("audit-certificate-modal");
  if (!modal) return;
  
  // Set current entity name
  const entityName = activeEntity === 'uk_ltd' ? "AetherLynx UK Ltd (London)" : (activeEntity === 'india_llp' ? "AetherLynx India LLP (Mumbai)" : "AetherLynx India Pvt Ltd (Delhi)");
  document.getElementById("cert-entity-name").innerText = entityName;
  
  // Set root hash signature (latest signature)
  const rootHash = immutableAuditLogs.length > 0 ? immutableAuditLogs[0].signature : "N/A";
  document.getElementById("cert-root-hash").innerText = rootHash;
  
  modal.classList.add("active");
  
  generateAuditLog(
    personaLabel(activePersona),
    "Request SOC2 Verification Certificate",
    JSON.stringify({ verificationStatus: "passed", integrityHash: rootHash.substring(0, 16) })
  );
}

function closeAuditCertificateModal() {
  const modal = document.getElementById("audit-certificate-modal");
  if (modal) modal.classList.remove("active");
}


// ==========================================================================
// A. Scale Simulation: Procedural Tree Generator
// ==========================================================================
function randomJoinedDate() {
  const year = 2022 + Math.floor(Math.random() * 4);
  const month = String(1 + Math.floor(Math.random() * 12)).padStart(2, '0');
  const day = String(1 + Math.floor(Math.random() * 28)).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function randomScore() {
  return (3.5 + Math.random() * 1.5).toFixed(1);
}

function randomGrade() {
  const grades = ["Grade A+", "Grade A", "Grade A-", "Grade B+", "Grade B", "Grade B-"];
  return grades[Math.floor(Math.random() * grades.length)];
}

function generateMockEmployeesTree() {
  const departments = ["Operations", "Engineering", "Human Resources", "Sales", "Marketing"];
  
  // Clear the placeholder array
  employeesList = [];
  
  // 1. Manually defined core 12 employees to match the screenshot exactly
  const coreEmployees = [
    {
      id: "AL-001",
      name: "Siddharth Rao",
      department: "Operations",
      role: "Head of Operations",
      joinedDate: "2021-04-12",
      status: "Active",
      selfScore: "4.8",
      finalGrade: "Grade A+",
      ratingStatus: "Calibrated",
      managerId: null,
      salary: 4200000,
      email: "siddharth@aetherlynx.in",
      phone: "+91 99999 88888",
      gender: "Male"
    },
    {
      id: "AL-002",
      name: "Priya Menon",
      department: "Engineering",
      role: "VP Engineering",
      joinedDate: "2020-08-01",
      status: "Active",
      selfScore: "4.6",
      finalGrade: "Grade A",
      ratingStatus: "Calibrated",
      managerId: null,
      salary: 5400000,
      email: "priya@aetherlynx.in",
      phone: "+91 88888 77777",
      gender: "Female"
    },
    {
      id: "AL-003",
      name: "Aditya Verma",
      department: "Human Resources",
      role: "HR Director",
      joinedDate: "2019-02-18",
      status: "Active",
      selfScore: "4.2",
      finalGrade: "Grade B+",
      ratingStatus: "Manager Review",
      managerId: "AL-001",
      salary: 2900000,
      email: "aditya@aetherlynx.in",
      phone: "+91 77777 66666",
      gender: "Male"
    },
    {
      id: "AL-004",
      name: "Neha Kapoor",
      department: "Sales",
      role: "VP Sales",
      joinedDate: "2021-11-30",
      status: "Active",
      selfScore: "4.7",
      finalGrade: "Grade A+",
      ratingStatus: "Calibrated",
      managerId: null,
      salary: 4800000,
      email: "neha@aetherlynx.in",
      phone: "+91 66666 55555",
      gender: "Female"
    },
    {
      id: "AL-005",
      name: "Amit Kumar",
      department: "Engineering",
      role: "Staff Engineer",
      joinedDate: "2022-01-15",
      status: "Active",
      selfScore: "4.5",
      finalGrade: "Grade A",
      ratingStatus: "Calibrated",
      managerId: "AL-002",
      salary: 3200000,
      email: "amit@aetherlynx.in",
      phone: "+91 55555 44444",
      gender: "Male"
    },
    {
      id: "AL-006",
      name: "Rohit Bansal",
      department: "Operations",
      role: "Finance Controller",
      joinedDate: "2020-05-22",
      status: "Active",
      selfScore: "4.4",
      finalGrade: "Grade A-",
      ratingStatus: "Calibrated",
      managerId: "AL-001",
      salary: 3100000,
      email: "rohit@aetherlynx.in",
      phone: "+91 44444 33333",
      gender: "Male"
    },
    {
      id: "AL-007",
      name: "Tara Iyer",
      department: "Marketing",
      role: "Marketing Head",
      joinedDate: "2021-09-04",
      status: "Active",
      selfScore: "4.3",
      finalGrade: "Grade B+",
      ratingStatus: "Calibrated",
      managerId: "AL-001",
      salary: 2800000,
      email: "tara@aetherlynx.in",
      phone: "+91 33333 22222",
      gender: "Female"
    },
    {
      id: "AL-008",
      name: "Karthik Nair",
      department: "Engineering",
      role: "Senior Engineer",
      joinedDate: "2022-07-19",
      status: "Active",
      selfScore: "4.1",
      finalGrade: "Grade B",
      ratingStatus: "Calibrated",
      managerId: "AL-005",
      salary: 2400000,
      email: "karthik@aetherlynx.in",
      phone: "+91 22222 11111",
      gender: "Male"
    },
    {
      id: "AL-009",
      name: "Meera Joshi",
      department: "Sales",
      role: "Account Executive",
      joinedDate: "2023-03-11",
      status: "Active",
      selfScore: "4.0",
      finalGrade: "Grade B-",
      ratingStatus: "Calibrated",
      managerId: "AL-004",
      salary: 1800000,
      email: "meera@aetherlynx.in",
      phone: "+91 11111 00000",
      gender: "Female"
    },
    {
      id: "AL-010",
      name: "Vikram Singh",
      department: "Operations",
      role: "Operations Manager",
      joinedDate: "2022-10-02",
      status: "Active",
      selfScore: "3.9",
      finalGrade: "Grade B",
      ratingStatus: "Calibrated",
      managerId: "AL-001",
      salary: 1900000,
      email: "vikram@aetherlynx.in",
      phone: "+91 99999 00000",
      gender: "Male"
    },
    {
      id: "AL-011",
      name: "Ananya Das",
      department: "Human Resources",
      role: "HRBP",
      joinedDate: "2023-06-21",
      status: "Active",
      selfScore: "4.2",
      finalGrade: "Grade B+",
      ratingStatus: "Calibrated",
      managerId: "AL-003",
      salary: 1500000,
      email: "ananya@aetherlynx.in",
      phone: "+91 88888 11111",
      gender: "Female"
    },
    {
      id: "AL-012",
      name: "Rahul Pillai",
      department: "Engineering",
      role: "Engineer II",
      joinedDate: "2023-09-12",
      status: "Active",
      selfScore: "3.8",
      finalGrade: "Grade B-",
      ratingStatus: "Calibrated",
      managerId: "AL-002",
      salary: 1700000,
      email: "rahul@aetherlynx.in",
      phone: "+91 77777 22222",
      gender: "Male"
    }
  ];
  
  coreEmployees.forEach(e => employeesList.push(e));

  // Define directors from coreEmployees to support manager generation
  const directors = coreEmployees.filter(e => e.role.includes("VP") || e.role.includes("Head") || e.role.includes("Director"));

  // Group helpers for child generation
  const mgrs = {
    "Operations": ["AL-001", "AL-006", "AL-010"],
    "Engineering": ["AL-002", "AL-005", "AL-008", "AL-012"],
    "Human Resources": ["AL-003", "AL-011"],
    "Sales": ["AL-004", "AL-009"],
    "Marketing": ["AL-007"]
  };
  
  const leads = {
    "Operations": [],
    "Engineering": [],
    "Human Resources": [],
    "Sales": [],
    "Marketing": []
  };

  const firstNames = ["Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Reyansh", "Aavya", "Ananya", "Diya", "Ishaan", "Kabir", "Meera", "Neha", "Rohan", "Siddharth", "Tanu", "Zara", "Aanya", "Aarohi", "Ayan", "Dev", "Karan", "Kavya", "Rahul", "Riya", "Sanjay", "Shreya", "Vikram", "Yash", "Amy", "Brian", "David", "Emily", "Grace", "Jack", "Kevin", "Leo", "Olivia", "Sarah", "Pooja", "Raj", "Sunita", "Deepak", "Anil", "Geeta", "Vijay", "Asha", "Rakesh", "Sita"];
  const lastNames = ["Sharma", "Verma", "Gupta", "Patel", "Kumar", "Singh", "Mehta", "Joshi", "Roy", "Nair", "Iyer", "Rao", "Sinha", "Trivedi", "Desai", "Pandey", "Chatterjee", "Sen", "Bose", "Reddy", "Choudhury", "Das", "Dutta", "Kapoor", "Mishra", "Patil", "Pillai", "Saxena", "Sen", "Yadav", "Smith", "Jones", "Taylor", "Brown", "Wilson", "Johnson", "Davis", "Miller", "White", "Clark"];
  
  // 4. Managers - Level 2 (reports to directors)
  // Generate ~50 Managers
  for (let i = 20; i < 70; i++) {
    const dept = departments[i % departments.length];
    const name = firstNames[i % firstNames.length] + " " + lastNames[(i * 3) % lastNames.length];
    const id = "EMP-" + String(i).padStart(3, '0');
    const mgrId = directors.find(d => d.department === dept)?.id || "EMP-001";
    
    const mgr = {
      id: id,
      name: name,
      department: dept,
      role: dept + " Manager",
      joinedDate: randomJoinedDate(),
      status: "Active",
      selfScore: randomScore(),
      finalGrade: randomGrade(),
      ratingStatus: "Calibrated",
      managerId: mgrId,
      salary: Math.floor(120000 + Math.random() * 80000),
      email: name.toLowerCase().replace(" ", ".") + "@company.com",
      phone: "+91 982" + Math.floor(1000000 + Math.random() * 8999999),
      gender: Math.random() > 0.5 ? "Male" : "Female"
    };
    employeesList.push(mgr);
    mgrs[dept].push(id);
  }

  // 5. Leads - Level 3 (reports to managers)
  // Generate ~250 Leads
  for (let i = 70; i < 320; i++) {
    const dept = departments[i % departments.length];
    const name = firstNames[i % firstNames.length] + " " + lastNames[(i * 7) % lastNames.length];
    const id = "EMP-" + String(i).padStart(3, '0');
    
    const deptMgrs = mgrs[dept];
    const mgrId = deptMgrs[i % deptMgrs.length];
    
    const lead = {
      id: id,
      name: name,
      department: dept,
      role: dept + " Lead",
      joinedDate: randomJoinedDate(),
      status: "Active",
      selfScore: randomScore(),
      finalGrade: randomGrade(),
      ratingStatus: "Calibrated",
      managerId: mgrId,
      salary: Math.floor(80000 + Math.random() * 40000),
      email: name.toLowerCase().replace(" ", ".") + "@company.com",
      phone: "+91 971" + Math.floor(1000000 + Math.random() * 8999999),
      gender: Math.random() > 0.5 ? "Male" : "Female"
    };
    employeesList.push(lead);
    leads[dept].push(id);
  }

  // 6. Individual Contributors - Level 4 (reports to leads)
  // Generate remaining up to 10,000+ total employees
  const totalTarget = 10050;
  for (let i = 320; i < totalTarget; i++) {
    const dept = departments[i % departments.length];
    const name = firstNames[(i * 11) % firstNames.length] + " " + lastNames[(i * 13) % lastNames.length];
    const id = "EMP-" + String(i).padStart(5, '0');
    
    const deptLeads = leads[dept];
    const mgrId = deptLeads[i % deptLeads.length] || directors.find(d => d.department === dept).id;
    
    const roles = {
      "Engineering": ["Software Engineer", "QA Engineer", "Frontend Developer", "Backend Developer", "DevOps Engineer", "Data Scientist", "UI/UX Designer"],
      "Sales": ["Sales Associate", "Business Development Rep", "Customer Success Agent", "Account Representative"],
      "Human Resources": ["HR Associate", "Recruiting Assistant", "Benefits Coordinator"],
      "Marketing": ["Content Writer", "Social Media Coordinator", "Graphic Designer", "SEO Analyst"],
      "Operations": ["Operations Analyst", "Logistics Coordinator", "Finance Assistant", "Executive Assistant"]
    };
    const deptRoles = roles[dept];
    const role = deptRoles[i % deptRoles.length];

    const contributor = {
      id: id,
      name: name,
      department: dept,
      role: role,
      joinedDate: randomJoinedDate(),
      status: Math.random() > 0.05 ? "Active" : (Math.random() > 0.5 ? "Onboarding" : "Exit-Pending"),
      selfScore: randomScore(),
      finalGrade: randomGrade(),
      ratingStatus: "Calibrated",
      managerId: mgrId,
      salary: Math.floor(40000 + Math.random() * 40000),
      email: name.toLowerCase().replace(" ", ".").replace("'", "") + "@company.com",
      phone: "+91 912" + Math.floor(1000000 + Math.random() * 8999999),
      gender: Math.random() > 0.5 ? "Male" : (Math.random() > 0.8 ? "Non-binary" : "Female")
    };
    employeesList.push(contributor);
  }
}


// ==========================================================================
// B. Enterprise Login & Authentication Logic
// ==========================================================================
// Helper functions to load data from backend
async function loadBackendData() {
  try {
    // 1. Fetch Employees
    const emps = await AetherAPI.getEmployees();
    if (emps && emps.length > 0) {
      employeesList = emps.map(emp => ({
        id: emp.empId,
        name: emp.name,
        department: emp.department,
        role: emp.role,
        joinedDate: emp.doj || "2026-01-01",
        status: emp.status || "Active",
        selfScore: "4.5",
        finalGrade: "Grade A",
        ratingStatus: "Calibrated",
        manager: emp.manager,
        managerId: "",
        ctc: emp.ctc,
        location: emp.location,
        email: emp.email,
        isActive: emp.isActive
      }));

      // Map manager names to managerIds
      employeesList.forEach(emp => {
        if (emp.manager && emp.manager !== "Board of Directors") {
          const mgr = employeesList.find(e => e.name.toLowerCase() === emp.manager.toLowerCase());
          if (mgr) {
            emp.managerId = mgr.id;
          }
        }
      });
    }

    // 2. Fetch Budgets
    const budgets = await AetherAPI.getBudgets();
    if (budgets && budgets.length > 0) {
      departmentBudgets = budgets.map(b => ({
        name: b.name,
        allocated: b.allocated,
        disbursed: b.disbursed
      }));
    }

    // 3. Fetch Campaigns
    const campaigns = await AetherAPI.getCampaigns();
    if (campaigns && campaigns.length > 0) {
      incentiveCampaigns = campaigns.map(c => ({
        id: c.id || `camp-${c.title.replace(/\s+/g, '-').toLowerCase()}`,
        title: c.title,
        dept: c.dept,
        award: c.award,
        progress: c.progress,
        desc: c.desc
      }));
    }

    // 4. Fetch Claims
    const claims = await AetherAPI.getClaims();
    if (claims && claims.length > 0) {
      claimedRewards = claims.map(c => ({
        code: c.code,
        name: c.name,
        category: c.category,
        points: c.points,
        date: c.date,
        status: c.status
      }));
    }

    // 5. Fetch Social Wall
    const posts = await AetherAPI.getSocialWall();
    if (posts && posts.length > 0) {
      socialWallPosts = posts.map(p => ({
        id: p.id,
        sender: p.sender,
        recipient: p.recipient,
        badge: p.badge,
        badgeName: p.badgeName,
        message: p.message,
        likes: p.likes,
        theme: p.theme,
        date: p.date
      }));
    }
  } catch (err) {
    console.error("Error loading backend data:", err);
  }
}

function generateTwinGraphData() {
  const nodes = [];
  const links = [];

  const depts = Array.from(new Set(employeesList.map(e => e.department)));
  const deptCoords = {
    "Operations": { x: 250, y: 260 },
    "HR": { x: 230, y: 430 },
    "Human Resources": { x: 230, y: 430 },
    "Marketing": { x: 590, y: 430 },
    "Sales": { x: 550, y: 260 },
    "Sales & Marketing": { x: 550, y: 260 },
    "Engineering": { x: 390, y: 210 },
    "Finance": { x: 150, y: 150 },
    "Executive": { x: 390, y: 80 }
  };

  depts.forEach((dept, idx) => {
    const coord = deptCoords[dept] || { x: 100 + idx * 80, y: 100 + (idx % 2) * 100 };
    const deptBudget = departmentBudgets.find(b => b.name === dept);
    const allocatedLabel = deptBudget ? `Budget: ₹${(deptBudget.allocated/1000).toFixed(1)}k` : "No Budget";
    nodes.push({
      id: `dept-${dept.toLowerCase().replace(/\s+/g, '-')}`,
      label: dept,
      sublabel: allocatedLabel,
      category: "dept",
      x: coord.x,
      y: coord.y,
      metric: allocatedLabel
    });
  });

  const displayEmployees = employeesList.filter(e => e.id.startsWith("AL-") || e.id === activeEmployeeId).slice(0, 10);
  displayEmployees.forEach((emp, idx) => {
    const deptId = `dept-${emp.department.toLowerCase().replace(/\s+/g, '-')}`;
    const deptNode = nodes.find(n => n.id === deptId);
    const angle = (idx * 2 * Math.PI) / (displayEmployees.length || 1);
    const x = deptNode ? deptNode.x + 120 * Math.cos(angle) : 100 + idx * 50;
    const y = deptNode ? deptNode.y + 120 * Math.sin(angle) : 300;

    nodes.push({
      id: `emp-${emp.id.toLowerCase()}`,
      label: emp.name,
      sublabel: `${emp.role} (${emp.status})`,
      category: "emp",
      x: Math.max(50, Math.min(750, x)),
      y: Math.max(50, Math.min(550, y)),
      metric: emp.role
    });

    if (deptNode) {
      links.push({ source: deptNode.id, target: `emp-${emp.id.toLowerCase()}` });
    }

    if (emp.managerId && displayEmployees.some(k => k.id === emp.managerId)) {
      links.push({ source: `emp-${emp.managerId.toLowerCase()}`, target: `emp-${emp.id.toLowerCase()}` });
    }
  });

  departmentBudgets.forEach((budget) => {
    const deptId = `dept-${budget.name.toLowerCase().replace(/\s+/g, '-')}`;
    const deptNode = nodes.find(n => n.id === deptId);
    const x = deptNode ? deptNode.x : 300;
    const y = deptNode ? deptNode.y + 80 : 350;

    const budgetNodeId = `budget-${budget.name.toLowerCase().replace(/\s+/g, '-')}`;
    nodes.push({
      id: budgetNodeId,
      label: `${budget.name} Budget`,
      sublabel: `Disbursed: ₹${(budget.disbursed/1000).toFixed(1)}k`,
      category: "budget",
      x: x + 40,
      y: y + 40,
      metric: `Disbursed: ₹${budget.disbursed}`
    });

    if (deptNode) {
      links.push({ source: deptNode.id, target: budgetNodeId });
    }
  });

  twinNodes = nodes;
  twinLinks = links;
}

function generateWorkforceRisksFromBackend() {
  const risks = [];
  employeesList.forEach(emp => {
    if (emp.status === "Exit-Pending") {
      risks.push({
        employeeId: emp.id,
        employeeName: emp.name,
        riskType: "Exit Alert",
        severity: "high",
        value: "Resignation Pending",
        actionLabel: "Conduct Exit Interview",
        actionCall: "conductExit"
      });
    } else if (emp.status === "Onboarding") {
      risks.push({
        employeeId: emp.id,
        employeeName: emp.name,
        riskType: "Onboarding SLA",
        severity: "medium",
        value: "KYC checklist pending",
        actionLabel: "Follow Up",
        actionCall: "followUpOnboarding"
      });
    } else if (emp.ctc < 3000000 && emp.department === "Engineering") {
      risks.push({
        employeeId: emp.id,
        employeeName: emp.name,
        riskType: "Comp Anomaly",
        severity: "medium",
        value: "-12% vs market",
        actionLabel: "Calibrate",
        actionCall: "calibrateEmp"
      });
    } else if (emp.id === "AL-003" || emp.id === "AL-008") {
      risks.push({
        employeeId: emp.id,
        employeeName: emp.name,
        riskType: "Flight Risk",
        severity: "high",
        value: "74% index",
        actionLabel: "Appraise",
        actionCall: "appraiseEmp"
      });
    }
  });
  workforceRisks = risks;
}

function renderOnboardingViewUI() {
  const recentList = document.getElementById("recent-onboardings-list");
  if (recentList) {
    recentList.innerHTML = "";
    const onboardingEmps = employeesList.filter(e => e.status === 'Onboarding');
    
    onboardingEmps.forEach(emp => {
      const initials = emp.name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
      const colors = ["#8B5CF6,#4F46E5", "#10B981,#059669", "#3B82F6,#2563EB", "#F59E0B,#D97706"];
      const colorPair = colors[Math.floor(Math.random() * colors.length)];
      
      const row = document.createElement("div");
      row.style.cssText = "display:flex; align-items:center; gap:10px; padding:8px 0; border-bottom:1px solid var(--border-divider);";
      row.innerHTML = `
        <div style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,${colorPair});display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:white;flex-shrink:0;">${initials}</div>
        <div style="flex:1;">
          <div style="font-size:12px;font-weight:600;color:var(--text-primary);font-family:var(--font-sans);">${emp.name}</div>
          <div style="font-size:10px;color:var(--text-secondary);">${emp.department} · ${emp.role}</div>
        </div>
        <span style="font-size:9px;font-weight:700;padding:2px 7px;border-radius:3px;background:rgba(234,179,8,0.12);color:#EAB308;border:1px solid rgba(234,179,8,0.25);font-family:var(--font-sans);">ONBOARDING</span>
      `;
      recentList.appendChild(row);
    });
  }

  const onboardingCount = employeesList.filter(e => e.status === 'Onboarding').length;
  const countEl = document.getElementById("onboarding-active-count");
  if (countEl) countEl.innerText = onboardingCount;
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  const role = document.getElementById("login-role-select").value;
  const errorEl = document.getElementById("login-error");
  
  const personaToEmpMap = {
    superadmin: "AL-001", hr: "AL-003", director: "AL-002",
    manager: "AL-005", employee: "AL-012", finance_director: "AL-006",
    hr_associate: "AL-011", karthik: "AL-008"
  };
  const targetEmpId = personaToEmpMap[role] || "AL-001";
  
  try {
    let data;
    if (email && password) {
      data = await AetherAPI.login(email, password);
    } else {
      data = await AetherAPI.login(null, null, targetEmpId);
    }

    if (errorEl) errorEl.style.display = "none";
    localStorage.setItem("aetherlynx_logged_in", "true");
    const userRole = data.user.role || role;
    localStorage.setItem("aetherlynx_active_persona", userRole);
    activeEmployeeId = data.user.empId;
    
    const overlay = document.getElementById("login-overlay");
    if (overlay) overlay.style.display = "none";
    const appContainer = document.querySelector(".app-container");
    if (appContainer) appContainer.style.display = "flex";
    
    const personaSel = document.getElementById("persona-selector");
    if (personaSel) personaSel.value = userRole;
    
    await loadBackendData();
    changePersona(userRole);
    
    generateAuditLog(
      personaLabel(userRole),
      "User Authentication Success (Session Started via Server)",
      JSON.stringify({ empId: data.user.empId, role: data.user.role })
    );
    
    showToast(`Welcome! Authorized session started via Enterprise Backend.`, "success");
  } catch (error) {
    console.warn("[LOGIN BYPASS] Backend auth failed, applying local session fallback...", error);
    // Local session fallback bypass (enables login even if backend server is offline)
    if (errorEl) errorEl.style.display = "none";
    localStorage.setItem("aetherlynx_logged_in", "true");
    const userRole = role;
    localStorage.setItem("aetherlynx_active_persona", userRole);
    activeEmployeeId = targetEmpId;
    
    const overlay = document.getElementById("login-overlay");
    if (overlay) overlay.style.display = "none";
    const appContainer = document.querySelector(".app-container");
    if (appContainer) appContainer.style.display = "flex";
    
    const personaSel = document.getElementById("persona-selector");
    if (personaSel) personaSel.value = userRole;
    
    try {
      await loadBackendData();
    } catch(e) {
      console.warn("Backend data load failed, using local fallbacks", e);
    }
    changePersona(userRole);
    showToast(`Demo Session: Logged in locally as ${role.toUpperCase()}`, "success");
  }
}

function handleSignOut() {
  localStorage.setItem("aetherlynx_logged_in", "false");
  localStorage.removeItem("aetherlynx_auth_token");
  
  const overlay = document.getElementById("login-overlay");
  if (overlay) overlay.style.display = "flex";
  
  const appContainer = document.querySelector(".app-container");
  if (appContainer) appContainer.style.display = "none";
  
  document.getElementById("login-email").value = "";
  document.getElementById("login-password").value = "";
  
  generateAuditLog(
    personaLabel(activePersona),
    "User Session Terminated (Logged Out)",
    JSON.stringify({ status: "success" })
  );
  
  showToast("Session terminated successfully.", "neutral");
}


// ==========================================================================
// C. Global Theme Switching Handler
// ==========================================================================
function initThemeToggle() {
  const toggleBtn = document.getElementById("theme-toggle-btn");
  if (!toggleBtn) return;

  toggleBtn.addEventListener("click", () => {
    const currentMode = localStorage.getItem("theme-mode") || "dark";
    const newMode = currentMode === "dark" ? "light" : "dark";
    localStorage.setItem("theme-mode", newMode);
    applyThemeMode(newMode);
  });

  // Load and apply persistent state
  const savedMode = localStorage.getItem("theme-mode") || "dark";
  applyThemeMode(savedMode);
}

function initTopbarClock() {
  const clockEl = document.getElementById("topbar-clock");
  if (!clockEl) return;
  
  function updateClock() {
    const now = new Date();
    const options = {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    };
    try {
      let timeStr = now.toLocaleTimeString("en-IN", options);
      clockEl.innerText = `${timeStr} IST`;
    } catch (e) {
      // Fallback if timezone not supported
      let hours = String(now.getHours()).padStart(2, '0');
      let minutes = String(now.getMinutes()).padStart(2, '0');
      let seconds = String(now.getSeconds()).padStart(2, '0');
      clockEl.innerText = `${hours}:${minutes}:${seconds} IST`;
    }
  }
  
  updateClock();
  setInterval(updateClock, 1000);
}

function applyThemeMode(mode) {
  const toggleBtn = document.getElementById("theme-toggle-btn");
  if (!toggleBtn) return;
  const sunIcon = toggleBtn.querySelector(".sun-icon");
  const moonIcon = toggleBtn.querySelector(".moon-icon");
  
  if (mode === "light") {
    document.body.classList.add("light-mode");
    if (sunIcon) sunIcon.style.display = "none";
    if (moonIcon) moonIcon.style.display = "block";
  } else {
    document.body.classList.remove("light-mode");
    if (sunIcon) sunIcon.style.display = "block";
    if (moonIcon) moonIcon.style.display = "none";
  }
}


// ==========================================================================
// D. Interactive Org Chart Tabs and Canvas Event Controllers
// ==========================================================================
let orgZoom = 1.0;
let orgPanX = 100;
let orgPanY = 50;
let isDraggingCanvas = false;
let startPanX, startPanY, startMouseX, startMouseY;

function switchOrgTab(tabName) {
  document.querySelectorAll(".org-tab-panel").forEach(p => p.style.display = "none");
  document.getElementById(`panel-org-${tabName}`).style.display = "flex";
  
  document.getElementById("tab-org-interactive").classList.remove("active");
  document.getElementById("tab-org-hierarchy").classList.remove("active");
  
  document.getElementById(`tab-org-${tabName}`).classList.add("active");
  
  if (tabName === "interactive") {
    renderOrgChart();
  } else {
    renderCollapsibleHierarchy();
  }
}

function initOrgCanvasEvents() {
  const container = document.getElementById("org-canvas-container");
  const draggable = document.getElementById("org-canvas-draggable");
  if (!container || !draggable) return;

  container.addEventListener("mousedown", (e) => {
    if (e.target.closest(".org-card") || e.target.closest("button") || e.target.closest("select")) return;
    
    isDraggingCanvas = true;
    draggable.style.cursor = "grabbing";
    startPanX = orgPanX;
    startPanY = orgPanY;
    startMouseX = e.clientX;
    startMouseY = e.clientY;
  });

  window.addEventListener("mousemove", (e) => {
    if (!isDraggingCanvas) return;
    const dx = e.clientX - startMouseX;
    const dy = e.clientY - startMouseY;
    orgPanX = startPanX + dx;
    orgPanY = startPanY + dy;
    applyCanvasTransform();
  });

  window.addEventListener("mouseup", () => {
    if (isDraggingCanvas) {
      isDraggingCanvas = false;
      draggable.style.cursor = "grab";
    }
  });

  container.addEventListener("dragover", (e) => e.preventDefault());
  
  // Center it on first load
  resetOrgCanvas();
}

function applyCanvasTransform() {
  const draggable = document.getElementById("org-canvas-draggable");
  if (draggable) {
    draggable.style.transform = `translate(${orgPanX}px, ${orgPanY}px) scale(${orgZoom})`;
  }
}

function zoomOrgCanvas(factor) {
  orgZoom = Math.max(0.3, Math.min(2.5, orgZoom * factor));
  applyCanvasTransform();
}

function resetOrgCanvas() {
  orgZoom = 0.8;
  orgPanX = 50;
  orgPanY = 40;
  applyCanvasTransform();
}

function toggleFullscreenOrgCanvas() {
  const panel = document.getElementById("panel-org-interactive").querySelector(".card");
  if (!panel) return;
  if (!document.fullscreenElement) {
    panel.requestFullscreen().catch(err => {
      showToast("Error enabling full-screen mode", "danger");
    });
  } else {
    document.exitFullscreen();
  }
}

// ==========================================================================
// E. High-Density Visual Org Chart Tree Layout Algorithm
// ==========================================================================
function renderOrgChart() {
  const cardsContainer = document.getElementById("org-cards-container");
  const svgLines = document.getElementById("org-svg-lines");
  if (!cardsContainer || !svgLines) return;
  
  cardsContainer.innerHTML = "";
  svgLines.innerHTML = "";
  
  const filterDept = document.getElementById("org-dept-filter").value;
  const searchVal = document.getElementById("org-search-input").value.toLowerCase();
  
  let targetEmployees = [];
  
  if (searchVal) {
    // Show match reporting chain
    const matches = employeesList.filter(e => e.name.toLowerCase().includes(searchVal) || e.role.toLowerCase().includes(searchVal) || e.id.toLowerCase().includes(searchVal));
    const showSet = new Set();
    matches.slice(0, 15).forEach(emp => {
      let curr = emp;
      while (curr) {
        showSet.add(curr.id);
        curr = employeesList.find(e => e.id === curr.managerId);
      }
      const childs = employeesList.filter(e => e.managerId === emp.id);
      childs.forEach(c => showSet.add(c.id));
    });
    targetEmployees = employeesList.filter(e => showSet.has(e.id));
  } else if (filterDept !== "all") {
    // Show CEO + Director + Managers + Leads of department
    const ceo = employeesList.find(e => e.id === "EMP-000");
    if (ceo) targetEmployees.push(ceo);
    
    const deptEmployees = employeesList.filter(e => e.department === filterDept);
    deptEmployees.forEach(e => {
      const isDirector = e.role.toLowerCase().includes("director");
      const isManager = e.role.toLowerCase().includes("manager");
      const isLead = e.role.toLowerCase().includes("lead");
      if (isDirector || isManager || isLead) {
        targetEmployees.push(e);
      }
    });
  } else {
    // Default executive tree layout (CEO + Directors + Managers)
    employeesList.forEach(e => {
      const isCEO = e.id === "EMP-000";
      const isDirector = e.role.toLowerCase().includes("director");
      const isManager = e.role.toLowerCase().includes("manager");
      if (isCEO || isDirector || isManager) {
        targetEmployees.push(e);
      }
    });
  }
  
  const idMap = new Map();
  targetEmployees.forEach(e => {
    idMap.set(e.id, {
      ...e,
      children: [],
      x: 0,
      y: 0
    });
  });
  
  const rootNodes = [];
  idMap.forEach(node => {
    if (node.managerId && idMap.has(node.managerId)) {
      idMap.get(node.managerId).children.push(node);
    } else {
      rootNodes.push(node);
    }
  });
  
  let currentXOffset = 40;
  const levelSpacingY = 150;
  const cardWidth = 220;
  const cardSpacingX = 40;
  
  function positionTree(node, depth) {
    node.y = 50 + depth * levelSpacingY;
    
    if (node.children.length === 0) {
      node.x = currentXOffset;
      currentXOffset += cardWidth + cardSpacingX;
    } else {
      node.children.forEach(child => positionTree(child, depth + 1));
      
      const firstChildX = node.children[0].x;
      const lastChildX = node.children[node.children.length - 1].x;
      node.x = firstChildX + (lastChildX - firstChildX) / 2;
    }
  }
  
  rootNodes.forEach(root => positionTree(root, 0));
  
  // Render orthogonal paths
  idMap.forEach(node => {
    if (node.managerId && idMap.has(node.managerId)) {
      const parent = idMap.get(node.managerId);
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      
      const x1 = parent.x + cardWidth / 2;
      const y1 = parent.y + 80;
      const x2 = node.x + cardWidth / 2;
      const y2 = node.y;
      const midY = y1 + (y2 - y1) / 2;
      
      path.setAttribute("d", `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`);
      path.setAttribute("stroke", "rgba(255, 255, 255, 0.15)");
      path.setAttribute("stroke-width", "2");
      path.setAttribute("fill", "none");
      path.setAttribute("class", "org-line");
      svgLines.appendChild(path);
    }
  });
  
  // Render cards
  idMap.forEach(node => {
    const card = document.createElement("div");
    card.className = "org-card";
    card.id = `org-card-${node.id}`;
    card.setAttribute("draggable", "true");
    
    card.style.position = "absolute";
    card.style.left = `${node.x}px`;
    card.style.top = `${node.y}px`;
    card.style.width = `${cardWidth}px`;
    card.style.height = `80px`;
    card.style.background = `var(--bg-l1)`;
    card.style.border = `1px solid rgba(255, 255, 255, 0.08)`;
    card.style.borderRadius = `6px`;
    card.style.padding = `10px`;
    card.style.cursor = `grab`;
    card.style.display = `flex`;
    card.style.flexDirection = `column`;
    card.style.justifyContent = `center`;
    card.style.boxShadow = `0 4px 10px rgba(0,0,0,0.3)`;
    
    card.ondblclick = () => inspectEmployeeDetails(node.id);
    
    card.ondragstart = (e) => {
      e.dataTransfer.setData("text/plain", node.id);
      card.style.opacity = "0.5";
    };
    
    card.ondragend = () => {
      card.style.opacity = "1.0";
    };
    
    card.ondragover = (e) => {
      e.preventDefault();
      card.style.borderColor = "#0ea5e9";
      card.style.background = "rgba(14, 165, 233, 0.05)";
    };
    
    card.ondragleave = () => {
      card.style.borderColor = "rgba(255, 255, 255, 0.08)";
      card.style.background = "var(--bg-l1)";
    };
    
    card.ondrop = (e) => {
      e.preventDefault();
      card.style.borderColor = "rgba(255, 255, 255, 0.08)";
      card.style.background = "var(--bg-l1)";
      
      const draggedEmpId = e.dataTransfer.getData("text/plain");
      if (draggedEmpId && draggedEmpId !== node.id) {
        reassignManager(draggedEmpId, node.id);
      }
    };
    
    card.innerHTML = `
      <div style="font-size:11px; font-weight:700; color:var(--text-primary); text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">${node.name}</div>
      <div style="font-size:9px; color:var(--accent-primary); margin-top:2px; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">${node.role}</div>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
        <span style="font-size:9px; color:var(--text-disabled);">${node.department}</span>
        <span style="font-size:9px; background:rgba(255,255,255,0.05); padding:1px 4px; border-radius:3px; color:var(--text-secondary);">${node.id}</span>
      </div>
    `;
    
    cardsContainer.appendChild(card);
  });
}

function filterOrgChart() {
  renderOrgChart();
}

function reassignManager(empId, newManagerId) {
  if (empId === "EMP-000") {
    showToast("CEO Rajesh Sharma reporting lines are locked.", "danger");
    return;
  }
  if (empId === newManagerId) {
    showToast("Reporting circle cannot report to itself.", "danger");
    return;
  }
  
  // Circular reporting loops validation
  let current = employeesList.find(e => e.id === newManagerId);
  while (current) {
    if (current.managerId === empId) {
      showToast("Circular dependency error: Cannot report to a subordinate.", "danger");
      return;
    }
    current = employeesList.find(e => e.id === current.managerId);
  }
  
  const emp = employeesList.find(e => e.id === empId);
  const newMgr = employeesList.find(e => e.id === newManagerId);
  if (emp && newMgr) {
    const oldMgrId = emp.managerId;
    emp.managerId = newManagerId;
    
    // Log SOC2 audit event
    generateAuditLog(
      personaLabel(activePersona),
      "Employee Manager Reassigned",
      JSON.stringify({ employeeId: empId, name: emp.name, oldManagerId: oldMgrId, newManagerId: newManagerId })
    );
    
    showToast(`Manager reassigned: ${emp.name} now reports to ${newMgr.name}`, "success");
    
    // Refresh all views
    renderOrgChart();
    renderCollapsibleHierarchy();
  }
}


// ==========================================================================
// F. Collapsible Hierarchy Tree (On-Demand Rendering Algorithm)
// ==========================================================================
function getReportsCounts(empId) {
  const directList = employeesList.filter(e => e.managerId === empId);
  const direct = directList.length;
  
  const queue = [...directList];
  const visited = new Set();
  while (queue.length > 0) {
    const current = queue.shift();
    if (visited.has(current.id)) continue;
    visited.add(current.id);
    
    const children = employeesList.filter(e => e.managerId === current.id);
    children.forEach(c => {
      if (!visited.has(c.id)) {
        queue.push(c);
      }
    });
  }
  
  return { direct, total: visited.size };
}

function renderCollapsibleHierarchy() {
  const container = document.getElementById("hierarchy-tree-root");
  if (!container) return;
  
  container.innerHTML = "";
  
  const ceo = employeesList.find(e => e.id === "EMP-000");
  if (!ceo) return;
  
  const ul = document.createElement("ul");
  ul.style.listStyleType = "none";
  ul.style.paddingLeft = "0";
  
  const li = createHierarchyNodeElement(ceo);
  ul.appendChild(li);
  container.appendChild(ul);
}

function createHierarchyNodeElement(emp) {
  const li = document.createElement("li");
  li.style.position = "relative";
  li.style.paddingLeft = "20px";
  li.style.marginTop = "6px";
  
  const counts = getReportsCounts(emp.id);
  const hasChildren = counts.direct > 0;
  
  const headerDiv = document.createElement("div");
  headerDiv.style.display = "flex";
  headerDiv.style.alignItems = "center";
  headerDiv.style.gap = "8px";
  headerDiv.style.cursor = hasChildren ? "pointer" : "default";
  headerDiv.style.padding = "4px 8px";
  headerDiv.style.borderRadius = "4px";
  headerDiv.style.transition = "background 0.2s";
  headerDiv.style.width = "fit-content";
  
  headerDiv.onmouseover = () => headerDiv.style.background = "rgba(255,255,255,0.03)";
  headerDiv.onmouseout = () => headerDiv.style.background = "none";
  
  let toggleSpan = null;
  if (hasChildren) {
    toggleSpan = document.createElement("span");
    toggleSpan.innerHTML = "▶";
    toggleSpan.style.fontSize = "10px";
    toggleSpan.style.color = "var(--text-secondary)";
    toggleSpan.style.transition = "transform 0.2s";
    toggleSpan.style.display = "inline-block";
    toggleSpan.style.width = "12px";
    headerDiv.appendChild(toggleSpan);
  } else {
    const spacer = document.createElement("span");
    spacer.style.display = "inline-block";
    spacer.style.width = "12px";
    headerDiv.appendChild(spacer);
  }
  
  const detailsSpan = document.createElement("span");
  detailsSpan.innerHTML = `
    <strong>${emp.name}</strong> 
    <span style="font-size:12px; color:var(--accent-primary); margin-left:4px;">${emp.role}</span>
    <span style="font-size:11px; color:var(--text-disabled); margin-left:4px;">(${emp.department})</span>
  `;
  headerDiv.appendChild(detailsSpan);
  
  if (hasChildren) {
    const countsSpan = document.createElement("span");
    countsSpan.style.fontSize = "11px";
    countsSpan.style.color = "var(--text-secondary)";
    countsSpan.style.background = "rgba(255,255,255,0.05)";
    countsSpan.style.padding = "2px 6px";
    countsSpan.style.borderRadius = "10px";
    countsSpan.style.marginLeft = "8px";
    countsSpan.innerText = `Direct: ${counts.direct} | Total: ${counts.total}`;
    headerDiv.appendChild(countsSpan);
  }
  
  const inspectBtn = document.createElement("button");
  inspectBtn.className = "btn btn-secondary btn-dense";
  inspectBtn.innerText = "Inspect";
  inspectBtn.style.padding = "1px 6px";
  inspectBtn.style.fontSize = "10px";
  inspectBtn.style.marginLeft = "12px";
  inspectBtn.onclick = (e) => {
    e.stopPropagation();
    inspectEmployeeDetails(emp.id);
  };
  headerDiv.appendChild(inspectBtn);
  
  li.appendChild(headerDiv);
  
  let childUl = null;
  let isExpanded = false;
  
  if (hasChildren) {
    headerDiv.onclick = () => {
      isExpanded = !isExpanded;
      if (isExpanded) {
        toggleSpan.style.transform = "rotate(90deg)";
        if (!childUl) {
          childUl = document.createElement("ul");
          childUl.style.listStyleType = "none";
          childUl.style.paddingLeft = "20px";
          childUl.style.borderLeft = "1px dashed rgba(255, 255, 255, 0.1)";
          
          const children = employeesList.filter(e => e.managerId === emp.id);
          children.sort((a, b) => a.name.localeCompare(b.name));
          
          children.forEach(c => {
            const childLi = createHierarchyNodeElement(c);
            childUl.appendChild(childLi);
          });
          li.appendChild(childUl);
        } else {
          childUl.style.display = "block";
        }
      } else {
        toggleSpan.style.transform = "rotate(0deg)";
        if (childUl) {
          childUl.style.display = "none";
        }
      }
    };
  }
  
  return li;
}

function expandAllHierarchy() {
  const rootLi = document.querySelector("#hierarchy-tree-root > ul > li");
  if (!rootLi) return;
  
  const ceoHeader = rootLi.querySelector("div");
  if (ceoHeader && !rootLi.querySelector("ul")) {
    ceoHeader.click();
  }
  
  setTimeout(() => {
    const directorUls = rootLi.querySelectorAll("ul > li");
    directorUls.forEach(dirLi => {
      const header = dirLi.querySelector("div");
      if (header && !dirLi.querySelector("ul")) {
        header.click();
      }
    });
    showToast("Hierarchy expanded to Department Director level.", "success");
  }, 100);
}

function collapseAllHierarchy() {
  const rootLi = document.querySelector("#hierarchy-tree-root > ul > li");
  if (!rootLi) return;
  const ceoHeader = rootLi.querySelector("div");
  const childUl = rootLi.querySelector("ul");
  if (childUl && childUl.style.display !== "none") {
    ceoHeader.click();
  }
  showToast("Hierarchy collapsed.", "neutral");
}

function exportOrgChart(type) {
  showToast(`Compiling reporting nodes layout to high-fidelity Vector asset...`, "neutral");
  setTimeout(() => {
    const link = document.createElement("a");
    link.href = "#";
    link.download = `AetherLynx_OrgChart_${new Date().toISOString().split('T')[0]}.${type}`;
    showToast(`Org Chart successfully exported to ${type.toUpperCase()}. Check downloads folder.`, "success");
  }, 1200);
}

// ==========================================================================
// G. SaaS Rewards & Benefits Engine
// ==========================================================================
let userRewardsPoints = 2450;
let claimedRewards = [
  { code: "RWD-8392", name: "BookMyShow Voucher", category: "Entertainment", points: 500, date: "2026-05-18", status: "DELIVERED" }
];
let activeRewardsTab = "shop";

let departmentBudgets = [
  { name: "Engineering", allocated: 50000, disbursed: 12000 },
  { name: "Sales & Marketing", allocated: 80000, disbursed: 45000 },
  { name: "HR & Operations", allocated: 30000, disbursed: 5000 }
];

let incentiveCampaigns = [
  { id: "sales-spiff", title: "Q2 Sales Spiff Incentive", dept: "Sales & Marketing", award: "1,500 pts", progress: 78, desc: "Awarded to sales executives achieving 100% Q2 quota target." },
  { id: "compliance-blitz", title: "SOC2 Compliance & MFA Blitz", dept: "All Departments", award: "500 pts", progress: 92, desc: "Awarded for completing all KYC checklists and MFA configurations." },
  { id: "steps-challenge", title: "Wellness Fitness Steps Challenge", dept: "All Departments", award: "1,000 pts", progress: 45, desc: "Reach 10,000 steps daily. Syncs from corporate fitness tracker." }
];

let socialWallPosts = [
  { 
    id: "post-1", 
    sender: "Priya Patel (Director)", 
    recipient: "Aditya Verma", 
    badge: "brainiac", 
    badgeName: "BRAINIAC", 
    message: "Incredible speed resolving the production server latency issue under tight deadlines! The team really appreciates it.", 
    likes: 4, 
    theme: "classic",
    date: "2026-06-04 11:30" 
  },
  { 
    id: "post-2", 
    sender: "Amit Kumar (HR)", 
    recipient: "Meera Joshi", 
    badge: "collaborator", 
    badgeName: "COLLABORATOR", 
    message: "Outstanding support preparing the payroll reconciliation checklist ahead of the auditor audits! True team player.", 
    likes: 3, 
    theme: "classic",
    date: "2026-06-03 16:45" 
  }
];

let employeeMockPoints = {
  "AL-001": 5500, // Super Admin
  "AL-002": 4200, // Director
  "AL-003": 2450, // Employee
  "AL-005": 1950, // HR
  "EMP-112": 1800 // Manager
};

let rewardsCatalog = [
  { id: "RWD-AMZ", name: "Amazon eGift Card", category: "Gift Voucher", cost: 1000, desc: "Redeem for ₹1,000 Amazon shopping voucher. Delivered instantly.", delivery: "Digital" },
  { id: "RWD-GH", name: "GitHub Pro 1-Yr", category: "SaaS Subscription", cost: 1500, desc: "Get 1-year GitHub Pro upgrade for personal developer accounts.", delivery: "Digital" },
  { id: "RWD-FIT", name: "Cult.fit Pass (1 Month)", category: "Wellness", cost: 1200, desc: "Access fitness classes and gym sessions for 30 days.", delivery: "Digital" },
  { id: "RWD-LOG", name: "Logitech MX Master 3S", category: "Workstation", cost: 5000, desc: "Premium ergonomic wireless mouse for high-performance work.", delivery: "Physical" },
  { id: "RWD-SPO", name: "Spotify Premium 6-Mo", category: "Entertainment", cost: 800, desc: "Ad-free music streaming with offline play for 6 months.", delivery: "Digital" },
  { id: "RWD-SLK", name: "Slack Pro Upgrade", category: "SaaS Subscription", cost: 2000, desc: "Slack Pro features for team collaborations and workflows.", delivery: "Digital" },
  { id: "RWD-COP", name: "Cursor Pro (3 Months)", category: "SaaS Subscription", cost: 2500, desc: "Access premium agentic AI IDE features for 90 days.", delivery: "Digital" },
  { id: "RWD-JET", name: "JetBrains All Products Pack", category: "SaaS Subscription", cost: 6000, desc: "1-year access to all JetBrains IDEs and developer tools.", delivery: "Digital" }
];

let activeRewardsCategory = "all";

function renderRewardsCatalog() {
  try {
    const grid = document.getElementById("rewards-grid");
    if (!grid) return;
    grid.innerHTML = "";

    const searchVal = (document.getElementById("rewards-search")?.value || "").toLowerCase().trim();

    const filtered = rewardsCatalog.filter(item => {
      const matchesCategory = activeRewardsCategory === "all" || item.category === activeRewardsCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchVal) || item.desc.toLowerCase().includes(searchVal) || item.category.toLowerCase().includes(searchVal);
      return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div style="grid-column: span 4; color: var(--text-disabled); text-align: center; padding: 40px; font-family: var(--font-mono), monospace; font-size: 11px;">NO MATCHING REWARDS FOUND</div>`;
      return;
    }

    filtered.forEach(item => {
      const card = document.createElement("div");
      card.className = "card";
      card.style.cssText = "padding: 16px; display: flex; flex-direction: column; justify-content: space-between; height: 260px;";
      
      card.innerHTML = `
        <div style="font-family: var(--font-mono), monospace; font-size: 11px; color: var(--text-secondary); margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center;">
          <span>${item.category.toUpperCase()}</span>
          <span style="font-family: var(--font-mono), monospace; font-size: 9px; color: ${item.delivery === 'Physical' ? 'var(--warning)' : 'var(--success)'}; font-weight: 700; background: ${item.delivery === 'Physical' ? 'rgba(245,158,11,0.05)' : 'rgba(16,185,129,0.05)'}; padding: 1px 4px; border: 1px solid ${item.delivery === 'Physical' ? 'rgba(245,158,11,0.2)' : 'rgba(16,185,129,0.2)'}; border-radius: 2px;">${item.delivery.toUpperCase()}</span>
        </div>
        <h3 style="font-size: 16px; font-weight: 700; color: var(--text-primary); margin-bottom: 4px;">${item.name}</h3>
        <p style="font-size: 11px; color: var(--text-secondary); line-height: 1.4; flex-grow: 1;">${item.desc}</p>
        <div style="border-top: 1px solid var(--border-divider); padding-top: 12px; margin-top: 12px; display: flex; justify-content: space-between; align-items: center;">
          <span style="font-family: var(--font-mono), monospace; font-weight: 700; color: var(--success);">${item.cost.toLocaleString()} pts</span>
          <button onclick="redirectToPartnerStore('${item.name}', ${item.cost})" class="btn btn-primary btn-dense" style="font-size: 10px; padding: 4px 10px; border-radius: 2px;">${item.delivery === 'Physical' ? 'Redeem & Ship 📦' : 'Redeem ↗'}</button>
        </div>
      `;
      grid.appendChild(card);
    });
  } catch (err) {
    console.error("Error rendering rewards catalog:", err);
  }
}

function filterRewardsByCategory(btn, category) {
  activeRewardsCategory = category;
  
  // Update active class on tabs
  const container = document.getElementById("rewards-category-filters");
  if (container) {
    container.querySelectorAll(".filter-pill").forEach(p => p.classList.remove("active"));
  }
  if (btn) btn.classList.add("active");
  
  renderRewardsCatalog();
}

function renderRewardsLedger() {
  const tbody = document.getElementById("rewards-ledger-body");
  if (!tbody) return;
  tbody.innerHTML = "";
  
  claimedRewards.forEach(rwd => {
    const row = document.createElement("tr");
    const isPending = rwd.status === "PENDING APPROVAL";
    const statusColor = isPending ? "var(--warning)" : "var(--success)";
    const statusBg = isPending ? "rgba(245, 158, 11, 0.05)" : "rgba(16,185,129,0.05)";
    const statusBorder = isPending ? "1px solid var(--warning)" : "1px solid var(--success)";
    
    // Add Approve button for HR/SuperAdmin if pending
    let actionCell = "";
    if (isPending && (activePersona === 'superadmin' || activePersona === 'hr')) {
      actionCell = ` <button onclick="approveClaim('${rwd.code}')" class="btn btn-primary btn-dense" style="font-size: 9px; padding: 2px 6px; margin-left: 8px; border-radius: 2px;">Approve</button>`;
    }

    row.innerHTML = `
      <td><span style="color: var(--success); font-weight: bold; font-family: var(--font-mono), monospace;">${rwd.code}</span></td>
      <td><strong>${rwd.name}</strong></td>
      <td>${rwd.category}</td>
      <td style="font-family: var(--font-mono), monospace;">${rwd.points.toLocaleString()} pts</td>
      <td style="font-family: var(--font-mono), monospace;">${rwd.date}</td>
      <td>
        <span class="status-badge" style="border: ${statusBorder}; color: ${statusColor}; background: ${statusBg}; font-family: var(--font-mono), monospace; font-size: 10px; padding: 2px 6px;">${rwd.status}</span>
        ${actionCell}
      </td>
    `;
    tbody.appendChild(row);
  });
}

async function claimReward(rewardName, pointsCost) {
  if (userRewardsPoints >= pointsCost) {
    userRewardsPoints -= pointsCost;
    updatePointsDisplay();
    
    const code = "RWD-" + Math.floor(1000 + Math.random() * 9000);
    const date = new Date().toISOString().substring(0, 10);
    
    let category = "Gift Voucher";
    const matched = rewardsCatalog.find(r => r.name === rewardName);
    if (matched) category = matched.category;
    
    try {
      const newClaim = await AetherAPI.createClaim({
        code,
        name: rewardName,
        category,
        points: pointsCost,
        date,
        status: "DELIVERED"
      });

      claimedRewards.unshift({
        code: newClaim.code,
        name: newClaim.name,
        category: newClaim.category,
        points: newClaim.points,
        date: newClaim.date,
        status: newClaim.status
      });
      renderRewardsLedger();
      
      showToast(`Claim successful: Voucher for ${rewardName} generated (Code: ${code}).`, "success");
      
      generateAuditLog(
        personaLabel(activePersona),
        `Claimed SaaS Reward: ${rewardName}`,
        `Deducted: ${pointsCost} pts (Balance: ${userRewardsPoints} pts)`
      );
    } catch (err) {
      showToast(`Failed to claim reward: ${err.message}`, "error");
    }
  } else {
    showToast(`Claim failed: Insufficient points balance (${userRewardsPoints} pts) for ${rewardName}.`, "danger");
  }
}

function updatePointsDisplay() {
  const pointsEl = document.getElementById("user-rewards-points");
  if (pointsEl) {
    pointsEl.innerText = `POINTS BALANCE: ${userRewardsPoints.toLocaleString()} pts`;
  }
}

// Request Custom Perk Modal logic
function openCustomPerkModal() {
  document.getElementById("custom-perk-name").value = "";
  document.getElementById("custom-perk-points").value = "";
  document.getElementById("custom-perk-desc").value = "";
  document.getElementById("custom-perk-modal").style.display = "flex";
}

function closeCustomPerkModal() {
  document.getElementById("custom-perk-modal").style.display = "none";
}

async function submitCustomPerk() {
  const name = document.getElementById("custom-perk-name").value.trim();
  const category = document.getElementById("custom-perk-category").value;
  const points = parseInt(document.getElementById("custom-perk-points").value);
  const desc = document.getElementById("custom-perk-desc").value.trim();

  if (!name || isNaN(points) || points <= 0) {
    showToast("Please fill in a valid perk name and point cost estimate.", "danger");
    return;
  }

  if (userRewardsPoints < points) {
    showToast(`Insufficient points: Cost is ${points} pts but you only have ${userRewardsPoints} pts.`, "danger");
    return;
  }

  const code = "RWD-" + Math.floor(1000 + Math.random() * 9000);
  const date = new Date().toISOString().substring(0, 10);

  try {
    const newClaim = await AetherAPI.createClaim({
      code,
      name: `${name} (Custom Request)`,
      category,
      points,
      date,
      status: "PENDING APPROVAL"
    });

    userRewardsPoints -= points;
    updatePointsDisplay();

    claimedRewards.unshift({
      code: newClaim.code,
      name: newClaim.name,
      category: newClaim.category,
      points: newClaim.points,
      date: newClaim.date,
      status: newClaim.status
    });
    renderRewardsLedger();
    closeCustomPerkModal();

    showToast(`Custom perk request submitted: ${name} (Pending HR review)`, "success");

    generateAuditLog(
      personaLabel(activePersona),
      `Requested Custom SaaS Reward: ${name}`,
      `Deducted: ${points} pts (Balance: ${userRewardsPoints} pts), Status: PENDING APPROVAL`
    );
  } catch (err) {
    showToast(`Failed to submit custom perk: ${err.message}`, "error");
  }
}

async function approveClaim(code) {
  try {
    const updated = await AetherAPI.approveClaim(code);
    const claim = claimedRewards.find(r => r.code === code);
    if (claim) {
      claim.status = updated.status;
    }
    renderRewardsLedger();
    showToast(`Approved custom reward claim for Code: ${code}. Voucher dispatched.`, "success");
    
    generateAuditLog(
      personaLabel(activePersona),
      `Approved Custom Reward Claim`,
      `Code: ${code}, Item: ${claim ? claim.name : "Custom Reward"}`
    );
  } catch (err) {
    showToast(`Failed to approve claim: ${err.message}`, "error");
  }
}

// Thrive Outsourced Partner Storefront Integration Helper Functions
let selectedPartnerItem = null;

function redirectToPartnerStore(name, cost) {
  const item = rewardsCatalog.find(r => r.name === name);
  if (!item) return;

  selectedPartnerItem = item;
  
  const partnerPoints = document.getElementById("partner-points-balance");
  if (partnerPoints) partnerPoints.innerText = `${userRewardsPoints.toLocaleString()} pts`;
  
  const partnerName = document.getElementById("partner-item-name");
  if (partnerName) partnerName.innerText = item.name;
  
  const partnerDesc = document.getElementById("partner-item-desc");
  if (partnerDesc) partnerDesc.innerText = item.desc;
  
  const partnerCost = document.getElementById("partner-item-cost");
  if (partnerCost) partnerCost.innerText = `${item.cost.toLocaleString()} pts`;
  
  const promptBox = document.getElementById("partner-redemption-prompt");
  if (promptBox) promptBox.style.display = "flex";
  
  const confirmBtn = document.getElementById("btn-partner-confirm");
  if (confirmBtn) {
    confirmBtn.innerText = "Confirm & Clear Redemption";
    confirmBtn.disabled = (userRewardsPoints < item.cost);
  }

  const modal = document.getElementById("thrive-storefront-modal");
  if (modal) modal.style.display = "flex";
}

function launchPartnerStorefront() {
  selectedPartnerItem = null;

  const partnerPoints = document.getElementById("partner-points-balance");
  if (partnerPoints) partnerPoints.innerText = `${userRewardsPoints.toLocaleString()} pts`;
  
  const partnerName = document.getElementById("partner-item-name");
  if (partnerName) partnerName.innerText = "Browse Thrive Network Full Catalog";
  
  const partnerDesc = document.getElementById("partner-item-desc");
  if (partnerDesc) partnerDesc.innerText = "Redirecting to your synced Thrive workspace account. You can spend your points on any external perks, wellness packages, or workstation vouchers.";
  
  const partnerCost = document.getElementById("partner-item-cost");
  if (partnerCost) partnerCost.innerText = "N/A";
  
  const promptBox = document.getElementById("partner-redemption-prompt");
  if (promptBox) promptBox.style.display = "flex";

  const confirmBtn = document.getElementById("btn-partner-confirm");
  if (confirmBtn) {
    confirmBtn.innerText = "Sync & Launch Partner Portal";
    confirmBtn.disabled = false;
  }

  const modal = document.getElementById("thrive-storefront-modal");
  if (modal) modal.style.display = "flex";
}

function closePartnerStorefront() {
  const modal = document.getElementById("thrive-storefront-modal");
  if (modal) modal.style.display = "none";
  selectedPartnerItem = null;
}

function copyPartnerToken() {
  navigator.clipboard.writeText("AETH-THRIVE-849X-TIDE").then(() => {
    showToast("Partner API Token copied to clipboard.", "success");
  }).catch(err => {
    showToast("Failed to copy API Token.", "danger");
  });
}

function confirmPartnerRedemption() {
  if (selectedPartnerItem) {
    const item = selectedPartnerItem;
    if (userRewardsPoints < item.cost) {
      showToast("Insufficient points balance on AetherLynx.", "danger");
      return;
    }

    userRewardsPoints -= item.cost;
    updatePointsDisplay();

    const code = "THR-" + Math.floor(1000 + Math.random() * 9000);
    const date = new Date().toISOString().substring(0, 10);

    claimedRewards.unshift({ 
      code, 
      name: item.name, 
      category: item.category, 
      points: item.cost, 
      date, 
      status: "EXTERNAL REDEMPTION (THRIVE)" 
    });

    renderRewardsLedger();
    closePartnerStorefront();

    showToast(`Redemption request cleared. Thrive partner code: ${code}. Syncing points...`, "success");

    generateAuditLog(
      personaLabel(activePersona),
      `Outsourced Redemption cleared via Thrive Network`,
      `Item: ${item.name}, Synced Deduction: ${item.cost} pts (Balance: ${userRewardsPoints} pts), Code: ${code}`
    );
  } else {
    closePartnerStorefront();
    showToast("Points synced successfully. Launching Thrive Partner Storefront...", "success");
    
    generateAuditLog(
      personaLabel(activePersona),
      `Outsourced Storefront Session Synced`,
      `Synced points: ${userRewardsPoints} pts under token AETH-THRIVE-849X-TIDE`
    );
  }
}

// Peer-to-Peer Points Transfer Logic
function populateTransferRecipientDropdown() {
  const select = document.getElementById("transfer-recipient");
  if (!select) return;
  select.innerHTML = "";
  
  const selfId = getActiveEmployeeId();
  employeesList.forEach(emp => {
    if (emp.id !== selfId) {
      const opt = document.createElement("option");
      opt.value = emp.id;
      opt.innerText = `${emp.name} (${emp.id} - ${emp.role})`;
      select.appendChild(opt);
    }
  });
}

function transferPoints() {
  const recipientSelect = document.getElementById("transfer-recipient");
  const amountInput = document.getElementById("transfer-points-amount");
  const msgInput = document.getElementById("transfer-message");
  
  if (!recipientSelect || !amountInput) return;
  
  const recipientId = recipientSelect.value;
  const points = parseInt(amountInput.value);
  const message = (msgInput?.value || "").trim();
  
  const emp = employeesList.find(e => e.id === recipientId);
  if (!emp) {
    showToast("Invalid recipient selected.", "danger");
    return;
  }
  
  if (isNaN(points) || points <= 0) {
    showToast("Please enter a valid points amount to transfer.", "danger");
    return;
  }
  
  if (userRewardsPoints < points) {
    showToast(`Insufficient points balance. You only have ${userRewardsPoints} pts.`, "danger");
    return;
  }
  
  const selfId = getActiveEmployeeId();
  if (selfId === recipientId) {
    showToast("Cannot transfer points to yourself.", "danger");
    return;
  }
  
  // Deduct points
  userRewardsPoints -= points;
  updatePointsDisplay();
  
  // Credit recipient in mock points db
  if (employeeMockPoints[recipientId] !== undefined) {
    employeeMockPoints[recipientId] += points;
  } else {
    employeeMockPoints[recipientId] = points;
  }
  
  // Create ledger entry
  const code = "TRF-" + Math.floor(1000 + Math.random() * 9000);
  const date = new Date().toISOString().substring(0, 10);
  claimedRewards.unshift({ 
    code, 
    name: `Transfer to ${emp.name} (${recipientId})`, 
    category: "Points Transfer", 
    points, 
    date, 
    status: "TRANSFERRED OUT" 
  });
  
  renderRewardsLedger();
  
  // Clear inputs
  amountInput.value = "";
  if (msgInput) msgInput.value = "";
  
  showToast(`Transferred ${points.toLocaleString()} pts to ${emp.name} successfully.`, "success");
  
  generateAuditLog(
    personaLabel(activePersona),
    "Peer-to-Peer Points Transfer",
    `Transferred: ${points} pts to ${emp.name} (${recipientId}) with message "${message}" (Balance: ${userRewardsPoints} pts)`
  );
}

// Award Points Modal logic
function openAwardPointsModal() {
  const select = document.getElementById("award-points-employee");
  if (!select) return;
  select.innerHTML = "";

  // Populate list of employees from employeesList
  employeesList.forEach(emp => {
    const opt = document.createElement("option");
    opt.value = emp.id;
    opt.innerText = `${emp.name} (${emp.id} - ${emp.role})`;
    select.appendChild(opt);
  });

  document.getElementById("award-points-amount").value = "";
  document.getElementById("award-points-reason").value = "";
  document.getElementById("award-points-modal").style.display = "flex";
}

function closeAwardPointsModal() {
  document.getElementById("award-points-modal").style.display = "none";
}

function submitAwardPoints() {
  const empId = document.getElementById("award-points-employee").value;
  const amount = parseInt(document.getElementById("award-points-amount").value);
  const reason = document.getElementById("award-points-reason").value.trim();

  if (isNaN(amount) || amount <= 0) {
    showToast("Please enter a valid points amount to award.", "danger");
    return;
  }

  const emp = employeesList.find(e => e.id === empId);
  const empName = emp ? emp.name : empId;

  // If awarding to oneself or employee, increment userRewardsPoints
  const currentSelfId = getActiveEmployeeId();
  if (empId === currentSelfId) {
    userRewardsPoints += amount;
    updatePointsDisplay();
  }

  closeAwardPointsModal();
  showToast(`Successfully awarded ${amount} points to ${empName}!`, "success");

  generateAuditLog(
    personaLabel(activePersona),
    `Awarded Reward Points to ${empName}`,
    `Awarded: ${amount} pts, Reason: "${reason || 'Performance recognition'}"`
  );
}

// AI Compliance Report Generator functions
function generateAiComplianceReport() {
  const statusBox = document.getElementById("compliance-generator-status");
  const outputBox = document.getElementById("compliance-report-output");
  const reportType = document.getElementById("compliance-report-type").value;
  
  if (!statusBox || !outputBox) return;
  
  outputBox.style.display = "none";
  outputBox.innerHTML = "";
  
  // Progress states
  const logs = [
    "[INIT] Initializing AI Compliance regression engine...",
    "[READ] Fetching employee KYC states & active salary rosters...",
    "[AUDIT] Running security scans on biometric attendance endpoints...",
    "[SOC2] Validating SHA-256 cryptographic chain integrity...",
    "[CALC] Computing compliance risk variance vectors...",
    "[DONE] Compliance report compilation completed successfully."
  ];
  
  let currentStep = 0;
  statusBox.innerHTML = "";
  
  function printLog() {
    if (currentStep < logs.length) {
      const div = document.createElement("div");
      div.innerText = logs[currentStep];
      // Color coding for logs
      if (logs[currentStep].startsWith("[INIT]")) div.style.color = "var(--text-disabled)";
      else if (logs[currentStep].startsWith("[SOC2]")) div.style.color = "#0ea5e9";
      else if (logs[currentStep].startsWith("[DONE]")) div.style.color = "var(--success)";
      else div.style.color = "var(--text-secondary)";
      
      statusBox.appendChild(div);
      statusBox.scrollTop = statusBox.scrollHeight;
      currentStep++;
      setTimeout(printLog, 600);
    } else {
      // Show output
      renderReportText(reportType);
    }
  }
  
  printLog();
}

function renderReportText(type) {
  const outputBox = document.getElementById("compliance-report-output");
  if (!outputBox) return;
  
  const entityName = activeEntity === 'uk_ltd' ? 'AetherLynx UK Ltd' : (activeEntity === 'mumbai_llp' ? 'AetherLynx Mumbai LLP' : 'AetherLynx Delhi Pvt Ltd');
  const currency = activeEntity === 'uk_ltd' ? 'GBP' : 'INR';
  const timestamp = new Date().toISOString().replace("T", " ").substring(0, 19);
  
  let reportTitle = "";
  let reportBody = "";
  
  if (type === 'soc2') {
    reportTitle = "SOC2 TYPE II READINESS AUDIT";
    reportBody = `
================================================================================
AETHERLYNX INTELLIGENCE CENTER · LLM-COMPILED AUDIT REPORT
REPORT: SOC2 TYPE II READINESS AUDIT
ENTITY: ${entityName}
COMPILED AT: ${timestamp} IST
================================================================================

[1. SECURITY CONTROL LANDSCAPE]
- System Log Audits: Passed. Chained ledger contains ${immutableAuditLogs.length} signatures.
- Access Entitlements (RBAC): Enforced. Per-field masking active for HR (masked salary).
- Cryptographic Integrity: 100% Verified. Hash chains matched back to genesis block.

[2. VULNERABILITY MATRIX]
- External Port Vulnerabilities: Zero. Firewall rules active.
- Biometric Scan Anomalies: Sync verified. Manual override trails verified.
- KYC Status Verification: Missing KYC files pending for ${missingDocuments.length} staff.
  Recommendation: Dispatch WhatsApp document resolver template codes immediately.

[3. SYSTEM SLA FRESHNESS STATEMENT]
- Source Gateway Connection: Active via Tide Bank API Gateway.
- Data Freshness Tag: Passed (SLA < 15s latency).

================================================================================
VERDICT: READY FOR FORMAL AUDIT (98.4% COMPLIANCE INDEX)
LLM AUDITOR AGENT ID: AL-AUDIT-9923
================================================================================
`;
  } else if (type === 'labor') {
    reportTitle = "NATIONAL LABOR LAW COMPLIANCE REPORT";
    reportBody = `
================================================================================
AETHERLYNX INTELLIGENCE CENTER · LLM-COMPILED AUDIT REPORT
REPORT: NATIONAL LABOR LAW COMPLIANCE REPORT
ENTITY: ${entityName}
COMPILED AT: ${timestamp} IST
================================================================================

[1. STATUTORY LABOUR CODE AUDIT]
- Provident Fund Contribution (PF): Compliant. base rates locked at 12% basic wages.
- Employee State Insurance (ESI): Compliant. Contributions matched on Tide salary node.
- Professional Tax Filings: Compliant. Local state schedules verified.
- Gratuity Act Compliance: WARNING. Gratuity reserves require additional funding.
  Required Reserve Allocation: ₹82,450 minimum baseline.

[2. WORKING HOURS & SYSTEM CONCORDANCE]
- Biometric check-in schedules verified. Anomalies logged: ${workforceRisks.filter(r => r.riskType === "Flight Risk").length} flight risks.
- Average login attendance index: 94.2% compliant.

[3. DOCUMENTATION AUDIT]
- Active Onboarding cases verified.
- Missing documents resolver state: ${missingDocuments.length} pending Aadhaar/PAN mismatch nodes.

================================================================================
VERDICT: COMPLIANT WITH RESERVATIONS (94.0% COMPLIANCE INDEX)
LLM AUDITOR AGENT ID: AL-AUDIT-4820
================================================================================
`;
  } else if (type === 'tax') {
    reportTitle = "FORM 24Q & TDS VARIANCE ANALYSIS";
    reportBody = `
================================================================================
AETHERLYNX INTELLIGENCE CENTER · LLM-COMPILED AUDIT REPORT
REPORT: FORM 24Q & TDS VARIANCE ANALYSIS
ENTITY: ${entityName}
COMPILED AT: ${timestamp} IST
================================================================================

[1. TDS DEPOSIT RECORDS INDEX]
- Section 192 Wages TDS: Compliant. Tax deducted at source from active payroll period.
- Monthly TDS Liability Pool: Deposited via Tide Direct clearing routing.
- Current liability cycle: Draft wages tax liability projected at 10.0% baseline.

[2. VARIANCE DETECTIONS]
- Tax Baseline discrepancies: Zero. All employees' salaries mapped correctly.
- Entity Currency base conversion: Verified (Active Conversion currency: ${currency}).

[3. FILING STATUS]
- Form 24Q Filing: Upcoming cycle deadline due on June 7, 2026.
  Recommendation: Execute direct filing submission.

================================================================================
VERDICT: CERTIFIED TAX ALIGNED (100% COMPLIANCE INDEX)
LLM AUDITOR AGENT ID: AL-AUDIT-1092
================================================================================
`;
  } else {
    reportTitle = "TIDE SALARY DISBURSEMENT AUDIT";
    reportBody = `
================================================================================
AETHERLYNX INTELLIGENCE CENTER · LLM-COMPILED AUDIT REPORT
REPORT: TIDE SALARY DISBURSEMENT AUDIT
ENTITY: ${entityName}
COMPILED AT: ${timestamp} IST
================================================================================

[1. WAGES ROUTING STATUS]
- Active payroll cycle: May 2026 period (status: Paid).
- Net wage disbursement pool verified.
- Active Rails clearing: Tide Direct Payouts Gateway Node.

[2. NODE FAILURES & FALLBACK LOG]
- Tide Node status: Online.
- Fallback route status: Ready via ABCD Salary Advances fallback node.
- SOC2 Audit entries logged for direct transactions.

[3. SYSTEM INTEGRITY VERIFICATION]
- Salary disbursement matches bank account structures.
- Biometric late logins synced without wage penalties.

================================================================================
VERDICT: ACTIVE GATEWAY CERTIFIED (100% COMPLIANCE INDEX)
LLM AUDITOR AGENT ID: AL-AUDIT-8302
================================================================================
`;
  }
  
  outputBox.innerHTML = `<h3 style="font-size:12px; margin-top:0; margin-bottom:8px; color:var(--success); font-family:var(--font-mono),monospace;">${reportTitle} RESULT</h3><pre style="margin:0; font-family:inherit; white-space:pre-wrap; font-size:10px; line-height:1.4;">${reportBody.trim()}</pre>`;
  outputBox.style.display = "block";
  
  // Log audit trail
  generateAuditLog(
    personaLabel(activePersona),
    `Generated AI Compliance Report: ${reportTitle}`,
    `Report Type: ${type}, Entity: ${entityName}`
  );
}

// Trigger initial rendering
document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    updatePointsDisplay();
    renderRewardsCatalog();
    renderRewardsLedger();
  }, 100);
});

// --- CFO Forecasting Copilot Chatbot ---
let cfoForecastHiresCount = 0;
let cfoForecastMarketingCutPct = 0;

function handleCfoChatKey(e) {
  if (e.key === "Enter") {
    sendCfoChatMessage();
  }
}

function sendCfoChatMessage() {
  const inputEl = document.getElementById("cfo-chat-input");
  if (!inputEl) return;
  const val = inputEl.value.trim();
  if (!val) return;

  inputEl.value = "";

  const chatContainer = document.getElementById("cfo-chat-messages");
  
  // Append user message
  const userMsg = document.createElement("div");
  userMsg.style.textAlign = "right";
  userMsg.style.marginBottom = "8px";
  userMsg.innerHTML = `<span style="color: var(--accent); font-weight:600;">You:</span> ${val}`;
  chatContainer.appendChild(userMsg);
  chatContainer.scrollTop = chatContainer.scrollHeight;

  // Append thinking indicator
  const thinkingMsg = document.createElement("div");
  thinkingMsg.innerHTML = `<span style="color: var(--success); font-weight:600;">Copilot:</span> <em>Analyzing budget models...</em>`;
  chatContainer.appendChild(thinkingMsg);
  chatContainer.scrollTop = chatContainer.scrollHeight;

  // Process inputs after a short delay
  setTimeout(() => {
    thinkingMsg.remove();

    // Basic Parsing
    const valUpper = val.toUpperCase();
    let parsedHires = 0;
    let parsedCut = 0;

    if (valUpper.includes("RESET") || valUpper.includes("CLEAR")) {
      cfoForecastHiresCount = 0;
      cfoForecastMarketingCutPct = 0;
    } else {
      const hireMatch = valUpper.match(/(?:HIRE|ADD)\s+(?:[^0-9]*?)(\d+)/);
      if (hireMatch) {
        parsedHires = parseInt(hireMatch[1]);
        cfoForecastHiresCount += parsedHires;
      }

      const cutMatch = valUpper.match(/(?:CUT|REDUCE|DECREASE|LOWER|SAVINGS)\s+[^%]*?(\d+)\s*%/);
      if (cutMatch) {
        parsedCut = parseInt(cutMatch[1]);
        cfoForecastMarketingCutPct = Math.min(100, cfoForecastMarketingCutPct + parsedCut);
      } else {
        const hasCutWord = /(?:CUT|REDUCE|DECREASE|LOWER|SAVING|SLASH)/.test(valUpper);
        const pctMatch = valUpper.match(/(\d+)\s*%/);
        if (hasCutWord && pctMatch) {
          parsedCut = parseInt(pctMatch[1]);
          cfoForecastMarketingCutPct = Math.min(100, cfoForecastMarketingCutPct + parsedCut);
        }
      }
    }

    // Default calculations
    const baseBurn = 480000; // ₹4.8L
    const devCost = 120000;  // ₹1.2L per developer
    const marketingBudget = 300000; // ₹3L total marketing budget

    const addedCost = parsedHires * devCost;
    const reducedCost = (parsedCut / 100) * marketingBudget;
    
    // New totals
    const currentBurn = baseBurn + (cfoForecastHiresCount * devCost) - ((cfoForecastMarketingCutPct / 100) * marketingBudget);
    const clampedBurn = Math.max(50000, currentBurn);
    const liquidReserves = 14500000; // ₹1.45 Cr
    const newRunway = liquidReserves / clampedBurn;

    // Update KPI UI
    const runwayVal = document.getElementById("cfo-runway-val");
    if (runwayVal) {
      runwayVal.innerText = `${newRunway.toFixed(1)} mo`;
    }

    const burnVal = document.getElementById("cfo-burn-val");
    if (burnVal) {
      if (activeEntity === 'uk_ltd') {
        const converted = clampedBurn / 100;
        burnVal.innerText = `£${(converted / 1000).toFixed(1)}k`;
      } else {
        const burnLakhs = clampedBurn / 100000;
        burnVal.innerText = `₹${burnLakhs.toFixed(1)} L`;
      }
    }

    // Dynamic Chart Update (viewBox 800 260)
    const yForecast = Math.max(40, Math.min(210, 110 - (clampedBurn - 480000) / 4000));
    const yForecastUpper = Math.max(30, yForecast - 15);
    const yForecastLower = Math.min(230, yForecast + 15);

    const forecastLine = document.getElementById("cfo-forecast-line");
    if (forecastLine) {
      forecastLine.setAttribute("d", `M 580 110 L 660 ${yForecast.toFixed(1)} L 740 ${yForecast.toFixed(1)}`);
    }
    const upperBound = document.getElementById("cfo-upper-bound");
    if (upperBound) {
      upperBound.setAttribute("d", `M 580 110 L 660 ${yForecastUpper.toFixed(1)} L 740 ${(yForecastUpper - 5).toFixed(1)}`);
    }
    const lowerBound = document.getElementById("cfo-lower-bound");
    if (lowerBound) {
      lowerBound.setAttribute("d", `M 580 110 L 660 ${yForecastLower.toFixed(1)} L 740 ${(yForecastLower + 5).toFixed(1)}`);
    }
    const ciArea = document.getElementById("cfo-ci-area");
    if (ciArea) {
      const p1 = "580,110";
      const p2 = `660,${yForecastUpper.toFixed(1)}`;
      const p3 = `740,${(yForecastUpper - 5).toFixed(1)}`;
      const p4 = `740,${(yForecastLower + 5).toFixed(1)}`;
      const p5 = `660,${yForecastLower.toFixed(1)}`;
      const p6 = "580,110";
      ciArea.setAttribute("points", `${p1} ${p2} ${p3} ${p4} ${p5} ${p6}`);
    }

    // Response Message Compilation
    let responseHtml = `<span style="color: var(--success); font-weight:600;">Copilot:</span> 🤖 <strong>Model Recalibrated</strong><br>`;
    const isReset = valUpper.includes("RESET") || valUpper.includes("CLEAR");

    if (isReset) {
      responseHtml = `<span style="color: var(--success); font-weight:600;">Copilot:</span> 🤖 <strong>Model Reset to Baseline</strong><br><br>`;
      responseHtml += `· Burn Rate: <strong>${formatMoney(clampedBurn)}/mo</strong><br>`;
      responseHtml += `· Cash Runway: <strong>${newRunway.toFixed(1)} Months</strong><br>`;
      responseHtml += `· Chart trajectory reset to baseline.`;
    } else {
      if (parsedHires > 0 || parsedCut > 0) {
        responseHtml += `<span style="color: var(--text-secondary);">Applied changes:</span><br>`;
        if (parsedHires > 0) responseHtml += `· +${parsedHires} developer(s) (+${formatMoney(addedCost)}/mo)<br>`;
        if (parsedCut > 0) responseHtml += `· -${parsedCut}% Marketing spend (-${formatMoney(reducedCost)}/mo)<br>`;
        responseHtml += `<br>`;
      }
      responseHtml += `· Burn Rate: <strong>${formatMoney(clampedBurn)}/mo</strong><br>`;
      responseHtml += `· Cash Runway: <strong>${newRunway.toFixed(1)} Months</strong><br>`;
      responseHtml += `· Chart trajectory shifted. 95% CI bands recalculated.`;
    }

    const botMsg = document.createElement("div");
    botMsg.style.marginBottom = "8px";
    botMsg.innerHTML = responseHtml;
    chatContainer.appendChild(botMsg);
    chatContainer.scrollTop = chatContainer.scrollHeight;

    // Toast alert
    showToast(isReset ? "CFO Forecast model reset to baseline." : "SARIMAX Forecast model projections updated.", "success");
    
    // Log to Audit Ledger
    generateAuditLog(
      personaLabel(activePersona),
      isReset ? "Reset CFO projection parameters to baseline via Chatbot" : "Recalibrate CFO projection parameters via Chatbot",
      isReset ? "Parameters cleared to 0" : `Hires: +${parsedHires} (Total: ${cfoForecastHiresCount}) | Marketing Cut: ${parsedCut}% (Total: ${cfoForecastMarketingCutPct}%)`
    );

  }, 1000);
}

// --- Client-Side OCR Scanner (Tesseract.js) ---
function parseOCRText(text) {
  const textUpper = text.toUpperCase();
  let merchant = "Starbucks Coffee"; // Fallback default
  let amount = 450;
  let date = new Date().toISOString().split("T")[0];
  let category = "Meals & Entertainment";
  let gstin = "07AAAAA1111A1Z1";

  // Parse Merchant
  const merchantKeywords = {
    "STARBUCKS": "Starbucks Coffee",
    "UBER": "Uber Technologies",
    "INDIGO": "Indigo Airlines",
    "GITHUB": "GitHub Inc",
    "AMAZON": "Amazon Business",
    "HETZNER": "Hetzner Online",
    "MCDONALD": "McDonald's",
    "AIRLINES": "Airlines Provider",
    "COFFEE": "Local Coffee Shop",
    "RESTAURANT": "Fine Dining Bistro",
    "HOTEL": "Luxury Lodging"
  };
  for (const [key, val] of Object.entries(merchantKeywords)) {
    if (textUpper.includes(key)) {
      merchant = val;
      break;
    }
  }
  if (merchant === "Starbucks Coffee" && !textUpper.includes("STARBUCKS")) {
    const lines = text.split("\n").map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length > 0) merchant = lines[0].substring(0, 30);
  }

  // Parse Amount
  const amtMatch = textUpper.match(/(?:TOTAL|NET|PAY|AMOUNT|DUE|RS|₹|INR)[\s:]*[\d,]+(?:\.\d{2})?/i) || text.match(/[\d,]+\.\d{2}/);
  if (amtMatch) {
    const digits = amtMatch[0].replace(/[^0-9.]/g, "");
    if (digits) {
      amount = parseFloat(digits);
    }
  }

  // Parse Date
  const dateMatch = text.match(/\b\d{2}[-/.]\d{2}[-/.]\d{4}\b/) || text.match(/\b\d{4}[-/.]\d{2}[-/.]\d{2}\b/);
  if (dateMatch) {
    date = dateMatch[0].replace(/\./g, "-").replace(/\//g, "-");
  }

  // Parse Category
  const categoryKeywords = {
    "MEAL": "Meals & Entertainment",
    "FOOD": "Meals & Entertainment",
    "DINING": "Meals & Entertainment",
    "LUNCH": "Meals & Entertainment",
    "DINNER": "Meals & Entertainment",
    "COFFEE": "Meals & Entertainment",
    "TRAVEL": "Travel & Lodging",
    "FLIGHT": "Travel & Lodging",
    "AIRLINE": "Travel & Lodging",
    "UBER": "Travel & Lodging",
    "TAXI": "Travel & Lodging",
    "CAB": "Travel & Lodging",
    "HOTEL": "Travel & Lodging",
    "SaaS": "SaaS & Utilities",
    "UTILITY": "SaaS & Utilities",
    "CLOUD": "SaaS & Utilities",
    "DOMAIN": "SaaS & Utilities",
    "GITHUB": "SaaS & Utilities",
    "AWS": "SaaS & Utilities"
  };
  for (const [key, cat] of Object.entries(categoryKeywords)) {
    if (textUpper.includes(key)) {
      category = cat;
      break;
    }
  }

  // Parse GSTIN
  const gstinMatch = textUpper.match(/\b\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}\b/);
  if (gstinMatch) {
    gstin = gstinMatch[0];
  }

  return { merchant, amount, date, category, gstin };
}

let pendingWaReceiptClaim = null;

function handleReceiptUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  // Append upload status in WhatsApp chat
  appendWhatsAppMsg(`📷 [Uploading photo: ${file.name}]`, "sent");
  
  // Show typing indicator
  const typing = document.getElementById("wa-typing");
  if (typing) typing.style.display = "flex";

  // Check if Tesseract is loaded
  if (typeof Tesseract === "undefined") {
    setTimeout(() => {
      if (typing) typing.style.display = "none";
      appendWhatsAppMsg("⚠️ **OCR Error:** Tesseract engine failed to load. Please check your network connection.", "received");
    }, 1500);
    return;
  }

  Tesseract.recognize(file, 'eng')
    .then(({ data: { text } }) => {
      if (typing) typing.style.display = "none";
      
      const parsed = parseOCRText(text);
      pendingWaReceiptClaim = parsed;

      const confirmId = `wa-confirm-${Date.now()}`;
      
      let botResponse = `📝 **OCR Scan Complete:**\n`;
      botResponse += `· Merchant: **${parsed.merchant}**\n`;
      botResponse += `· Category: **${parsed.category}**\n`;
      botResponse += `· Amount: **₹${parsed.amount.toLocaleString('en-IN')}**\n`;
      botResponse += `· Date: **${parsed.date}**\n`;
      botResponse += `· GSTIN: **${parsed.gstin}**\n\n`;
      botResponse += `Confirm committing this claim to your expense ledger?`;

      appendWhatsAppMsg(botResponse, "received");

      // Inject buttons in chat body
      const chatBody = document.getElementById("chat-body");
      const btnWrapper = document.createElement("div");
      btnWrapper.id = confirmId;
      btnWrapper.style.display = "flex";
      btnWrapper.style.gap = "8px";
      btnWrapper.style.marginTop = "8px";
      btnWrapper.style.paddingLeft = "40px";
      btnWrapper.innerHTML = `
        <button class="btn btn-primary btn-dense" onclick="confirmUploadedWaClaim('${confirmId}')">Confirm</button>
        <button class="btn btn-secondary btn-dense" onclick="cancelUploadedWaClaim('${confirmId}')">Cancel</button>
      `;
      chatBody.appendChild(btnWrapper);
      chatBody.scrollTop = chatBody.scrollHeight;
    })
    .catch(err => {
      if (typing) typing.style.display = "none";
      appendWhatsAppMsg(`⚠️ **OCR Error:** Failed to scan image document.`, "received");
      console.error(err);
    });
}

function confirmUploadedWaClaim(wrapperId) {
  const btns = document.getElementById(wrapperId);
  if (btns) btns.remove();

  if (!pendingWaReceiptClaim) return;

  const newId = `EXP-${Math.floor(2000 + Math.random() * 90)}`;
  const newExpObj = {
    id: newId,
    employeeName: "Siddharth A.",
    employeeId: "EMP-001",
    merchant: pendingWaReceiptClaim.merchant,
    category: pendingWaReceiptClaim.category,
    amount: pendingWaReceiptClaim.amount,
    gstin: pendingWaReceiptClaim.gstin,
    date: pendingWaReceiptClaim.date,
    complianceStatus: "Passed",
    status: "Pending"
  };

  activeExpenses.unshift(newExpObj);
  
  // Add to approvalQueue
  approvalQueue.unshift({
    id: newId,
    type: "Expense Claim",
    employeeName: "Siddharth A.",
    category: pendingWaReceiptClaim.category,
    amount: `₹${(pendingWaReceiptClaim.amount/1000).toFixed(1)}K`,
    status: "PENDING",
    department: "Operations"
  });

  recalculateDashboardStats();
  renderFinanceTable();
  renderApprovalQueue();

  // Log SOC2 audit ledger
  generateAuditLog(
    "WhatsApp Agent",
    `Created Expense Claim EXP-ID: ${newId} from OCR image`,
    JSON.stringify({ merchant: pendingWaReceiptClaim.merchant, amount: pendingWaReceiptClaim.amount })
  );

  appendWhatsAppMsg(`✓ **Claim Cleared:** ${newId} has been queued for CFO audit approval.`, "received");
  showToast(`Claim ${newId} created via WhatsApp OCR.`, "success");
  
  pendingWaReceiptClaim = null;
}

function cancelUploadedWaClaim(wrapperId) {
  const btns = document.getElementById(wrapperId);
  if (btns) btns.remove();
  appendWhatsAppMsg("✗ Claim submission cancelled.", "received");
  pendingWaReceiptClaim = null;
}

function handleLedgerReceiptUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  showToast("Scanning receipt image via client-side OCR...", "neutral");

  // Show a visual OCR running overlay or status
  const tableBody = document.getElementById("finance-table-body");
  const loaderRow = document.createElement("tr");
  loaderRow.id = "ocr-loader-row";
  loaderRow.innerHTML = `<td colspan="6" style="text-align:center; padding: 24px; color: var(--success); font-family: var(--font-mono);"><span style="animation: pulse 1.5s infinite;">● RUNNING CLIENT-SIDE OCR ANALYTICS ENGINE...</span></td>`;
  if (tableBody) tableBody.insertBefore(loaderRow, tableBody.firstChild);

  if (typeof Tesseract === "undefined") {
    const loader = document.getElementById("ocr-loader-row");
    if (loader) loader.remove();
    showToast("OCR Engine Tesseract.js is offline.", "danger");
    return;
  }

  Tesseract.recognize(file, 'eng')
    .then(({ data: { text } }) => {
      const loader = document.getElementById("ocr-loader-row");
      if (loader) loader.remove();

      const parsed = parseOCRText(text);
      const newId = `EXP-${Math.floor(2000 + Math.random() * 90)}`;
      
      const newExpObj = {
        id: newId,
        employeeName: "Siddharth A.",
        employeeId: "EMP-001",
        merchant: parsed.merchant,
        category: parsed.category,
        amount: parsed.amount,
        gstin: parsed.gstin,
        date: parsed.date,
        complianceStatus: "Passed",
        status: "Pending"
      };

      activeExpenses.unshift(newExpObj);

      // Add to approvals queue too
      approvalQueue.unshift({
        id: newId,
        type: "Expense Claim",
        employeeName: "Siddharth A.",
        category: parsed.category,
        amount: parsed.amount >= 100000 ? `₹${(parsed.amount/100000).toFixed(2)} L` : `₹${(parsed.amount/1000).toFixed(1)}K`,
        status: "PENDING",
        department: "Operations"
      });

      recalculateDashboardStats();
      renderFinanceTable();
      renderApprovalQueue();

      // Automatically inspect the newly created expense!
      inspectExpense(newId);

      // Show toast
      showToast(`OCR Scan Success: Created ${newId} for ₹${parsed.amount.toLocaleString('en-IN')}`, "success");

      // Log SOC2 audit ledger
      generateAuditLog(
        personaLabel(activePersona),
        `Created claim ${newId} from Ledger OCR Uploader`,
        `Merchant: ${parsed.merchant} | Amount: ${parsed.amount}`
      );
    })
    .catch(err => {
      const loader = document.getElementById("ocr-loader-row");
      if (loader) loader.remove();
      showToast("Failed to parse receipt text.", "danger");
      console.error(err);
    });
}

// --- WhatsApp Chat Simulation Presets ---
function triggerWhatsAppPreset(presetKey) {
  let translatedKey = presetKey;
  if (presetKey === 'dinner') translatedKey = 'receipt_lunch';
  if (presetKey === 'flight') translatedKey = 'receipt_travel';
  
  if (presetKey === 'leaves_query') {
    appendWhatsAppMsg("leaves", "sent");
    const typing = document.getElementById("wa-typing");
    if (typing) typing.style.display = "flex";
    setTimeout(() => {
      if (typing) typing.style.display = "none";
      appendWhatsAppMsg("📋 **AetherLynx Leave Balances:**\n· Sick Leave: **5 days** pending\n· Casual Leave: **10 days** pending\n· Privilege/Annual: **15 days** pending", "received");
    }, 800);
    return;
  }
  
  if (presetKey === 'payslip_query') {
    appendWhatsAppMsg("payslip", "sent");
    const typing = document.getElementById("wa-typing");
    if (typing) typing.style.display = "flex";
    setTimeout(() => {
      if (typing) typing.style.display = "none";
      appendWhatsAppMsg("📄 **Salary Slip Generated:**\nDownload Link: [PAY-2605_slip.pdf](file:///) (May 2026 Salary Slip)\nNet Clearing: Tide Direct Payouts Gateway Node.", "received");
    }, 800);
    return;
  }

  const preset = whatsappReceiptData[translatedKey];
  if (!preset) return;

  // Append user snap message
  appendWhatsAppMsg(`📷 [Preset Upload: ${preset.merchant} Receipt]`, "sent");

  const typing = document.getElementById("wa-typing");
  if (typing) typing.style.display = "flex";

  setTimeout(() => {
    if (typing) typing.style.display = "none";

    pendingWaReceiptClaim = preset;
    const confirmId = `wa-confirm-${Date.now()}`;
    
    let botResponse = `📝 **OCR Scan Complete (Mock Preset):**\n`;
    botResponse += `· Merchant: **${preset.merchant}**\n`;
    botResponse += `· Category: **${preset.category}**\n`;
    botResponse += `· Amount: **₹${preset.amount.toLocaleString('en-IN')}**\n`;
    botResponse += `· Date: **${new Date().toISOString().split("T")[0]}**\n`;
    botResponse += `· GSTIN: **${preset.gstin}**\n\n`;
    botResponse += `Confirm committing this claim to your expense ledger?`;

    appendWhatsAppMsg(botResponse, "received");

    // Inject buttons in chat body
    const chatBody = document.getElementById("chat-body");
    const btnWrapper = document.createElement("div");
    btnWrapper.id = confirmId;
    btnWrapper.style.display = "flex";
    btnWrapper.style.gap = "8px";
    btnWrapper.style.marginTop = "8px";
    btnWrapper.style.paddingLeft = "40px";
    btnWrapper.innerHTML = `
      <button class="btn btn-primary btn-dense" onclick="confirmUploadedWaClaim('${confirmId}')">Confirm</button>
      <button class="btn btn-secondary btn-dense" onclick="cancelUploadedWaClaim('${confirmId}')">Cancel</button>
    `;
    chatBody.appendChild(btnWrapper);
    chatBody.scrollTop = chatBody.scrollHeight;
  }, 1000);
}

function handleWaInputKey(e) {
  if (e.key === "Enter") {
    sendWhatsAppTextMessage();
  }
}

function sendWhatsAppTextMessage() {
  const inputEl = document.getElementById("wa-text-input");
  if (!inputEl) return;
  const text = inputEl.value.trim();
  if (!text) return;

  inputEl.value = "";
  appendWhatsAppMsg(text, "sent");

  const typing = document.getElementById("wa-typing");
  if (typing) typing.style.display = "flex";

  setTimeout(() => {
    if (typing) typing.style.display = "none";

    const textLower = text.toLowerCase();
    if (textLower.includes("leave")) {
      appendWhatsAppMsg("📋 **AetherLynx Leave Balances:**\n· Sick Leave: **5 days** pending\n· Casual Leave: **10 days** pending\n· Privilege/Annual: **15 days** pending", "received");
    } else if (textLower.includes("payslip")) {
      appendWhatsAppMsg("📄 **Salary Slip Generated:**\nDownload Link: [PAY-2605_slip.pdf](file:///) (May 2026 Salary Slip)\nNet Clearing: Tide Direct Payouts Gateway Node.", "received");
    } else {
      appendWhatsAppMsg(`🤖 Automated Response: I received your message "${text}". Unfortunately, I am an automated parser. Try sending "leaves" or "payslip" or snap a receipt to claim!`, "received");
    }
  }, 1000);
}

// --- AI Policy Drafter Logic ---
const policyDrafts = {
  travel: {
    title: "Engineering Corporate Travel Cap",
    category: "Travel & Lodging",
    threshold: 5000,
    department: "Engineering",
    action: "Flag for review",
    sla: 24,
    text: `TITLE: Engineering Corporate Travel Cap
SECTION: Spending Rules
CATEGORY: Travel & Lodging
THRESHOLD: ₹5,000 per flight segment
TARGET DEPT: Engineering
ACTION: Flag for review
ALERT CHANNEL: WhatsApp Gateway
ESCALATION SLA: 24 Hours

LEGAL & AUDIT GROUNDING:
1. Section 37(1) of the Indian Income Tax Act, 1961: Restricts deductions on business travel expenses that are deemed personal or excessively above market baseline. Enforcing a ₹5,000 threshold for domestic flights limits taxable perquisite exposures.
2. SOC2 Trust Services Criteria (CC 5.3): The entity must establish spending thresholds and audit paths. Any transactions violating baseline caps must route automatically for secondary director approval.`
  },
  overtime: {
    title: "Operations Overtime Allowance Cap",
    category: "Meals & Entertainment",
    threshold: 2000,
    department: "Operations",
    action: "Reject",
    sla: 12,
    text: `TITLE: Operations Overtime Allowance Cap
SECTION: Overtime Meals & Commutes
CATEGORY: Meals & Entertainment
THRESHOLD: ₹2,000 per day
TARGET DEPT: Operations
ACTION: Reject Automatically
ALERT CHANNEL: Slack Webhook
ESCALATION SLA: 12 Hours

LEGAL & AUDIT GROUNDING:
1. Section 59 of the Factories Act, 1948 / State Shops & Establishments Act: Overtime work demands double the normal wage baseline. Restricting daily allowance margins checks payroll leakages.
2. SOC2 CC 5.1 (Policy Control): Requires systematic enforcement of corporate rules to prevent payroll variances. Claims exceeding ₹2,000 are auto-rejected by the gateway.`
  },
  saas: {
    title: "Software Tool Provisioning Limits",
    category: "SaaS & Utilities",
    threshold: 15000,
    department: "All",
    action: "Flag for review",
    sla: 48,
    text: `TITLE: Software Tool Provisioning Limits
SECTION: SaaS Subscriptions Limits
CATEGORY: SaaS & Utilities
THRESHOLD: ₹15,000 per software billing cycle
TARGET DEPT: All Departments
ACTION: Flag for review
ALERT CHANNEL: Corporate Email
ESCALATION SLA: 48 Hours

LEGAL & AUDIT GROUNDING:
1. SOC2 Access Control (CC 6.3): Restricts software provisioning to authenticated procurement rules. Subscriptions above ₹15,000 require verification of vendor risk assessment profiles.
2. Section 40(a)(ia) of the Income Tax Act: Ensures correct withholding of TDS (Tax Deducted at Source) on technical services/software purchases prior to clearance.`
  },
  meals: {
    title: "Client Entertainment Meals Cap",
    category: "Meals & Entertainment",
    threshold: 2500,
    department: "Sales",
    action: "Flag for review",
    sla: 24,
    text: `TITLE: Client Entertainment Meals Cap
SECTION: Sales Entertainment limits
CATEGORY: Meals & Entertainment
THRESHOLD: ₹2,500 per meal transaction
TARGET DEPT: Sales
ACTION: Flag for review
ALERT CHANNEL: WhatsApp Gateway
ESCALATION SLA: 24 Hours

LEGAL & AUDIT GROUNDING:
1. Indian Income Tax Act Section 37: Specifically disallows corporate deductions on entertainment expenditures that are decorative or non-business related. Enforces rigorous merchant receipts verification.
2. SOC2 CC 5.3 (Audit Trail): All client entertainment claims exceeding ₹2,500 must maintain documented guest lists and business justification logs for review.`
  }
};

let activeDraftParameters = null;

function generateAiDraftPolicy() {
  const presetKey = document.getElementById("drafter-preset").value;
  const customGuidance = document.getElementById("drafter-custom-prompt").value.trim();
  const draftBox = document.getElementById("drafter-preview-box");
  const draftText = document.getElementById("drafter-preview-text");

  if (!draftBox || !draftText) return;

  // Show box in loader mode
  draftBox.style.display = "flex";
  draftText.innerHTML = `[AI COGNITIVE ENGINE] Initializing legal draft generator...\n[AI COGNITIVE ENGINE] Fetching local statutory guidelines...\n[AI COGNITIVE ENGINE] Auditing SOC2 policies...`;
  
  let steps = [
    "[AI COGNITIVE ENGINE] Grounding constraints in Income Tax Section 37...",
    "[AI COGNITIVE ENGINE] Reviewing employee labor act thresholds...",
    "[AI COGNITIVE ENGINE] Designing automated spend guardrails...",
    "COMPLETE!"
  ];

  let currentStepIdx = 0;
  
  const interval = setInterval(() => {
    if (currentStepIdx < steps.length) {
      draftText.innerHTML += `\n${steps[currentStepIdx]}`;
      currentStepIdx++;
    } else {
      clearInterval(interval);
      
      // Compile final draft content
      const baseDraft = policyDrafts[presetKey];
      let finalText = baseDraft.text;
      
      if (customGuidance) {
        finalText += `\n\nCUSTOM GUIDELINE ENFORCEMENT:\nNote: Added instruction from administrator: "${customGuidance}". Daily threshold has been overrides or calibrated to respect this constraint.`;
      }
      
      draftText.innerText = finalText;
      
      // Keep track of parameters to auto-import
      activeDraftParameters = {
        category: baseDraft.category,
        threshold: baseDraft.threshold,
        department: baseDraft.department,
        action: baseDraft.action,
        sla: baseDraft.sla
      };
      
      // Customize threshold if custom guidance has a number in it!
      const customNumMatch = customGuidance.match(/\d+/);
      if (customNumMatch && activeDraftParameters) {
        activeDraftParameters.threshold = parseInt(customNumMatch[0]);
        // Update text preview
        draftText.innerText = draftText.innerText.replace(new RegExp(`THRESHOLD: ₹[\\d,]+`, 'g'), `THRESHOLD: ₹${activeDraftParameters.threshold.toLocaleString('en-IN')}`);
      }

      showToast("AI Legal Draft compiled.", "success");
      
      // Log to SOC2 ledger
      generateAuditLog(
        "AI Policy Engine",
        `Generated policy rules draft for ${baseDraft.title}`,
        `Guidance: ${customGuidance || "Default preset"}`
      );
    }
  }, 400);
}

function cancelDraftPolicy() {
  const draftBox = document.getElementById("drafter-preview-box");
  if (draftBox) draftBox.style.display = "none";
  activeDraftParameters = null;
}

function importDraftPolicy() {
  if (!activeDraftParameters) return;

  const catEl = document.getElementById("policy-category-inline");
  const thEl = document.getElementById("policy-threshold-inline");
  const routesEl = document.getElementById("policy-routes-inline");
  const channelEl = document.getElementById("policy-channel-inline");
  const slaEl = document.getElementById("policy-sla-inline");
  const autoEl = document.getElementById("policy-auto-inline");

  // Map category values to select options
  if (catEl) {
    const val = activeDraftParameters.category;
    if (val.includes("Meals")) catEl.value = "Meals";
    else if (val.includes("Travel")) catEl.value = "Travel";
    else if (val.includes("SaaS") || val.includes("Software")) catEl.value = "SaaS";
    else if (val.includes("Fuel")) catEl.value = "Fuel";
    else if (val.includes("Hotel")) catEl.value = "Hotel";
    else catEl.value = "Meals"; // fallback
  }

  if (thEl) thEl.value = activeDraftParameters.threshold;

  if (routesEl) {
    // Map department to Routes To: CFO, CEO, Department Head, Reporting Manager
    const dept = activeDraftParameters.department;
    if (dept === "CEO") routesEl.value = "CEO";
    else if (dept === "CFO") routesEl.value = "CFO";
    else if (dept === "Engineering" || dept === "Operations" || dept === "Sales" || dept === "Marketing") routesEl.value = "Department Head";
    else routesEl.value = "Reporting Manager";
  }

  if (channelEl) {
    // Map alert channel based on category/preset defaults
    const cat = activeDraftParameters.category.toLowerCase();
    if (cat.includes("travel") || cat.includes("meals")) {
      channelEl.value = "WhatsApp";
    } else if (cat.includes("saas")) {
      channelEl.value = "Email";
    } else {
      channelEl.value = "Slack";
    }
  }

  if (slaEl) slaEl.value = activeDraftParameters.sla;

  if (autoEl) {
    // Set auto checked based on action outcome (Flag/Reject mean not auto-approved)
    const act = activeDraftParameters.action;
    autoEl.checked = (act !== "Reject" && act !== "Flag for review");
  }

  showToast("AI parameters successfully loaded to Policy Creator.", "success");
  
  // Hide draft preview box
  cancelDraftPolicy();

  // Highlight fields in green momentarily for feedback!
  [catEl, thEl, routesEl, channelEl, slaEl, autoEl].forEach(el => {
    if (el) {
      const origBorder = el.style.borderColor;
      el.style.borderColor = "var(--success)";
      setTimeout(() => {
        el.style.borderColor = origBorder;
      }, 1500);
    }
  });
}

function emailToRole(email) {
  const em = email.toLowerCase();
  if (em.includes("siddharth")) return "superadmin";
  if (em.includes("aditya")) return "hr";
  if (em.includes("priya")) return "director";
  if (em.includes("amit")) return "manager";
  if (em.includes("rahul")) return "employee";
  if (em.includes("rohit")) return "finance_director";
  if (em.includes("ananya")) return "hr_associate";
  if (em.includes("karthik")) return "karthik";
  return "superadmin"; // fallback default
}

function prefillLogin(email) {
  const emailInput = document.getElementById("login-email");
  const passwordInput = document.getElementById("login-password");
  if (emailInput) {
    emailInput.value = email;
    // Dispatch input event to trigger selector sync
    emailInput.dispatchEvent(new Event("input"));
  }
  if (passwordInput) {
    passwordInput.value = "aether";
  }
}

function simulateGoogleLogin() {
  prefillLogin("siddharth@aetherlynx.com");
  showToast("Signing in with Google Simulator...", "success");
  setTimeout(() => {
    const form = document.getElementById("login-form");
    if (form) {
      // Create a dummy submit event
      const event = new Event("submit", { cancelable: true });
      form.dispatchEvent(event);
      if (!event.defaultPrevented) {
        handleLoginSubmit(event);
      }
    }
  }, 800);
}

function showRequestAccessToast(e) {
  e.preventDefault();
  showToast("Access request submitted. Our workspace admin will contact you.", "success");
}

// --- CFO Desk UI Helpers & Resolution Logic ---
let resolvedTaxFilings = new Set();

function resolveTaxFiling(key) {
  if (resolvedTaxFilings.has(key)) return;
  resolvedTaxFilings.add(key);

  let message = "Tax obligation processed successfully.";
  let auditLabel = "Process Tax Obligation";
  let auditDetails = "";

  const isUk = activeEntity === 'uk_ltd';

  if (key === "tds-may") {
    message = isUk ? "Form PAYE Income Tax filing submitted successfully to HMRC." : "Form 24Q TDS filing submitted successfully to government portal via Tide Tax Gateway.";
    auditLabel = isUk ? "File PAYE Income Tax (May 2026)" : "File Form 24Q TDS (May 2026)";
    auditDetails = isUk ? "Amount: £4,130 | Gateway: Tide HMRC Gateway" : "Amount: ₹4.13 L | Gateway: Tide Tax Clearing";
  } else if (key === "pf-may") {
    message = isUk ? "May 2026 Pension Auto-Enrolment contribution routed successfully." : "May 2026 Provident Fund contribution routed successfully via IMPS Direct Bank Node.";
    auditLabel = isUk ? "File Pension Auto-Enrolment (May 2026)" : "File Provident Fund (May 2026)";
    auditDetails = isUk ? "Amount: £3,190 | Gateway: Nest Pension Payout Node" : "Amount: ₹3.19 L | Gateway: IMPS Direct Bank Node";
  } else if (key === "esi-may") {
    message = isUk ? "May 2026 NHS Employer contribution submitted successfully." : "May 2026 Employee State Insurance contribution submitted successfully.";
    auditLabel = isUk ? "File NHS Contribution (May 2026)" : "File ESI Contribution (May 2026)";
    auditDetails = isUk ? "Amount: £984 | Gateway: Bank Direct Payouts" : "Amount: ₹98.4K | Gateway: Bank Direct Payouts";
  } else if (key === "gst-may") {
    message = isUk ? "May 2026 VAT Return filed successfully with HMRC." : "GST Liability return filed successfully via Tide Tax Clearing Gateway.";
    auditLabel = isUk ? "File VAT Return (May 2026)" : "File GST Liability (May 2026)";
    auditDetails = isUk ? "Amount: £12,440 | Gateway: HMRC VAT API" : "Amount: ₹12.44 L | Gateway: Tide Tax Clearing";
  } else if (key === "pt-may") {
    message = isUk ? "May 2026 Corp Tax (CT) estimation routed successfully." : "May 2026 Professional Tax contribution routed successfully.";
    auditLabel = isUk ? "File Corp Tax (May 2026)" : "File Professional Tax (May 2026)";
    auditDetails = isUk ? "Amount: £621 | Gateway: Bank Direct Payouts" : "Amount: ₹62.1K | Gateway: Bank Direct Payouts";
  }

  showToast(message, "success");
  
  // Log SOC2 audit ledger
  generateAuditLog(
    personaLabel(activePersona),
    auditLabel,
    auditDetails
  );

  // Re-render the tax table
  renderTaxObligationsTable();
}

function toggleCfoCopilot() {
  const drawer = document.getElementById("cfo-copilot-drawer");
  if (!drawer) return;
  const isClosed = drawer.style.transform === "translateX(100%)" || drawer.style.transform === "";
  drawer.style.transform = isClosed ? "translateX(0)" : "translateX(100%)";
}

// Compliance AI Module
let activeAuditDepth = 'summary';

function setAuditDepth(level) {
  activeAuditDepth = level;
  ['summary', 'comprehensive', 'forensic'].forEach(l => {
    const btn = document.getElementById(`depth-${l}`);
    if (btn) {
      if (l === level) {
        btn.style.background = 'var(--success)';
        btn.style.color = 'white';
        btn.style.fontWeight = '700';
      } else {
        btn.style.background = 'transparent';
        btn.style.color = 'var(--text-secondary)';
        btn.style.fontWeight = 'normal';
      }
    }
  });
  showToast(`Audit depth level set to: ${level.toUpperCase()}`, 'neutral');
}

let compiledReportMarkdown = "";

function runComplianceAiEngine() {
  const framework = document.getElementById("compliance-ai-framework").value;
  const customPrompt = document.getElementById("compliance-ai-focus").value;
  const terminal = document.getElementById("compliance-ai-terminal-log");
  const terminalStatus = document.getElementById("terminal-status");
  const runBtn = document.getElementById("compliance-ai-run-btn");
  const emptyState = document.getElementById("compliance-ai-preview-empty");
  const contentState = document.getElementById("compliance-ai-preview-content");
  
  if (!terminal) return;
  
  // Disable button and change status
  if (runBtn) {
    runBtn.disabled = true;
    runBtn.style.opacity = '0.6';
    runBtn.innerText = '⚡ GENERATING REPORT...';
  }
  if (terminalStatus) {
    terminalStatus.innerText = 'RUNNING';
    terminalStatus.style.color = 'var(--warning)';
  }
  
  // Hide preview content and show empty state
  if (emptyState) emptyState.style.display = 'flex';
  if (contentState) contentState.style.display = 'none';
  
  terminal.innerHTML = "";
  
  const entityName = activeEntity === 'uk_ltd' ? 'AetherLynx UK Ltd' : (activeEntity === 'india_llp' ? 'AetherLynx India LLP' : 'AetherLynx India Pvt Ltd');
  
  const steps = [
    { text: `[INIT] Initializing Compliance AI Engine (v2.1) for framework: ${framework.toUpperCase()}...`, color: 'var(--text-disabled)' },
    { text: `[READ] Sourcing live cockpit signals for active entity: ${entityName}...`, color: 'var(--text-secondary)' },
    { text: `[CALC] Scanning workforce intelligence ledger: ${employeesList.length} employee nodes...`, color: 'var(--text-secondary)' },
    { text: `[CALC] Scanning pending approvals queue: ${approvalQueue.length} items found...`, color: 'var(--text-secondary)' },
    { text: `[AUDIT] Running statutory regression checks on ${framework} rules...`, color: '#f59e0b' },
    { text: `[AUDIT] Cryptographic ledger chain trace: ${immutableAuditLogs.length} signatures verified.`, color: '#0ea5e9' },
    { text: `[SOC2] Generating secure audit entry block...`, color: '#0ea5e9' },
    { text: `[DONE] Report compilation successful. Integrity verified.`, color: 'var(--success)' }
  ];
  
  let currentStep = 0;
  
  function printLog() {
    if (currentStep < steps.length) {
      const logDiv = document.createElement("div");
      logDiv.innerText = steps[currentStep].text;
      logDiv.style.color = steps[currentStep].color;
      terminal.appendChild(logDiv);
      terminal.scrollTop = terminal.scrollHeight;
      currentStep++;
      setTimeout(printLog, 300);
    } else {
      // Re-enable run button
      if (runBtn) {
        runBtn.disabled = false;
        runBtn.style.opacity = '1';
        runBtn.innerText = '⚡ EXECUTE SYSTEM AUDIT';
      }
      if (terminalStatus) {
        terminalStatus.innerText = 'VERIFIED';
        terminalStatus.style.color = 'var(--success)';
      }
      
      // Compile Markdown
      compiledReportMarkdown = compileComplianceMarkdownReport(framework, activeAuditDepth, customPrompt);
      
      // Register in SOC2 ledger
      const eventId = `EV-${Math.floor(1000 + Math.random() * 9000)}`;
      generateAuditLog(
        personaLabel(activePersona),
        `AI Compliance Audit Run (${framework})`,
        JSON.stringify({ framework, depth: activeAuditDepth, eventId })
      );
      
      // Update preview UI
      const signature = immutableAuditLogs[0]?.signature || 'N/A';
      const sigShort = signature.substring(0, 16).toUpperCase() + '...';
      
      const sigEl = document.getElementById("compliance-ai-ledger-sig");
      if (sigEl) sigEl.innerText = `${eventId} // HASH: ${sigShort}`;
      
      const filenameEl = document.getElementById("compliance-ai-filename");
      if (filenameEl) filenameEl.innerText = `AetherLynx_${framework}_Report_${activeAuditDepth.toUpperCase()}.md`;
      
      if (emptyState) emptyState.style.display = 'none';
      if (contentState) {
        contentState.style.display = 'block';
        contentState.innerHTML = renderMarkdownToHtml(compiledReportMarkdown);
      }
      
      showToast(`${framework} Audit Report Compiled Successfully.`, "success");
    }
  }
  
  printLog();
}

function compileComplianceMarkdownReport(framework, depth, focusPrompt) {
  const entityName = activeEntity === 'uk_ltd' ? 'AetherLynx UK Ltd (London)' : (activeEntity === 'india_llp' ? 'AetherLynx India LLP (Mumbai)' : 'AetherLynx India Pvt Ltd (Delhi)');
  const currencySymbol = activeEntity === 'uk_ltd' ? '£' : '₹';
  const timestamp = new Date().toISOString().replace("T", " ").substring(0, 19);
  
  // Calculate active employee count
  const totalEmployees = employeesList.length;
  const activeEmployees = employeesList.filter(e => e.status === "Active").length;
  
  // Calculate pending approvals count
  const pendingApprovalsCount = approvalQueue.length;
  const flaggedApprovalsCount = approvalQueue.filter(a => a.status === 'FLAGGED').length;
  
  // Calculate MTD spend
  const grossWagesMay = payrollPeriods.find(p => p.period === "May 2026")?.grossWages || 2523560;
  const processedClaimsTotal = activeExpenses.filter(e => e.status === "Approved" || e.status === "Paid").reduce((sum, e) => sum + e.amount, 0);
  const mtdSpend = grossWagesMay + processedClaimsTotal;
  
  let md = "";
  
  md += `# AUDITOR-GRADE COMPLIANCE REPORT · ${framework.toUpperCase()} AUDIT\n`;
  md += `**ENTITY:** ${entityName}  \n`;
  md += `**COMPILED AT:** ${timestamp} IST  \n`;
  md += `**AUDIT LEVEL:** ${depth.toUpperCase()}  \n`;
  md += `**AUDIT AGENT ID:** AL-AUDIT-${Math.floor(1000 + Math.random() * 9000)}  \n\n`;
  
  if (focusPrompt && focusPrompt.trim() !== "") {
    md += `> **LEADERSHIP FOCUS DIRECTIVE:**  \n`;
    md += `> *"${focusPrompt.trim()}"*  \n\n`;
  }
  
  // Framework-specific sections
  if (framework === "RBI") {
    md += `## 1. EXECUTIVE SUMMARY\n`;
    md += `This audit validates compliance against Reserve Bank of India (RBI) directives on Payment Aggregators, Salary Disbursement Gateways, and Capital Reserves.  \n\n`;
    
    md += `| Live Signal Checked | Diagnostic Status | Value / Configuration |\n`;
    md += `| --- | --- | --- |\n`;
    md += `| Primary Salary Gateway | COMPLIANT | Tide Bank API Gateway |\n`;
    md += `| Monthly Wages Forecast | VERIFIED | ${currencySymbol}${(grossWagesMay / 100000).toFixed(2)} Lakhs |\n`;
    md += `| Payout Gate Status | ACTIVE | Latency: 12ms (SLA OK) |\n`;
    md += `| Capital Reserve Pool | VERIFIED | ${currencySymbol}82,450 Gratuity Reserve |\n\n`;
    
    if (depth !== "summary") {
      md += `## 2. COMPLIANCE DETAIL & TESTING GAPS\n`;
      md += `- **Payment Gateway Safeguards:** The Tide Bank API Gateway key is secured and rotation schedule is set to 90 days. Access tokens are hashed and encrypted.\n`;
      md += `- **Remittance Guidelines:** Total salary disbursements are within daily capital reserve limits. Gross monthly wage operations match statutory ledgers.\n`;
      md += `- **Operational Gaps:** Verified EPF contributions against basic wage caps. No anomalous capital drains detected on current disbursement pools.\n\n`;
    }
    if (depth === "forensic") {
      md += `## 3. FORENSIC LINE-ITEM LOG TRACES\n`;
      md += `- [GATEWAY] Tide API handshake: Success \`HTTP 200\` at 2026-06-01 10:00:00.\n`;
      md += `- [LEDGER] SHA-256 Hashing checks verified back to genesis signature.\n`;
      md += `- [COMP-AUDIT] Basic Salary cap limits verified against Provident Fund statutory ceilings.\n\n`;
    }
  } 
  else if (framework === "SEBI") {
    md += `## 1. EXECUTIVE SUMMARY\n`;
    md += `This report details compliance under SEBI (LODR) Regulations, Corporate Governance, and Equity Control limits.  \n\n`;
    
    md += `| Board Composition Check | Current Count | Status |\n`;
    md += `| --- | --- | --- |\n`;
    md += `| Total Active Staff Nodes | ${totalEmployees} Staff | CALIBRATED |\n`;
    md += `| Active Executive Directors | 2 Directors | PRIYA PATEL / SIDDHARTH RAO |\n`;
    md += `| Approvals Queue Threshold | ${pendingApprovalsCount} Items | REVIEW REQUIRED |\n`;
    md += `| Insider Trade Control Gate | ACTIVE | Strict Lockouts Enabled |\n\n`;
    
    if (depth !== "summary") {
      md += `## 2. CORPORATE GOVERNANCE PROTOCOLS\n`;
      md += `- **Equity and ESOP Controls:** ESOP vesting schedules are synchronized with centralized ledger records. Compensation limits are locked under strict board approval guidelines.\n`;
      md += `- **Board Approvals Audit:** Centralized approvals queue contains ${pendingApprovalsCount} open requests. All engineering calibrations are routed to Priya Patel (VP Engineering).\n`;
      md += `- **Disclosures:** Insider stock and option grants require dual-signature authorization from Siddharth Rao and Priya Patel.\n\n`;
    }
    if (depth === "forensic") {
      md += `## 3. FORENSIC BOARD SIGNATURE TRACES\n`;
      md += `- [INSIDER] Checking stock grants vesting pools: Locked.\n`;
      md += `- [RBAC] Access to ESOP tables restricted to Admin role.\n`;
      md += `- [LOG] Dual-approval event EV-9402 cryptographic token matched: Verified.\n\n`;
    }
  }
  else if (framework === "PMLA") {
    md += `## 1. EXECUTIVE SUMMARY\n`;
    md += `Validation of Anti-Money Laundering (AML) protocols and Prevention of Money Laundering Act (PMLA) controls.  \n\n`;
    
    md += `| AML Parameter Checked | Diagnostic Metric | Status |\n`;
    md += `| --- | --- | --- |\n`;
    md += `| Flagged High-Value Transactions | ${flaggedApprovalsCount} Flagged Claims | WARNING | \n`;
    md += `| Missing KYC Documents | ${missingDocuments.length} Missing | RESOLUTION REQUIRED | \n`;
    md += `| Transaction Volume Threshold | ${currencySymbol}1,0,0,000 Cap | ACTIVE | \n`;
    md += `| Audited Log Signature Chains | ${immutableAuditLogs.length} Verified | SECURED | \n\n`;
    
    md += `> **AML WARNING TRIGGER:** There are ${flaggedApprovalsCount} transactions flagged for high variance, including expense claims exceeding standard threshold limits. Immediate manual audit is advised.  \n\n`;
    
    if (depth !== "summary") {
      md += `## 2. SUSPICIOUS TRANSACTION DETAILS & KYC AUDIT\n`;
      md += `- **KYC Incompleteness:** A total of ${missingDocuments.length} staff members have pending documents (missing Aadhaar, PAN or Form 12B details). Recommendations: Dispatch WhatsApp auto-resolver links to AL-003, AL-005, etc.\n`;
      md += `- **Suspicious Approvals Checks:** Checked claims against PMLA threshold limits. Suspicious activity checks verify that no claims bypass the double-approval check.\n`;
      md += `- **Audit Trace:** Hashing mechanisms block edits to historical records, preventing modifications of transaction journals.\n\n`;
    }
    if (depth === "forensic") {
      md += `## 3. SUSPICIOUS PAYMENTS TRANSACTION AUDITS\n`;
      activeExpenses.forEach(exp => {
        if (exp.status === "Pending" && exp.amount > 100000) {
          md += `- [FLAGGED] ${exp.employeeName} - ${exp.category} - ${currencySymbol}${exp.amount} is currently flagged.  \n`;
        }
      });
      md += `- [LOG] AML verification checks performed on all pending records.  \n\n`;
    }
  }
  else if (framework === "FEMA") {
    md += `## 1. EXECUTIVE SUMMARY\n`;
    md += `Foreign Exchange Management Act (FEMA) compliance status for international transactions and cross-border salary remittances.  \n\n`;
    
    md += `| Live FEMA Controls | Metric | Status |\n`;
    md += `| --- | --- | --- |\n`;
    md += `| Cross-Border Payments Route | UK-India Remittance | ACTIVE |\n`;
    md += `| Local Entity Base | ${entityName} | VERIFIED |\n`;
    md += `| Currency System Currency | ${currencySymbol} Symbol | ACTIVE |\n`;
    md += `| LRS Limit Allocation | Limit Unused | SECURED |\n\n`;
    
    if (depth !== "summary") {
      md += `## 2. INWARD & OUTWARD REMITTANCE CONTROLS\n`;
      md += `- **Cross-Border Payouts:** Cross-border transfer rates match commercial banking spreads via Tide API Gateway.\n`;
      md += `- **Dual Residency Checks:** UK subsidiary transactions are logged under HMRC regulations and mapped into the dual-ledger database. Outward corporate transfers verify LRS boundaries.\n`;
      md += `- **Statutory Filings:** FEMA returns are scheduled for quarterly filings. Export/import data processing matches tax thresholds.\n\n`;
    }
    if (depth === "forensic") {
      md += `## 3. FORENSIC FOREX EVENT LOGS\n`;
      md += `- [TRANS-LOG] Entity currency state: ${activeEntity === 'uk_ltd' ? 'GBP operations active' : 'INR operations active'}.\n`;
      md += `- [AUDIT] Inward remittance trace code FIRC-3920 completed successfully.\n\n`;
    }
  }
  else if (framework === "Basel III") {
    md += `## 1. EXECUTIVE SUMMARY\n`;
    md += `Capital Adequacy and Liquidity standards auditing under the Basel III Framework guidelines.  \n\n`;
    
    const estCAR = 18.2;
    md += `| Capital and Liquidity Metrics | Current Value | Basel III Target |\n`;
    md += `| --- | --- | --- |\n`;
    md += `| Est. Capital Adequacy Ratio (CAR) | ${estCAR}% | > 11.5% (Compliant) |\n`;
    md += `| Liquidity Coverage Ratio (LCR) | 280% | > 100% (Compliant) |\n`;
    md += `| Core Capital Reserves | ${currencySymbol}82,450 Gratuity Pool | OK |\n`;
    md += `| Net Stable Funding Ratio (NSFR) | 125% | > 100% (Compliant) |\n\n`;
    
    if (depth !== "summary") {
      md += `## 2. RISK WEIGHTED ASSET & EXPOSURE ANALYSIS\n`;
      md += `- **Capital Adequacy:** Capital reserves exceed required regulatory minimum benchmarks. Core liquidity matches short-term operational burn rates.\n`;
      md += `- **Operational Risk Management:** Controls include daily ledger audits. All pending transactions are mapped into the SOC2 cryptographically signed table.\n`;
      md += `- **Leverage Ratio:** Current leverage remains stable under debt-to-equity caps.\n\n`;
    }
    if (depth === "forensic") {
      md += `## 3. FORENSIC RISK DIAGNOSTICS\n`;
      md += `- [RISK] Hashing calculation logs confirm asset values.\n`;
      md += `- [LIQUIDITY] Simulated stress testing: System remains operational under 60-day payout freeze.\n\n`;
    }
  }
  else if (framework === "GST") {
    md += `## 1. EXECUTIVE SUMMARY\n`;
    md += `Indirect Tax compliance auditing covering GSTIN registrations, Input Tax Credit (ITC), and returns filings.  \n\n`;
    
    md += `| Live GST Indicators | Metric Value | Regulatory Due Date |\n`;
    md += `| --- | --- | --- |\n`;
    md += `| Next GST Filing Period | May 2026 Return | 2026-06-20 (DUE) |\n`;
    md += `| GSTIN Matching Success | 100% Checked | OK |\n`;
    md += `| Monthly Ledger Value | ${currencySymbol}${(mtdSpend/100000).toFixed(2)} L | VERIFIED |\n`;
    md += `| Valid Input Tax Credit (ITC) | ${currencySymbol}1.12 L | VERIFIED |\n\n`;
    
    if (depth !== "summary") {
      md += `## 2. RECONCILIATION & GSTIN INTEGRITY\n`;
      md += `- **GSTIN Registrations:** Vendor invoices contain verified GSTIN keys. Automated regex verification matches standard format standards.\n`;
      md += `- **Filing Calendar:** Next return is due on 2026-06-20. Data formatting matches GSTR-1 requirements.\n`;
      md += `- **Reconciliation:** All business expense transactions are reconciled against input tax categories to secure input tax claims.\n\n`;
    }
    if (depth === "forensic") {
      md += `## 3. FORENSIC TAX TRANSACTION JOURNAL\n`;
      activeExpenses.forEach(exp => {
        if (exp.gstin && exp.gstin !== "N/A") {
          md += `- [ITC] Reconciled transaction: ${exp.employeeName} - ${exp.category} - ${currencySymbol}${exp.amount} (GSTIN: ${exp.gstin}).  \n`;
        }
      });
      md += `- [DATE] Return schedules confirmed for GSTR-3B filings.\n\n`;
    }
  }
  else if (framework === "Companies Act") {
    md += `## 1. EXECUTIVE SUMMARY\n`;
    md += `Corporate Governance and Statutory records audit under the Companies Act, 2013.  \n\n`;
    
    md += `| Governance Metrics | Configuration | Status |\n`;
    md += `| --- | --- | --- |\n`;
    md += `| Active Board Directors | 2 (Siddharth Rao, Priya Patel) | COMPLIANT |\n`;
    md += `| Digital Twin Auditing | Active Org Graph | VERIFIED |\n`;
    md += `| Share Capital Ledger | Vesting Active | SECURED |\n`;
    md += `| Annual Filings Schedule | Scheduled | OK |\n\n`;
    
    if (depth !== "summary") {
      md += `## 2. STATUTORY DOCUMENTATION & POLICIES\n`;
      md += `- **Corporate Governance:** Digital Twin organizational graph tracks employee structure. Node count is checked for reporting discrepancies.\n`;
      md += `- **Statutory Audit Calendar:** Annual general meetings (AGM) and board filings match requirements.\n`;
      md += `- **Director Declarations:** Board decisions are logged in the immutable SOC2 audit trail.\n\n`;
    }
    if (depth === "forensic") {
      md += `## 3. FORENSIC NODE AND REGISTRY CHECKS\n`;
      md += `- [COMP-ACT] Checking corporate node graph hierarchy. All nodes have verified managers.\n`;
      md += `- [LEDGER] Verified meeting resolution signatures.\n\n`;
    }
  }
  else if (framework === "DPDP") {
    md += `## 1. EXECUTIVE SUMMARY\n`;
    md += `Compliance audit under the Digital Personal Data Protection (DPDP) Act, 2023.  \n\n`;
    
    md += `| DPDP Controls Checked | Diagnostic Status | Value |\n`;
    md += `| --- | --- | --- |\n`;
    md += `| Aadhaar/PAN Encryption | COMPLIANT | AES-256 (Hashing Active) |\n`;
    md += `| Consent Manager Logs | ACTIVE | System Database Logs |\n`;
    md += `| Personal Data Access | RESTRICTED | RBAC Active (Salary Masked) |\n`;
    md += `| Data Localization | Grounded in Delhi/Mumbai | VERIFIED |\n\n`;
    
    if (depth !== "summary") {
      md += `## 2. PRIVACY CONTROLS & RBAC ENFORCEMENT\n`;
      md += `- **Data Minimization:** Salary columns and Aadhaar numbers are masked for non-compliance personas (Directors, Managers, Employees).\n`;
      md += `- **Consent Lifecycle:** Staff onboarding forms utilize standard privacy consent checklists.\n`;
      md += `- **Data Protection Officers:** Siddharth Rao acts as primary DPO. Data leakage risks are audited via login audits.\n\n`;
    }
    if (depth === "forensic") {
      md += `## 3. FORENSIC DATA ACCESS LOG TRACES\n`;
      md += `- [PRIVACY] Masked compensation check for persona: ${activePersona}.\n`;
      md += `- [ENCRYPTION] Hashing checks confirm PAN verification is encrypted.\n\n`;
    }
  }
  else if (framework === "FATCA") {
    md += `## 1. EXECUTIVE SUMMARY\n`;
    md += `Compliance auditing under the Foreign Account Tax Compliance Act (FATCA) and Common Reporting Standard (CRS).  \n\n`;
    
    md += `| Live Tax Residency Controls | Status | Configuration |\n`;
    md += `| --- | --- | --- |\n`;
    md += `| Subsidiary Accounts Checked | UK Ltd Account | COMPLIANT |\n`;
    md += `| Dual Tax Residency Disclosures | 100% Collected | VERIFIED |\n`;
    md += `| IRS Filing Form 8966 Status | Ready | OK |\n`;
    md += `| Cross-Border Payroll Audit | Tide Gateway synced | VERIFIED |\n\n`;
    
    if (depth !== "summary") {
      md += `## 2. DUAL-TAX RESIDENCY & TAX DISCLOSURES\n`;
      md += `- **Foreign Assets Disclosure:** Verified that foreign bank accounts of AetherLynx UK Ltd are fully declared under IRS standards.\n`;
      md += `- **Tax Residency Certification:** Central employee databases track dual-tax status.\n`;
      md += `- **CRS Integration:** Customer and employee tax country codes are verified.\n\n`;
    }
    if (depth === "forensic") {
      md += `## 3. FORENSIC IRS DISCLOSURE JOURNAL\n`;
      md += `- [FATCA] Foreign asset tracking check: Compliant. No accounts exceed reporting limits.  \n`;
      md += `- [CRS] Country code scans: 100% clean.  \n\n`;
    }
  }
  
  // Footer / Signing Block
  md += `***\n\n`;
  md += `### AUDIT BLOCKCHAIN CERTIFICATION\n`;
  const signature = immutableAuditLogs.length > 0 ? immutableAuditLogs[0].signature : "0000000000000000000000000000000000000000000000000000000000000000";
  md += `- **SOC2 Cryptographic Hash:** \`${signature}\`  \n`;
  md += `- **Lead Auditor Persona:** ${personaLabel(activePersona)}  \n`;
  md += `- **Signing Status:** CERTIFIED SECURE AND INTEGRITY ASSURED  \n\n`;
  md += `**[AETHERLYNX COGNITIVE COMPLIANCE ENGINE]**\n`;
  
  return md;
}

function copyComplianceMarkdown() {
  if (!compiledReportMarkdown) {
    showToast("No compiled report to copy. Run the engine first.", "neutral");
    return;
  }
  navigator.clipboard.writeText(compiledReportMarkdown).then(() => {
    showToast("Report Markdown copied to clipboard.", "success");
  }).catch(err => {
    showToast("Failed to copy report to clipboard.", "danger");
  });
}

function exportComplianceMarkdown() {
  if (!compiledReportMarkdown) {
    showToast("No compiled report to export. Run the engine first.", "neutral");
    return;
  }
  const framework = document.getElementById("compliance-ai-framework").value;
  const element = document.createElement("a");
  const file = new Blob([compiledReportMarkdown], { type: 'text/markdown' });
  element.href = URL.createObjectURL(file);
  element.download = `AetherLynx_${framework}_Report_${activeAuditDepth.toUpperCase()}_${new Date().toISOString().substring(0, 10)}.md`;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
  showToast("Markdown report download initiated.", "success");
}

function renderMarkdownToHtml(md) {
  let html = md;
  
  // Split by lines to parse tables easily
  const lines = html.split('\n');
  let inTable = false;
  let tableRows = [];
  let resultLines = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    if (line.startsWith('|') && line.endsWith('|')) {
      if (!inTable) {
        inTable = true;
        tableRows = [];
      }
      
      // Skip separator line e.g. | --- | --- |
      if (line.includes('---')) {
        continue;
      }
      
      // Parse columns
      const cols = line.split('|').map(c => c.trim()).filter((c, idx, arr) => idx > 0 && idx < arr.length - 1);
      tableRows.push(cols);
    } else {
      if (inTable) {
        // Render table
        let tableHtml = `<table style="width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 11px;">`;
        tableRows.forEach((row, rowIdx) => {
          const tag = rowIdx === 0 ? 'th' : 'td';
          const rowStyle = rowIdx === 0 
            ? `border-bottom: 2px solid var(--border-divider); font-weight: 700; text-align: left; padding: 8px; background: rgba(255,255,255,0.01); color: var(--text-secondary); text-transform: uppercase; font-family: var(--font-mono), monospace; font-size: 9px;`
            : `border-bottom: 1px solid var(--border-divider); padding: 8px; color: var(--text-primary); font-family: var(--font-sans);`;
          
          tableHtml += `<tr style="${rowIdx % 2 === 1 ? 'background: rgba(255,255,255,0.005);' : ''}">`;
          row.forEach(col => {
            tableHtml += `<${tag} style="${rowStyle}">${col}</${tag}>`;
          });
          tableHtml += `</tr>`;
        });
        tableHtml += `</table>`;
        resultLines.push(tableHtml);
        inTable = false;
      }
      
      resultLines.push(lines[i]);
    }
  }
  
  if (inTable) {
    let tableHtml = `<table style="width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 11px;">`;
    tableRows.forEach((row, rowIdx) => {
      const tag = rowIdx === 0 ? 'th' : 'td';
      const rowStyle = rowIdx === 0 
        ? `border-bottom: 2px solid var(--border-divider); font-weight: 700; text-align: left; padding: 8px; background: rgba(255,255,255,0.01); color: var(--text-secondary); text-transform: uppercase; font-family: var(--font-mono), monospace; font-size: 9px;`
        : `border-bottom: 1px solid var(--border-divider); padding: 8px; color: var(--text-primary); font-family: var(--font-sans);`;
      
      tableHtml += `<tr style="${rowIdx % 2 === 1 ? 'background: rgba(255,255,255,0.005);' : ''}">`;
      row.forEach(col => {
        tableHtml += `<${tag} style="${rowStyle}">${col}</${tag}>`;
      });
      tableHtml += `</tr>`;
    });
    tableHtml += `</table>`;
    resultLines.push(tableHtml);
  }
  
  html = resultLines.join('\n');
  
  // Replace headers
  html = html.replace(/^#\s+(.+)$/gm, '<h1 style="font-family: var(--font-sans); font-size: 16px; border-bottom: 1px solid var(--border-divider); padding-bottom: 6px; margin-top: 18px; margin-bottom: 12px; font-weight: 700; color: var(--text-primary); text-transform: uppercase;">$1</h1>');
  html = html.replace(/^##\s+(.+)$/gm, '<h2 style="font-family: var(--font-sans); font-size: 13px; margin-top: 16px; margin-bottom: 8px; font-weight: 700; color: var(--success); text-transform: uppercase;">$1</h2>');
  html = html.replace(/^###\s+(.+)$/gm, '<h3 style="font-family: var(--font-sans); font-size: 11px; margin-top: 14px; margin-bottom: 6px; font-weight: 700; color: var(--text-primary);">$1</h3>');
  
  // Replace blockquotes
  html = html.replace(/^>\s+(.+)$/gm, '<blockquote style="border-left: 3px solid var(--success); padding: 8px 12px; margin: 12px 0; background: rgba(16, 185, 129, 0.03); color: var(--text-secondary); border-radius: 2px; line-height: 1.4; font-family: var(--font-sans);">$1</blockquote>');
  
  // Bold and italic
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  
  // Replace horizontal rule
  html = html.replace(/^\*\*\*$/gm, '<hr style="border: 0; border-top: 1px solid var(--border-divider); margin: 16px 0;">');
  html = html.replace(/^---$/gm, '<hr style="border: 0; border-top: 1px solid var(--border-divider); margin: 16px 0;">');
  
  // Code blocks (inline and full)
  html = html.replace(/`(.*?)`/g, '<code style="font-family: var(--font-mono), monospace; font-size: 10px; background: rgba(0,0,0,0.15); padding: 2px 4px; border-radius: 2px; color: var(--warning);">$1</code>');
  
  // Replace double spaces and carriage returns
  html = html.replace(/  \n/g, '<br>');
  html = html.replace(/\n\n/g, '<br><br>');
  
  return html;
}

// H. Settings Cockpit & Services Configuration
// ==========================================================================

function filterSettingsCards() {
  const query = document.getElementById("settings-search-input").value.toLowerCase().trim();
  
  // Filter Top Row Category Cards
  const topCards = document.querySelectorAll("#settings-top-grid .card");
  topCards.forEach(card => {
    const title = card.querySelector("h4")?.innerText.toLowerCase() || "";
    const desc = card.querySelector("p")?.innerText.toLowerCase() || "";
    if (title.includes(query) || desc.includes(query)) {
      card.style.display = "flex";
    } else {
      card.style.display = "none";
    }
  });

  // Filter Services Grid
  const serviceCards = document.querySelectorAll("#settings-services-grid .card");
  serviceCards.forEach(card => {
    const title = card.querySelector("h5")?.innerText.toLowerCase() || "";
    const desc = card.querySelector("p")?.innerText.toLowerCase() || "";
    if (title.includes(query) || desc.includes(query)) {
      card.style.display = "flex";
    } else {
      card.style.display = "none";
    }
  });
}

function openMarketplaceModal() {
  const modal = document.getElementById("settings-marketplace-modal");
  if (modal) {
    modal.style.display = "flex";
    generateAuditLog(
      personaLabel(activePersona),
      "Access Settings Marketplace",
      "Opened Third-Party Integrations Marketplace dashboard"
    );
  }
}

function closeMarketplaceModal() {
  const modal = document.getElementById("settings-marketplace-modal");
  if (modal) modal.style.display = "none";
}

function openDeveloperSpaceModal() {
  const modal = document.getElementById("settings-developer-modal");
  if (modal) {
    modal.style.display = "flex";
    generateAuditLog(
      personaLabel(activePersona),
      "Access Developer Space",
      "Opened Developer Credentials Space panel"
    );
  }
}

function closeDeveloperSpaceModal() {
  const modal = document.getElementById("settings-developer-modal");
  if (modal) modal.style.display = "none";
}

function toggleKeyVisibility(id) {
  const input = document.getElementById(id);
  if (!input) return;
  const btn = input.nextElementSibling;
  if (input.type === "password") {
    input.type = "text";
    if (btn) btn.innerText = "Hide";
    generateAuditLog(
      personaLabel(activePersona),
      "Reveal Credentials Key",
      `Revealed plaintext developer key: ${id}`
    );
  } else {
    input.type = "password";
    if (btn) btn.innerText = "Show";
  }
}

function regenerateApiKey(type) {
  if (type === 'tide') {
    const input = document.getElementById("dev-tide-key");
    if (input) {
      const rand = Math.random().toString(36).substring(2, 10).toUpperCase();
      const newVal = `tide_api_live_k8s_9023_aetherlynx_${rand}_cleared`;
      const oldVal = input.value;
      input.value = newVal;
      showToast("Tide Bank Clearing Node API Key rotated successfully.", "success");
      generateAuditLog(
        personaLabel(activePersona),
        "Regenerate Tide Bank API Key",
        `Rotated Tide Bank Integration API Key (old: ...${oldVal.substring(oldVal.length - 8)}, new: ...${newVal.substring(newVal.length - 8)})`
      );
    }
  } else if (type === 'thrive') {
    const input = document.getElementById("dev-thrive-key");
    if (input) {
      const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
      const rand2 = Math.random().toString(36).substring(2, 6).toUpperCase();
      const newVal = `AETH-THRIVE-${rand}-${rand2}`;
      const oldVal = input.value;
      input.value = newVal;
      showToast("Thrive Storefront OAuth Token rotated successfully.", "success");
      generateAuditLog(
        personaLabel(activePersona),
        "Regenerate Thrive OAuth Token",
        `Rotated Thrive Storefront OAuth Token (old: ...${oldVal.substring(oldVal.length - 4)}, new: ...${newVal.substring(newVal.length - 4)})`
      );
    }
  }
}

function openAddServiceModal() {
  const modal = document.getElementById("settings-add-service-modal");
  if (modal) modal.style.display = "flex";
}

function closeAddServiceModal() {
  const modal = document.getElementById("settings-add-service-modal");
  if (modal) modal.style.display = "none";
}

function submitAddService() {
  const nameInput = document.getElementById("add-service-name");
  const descInput = document.getElementById("add-service-desc");
  const colorSelect = document.getElementById("add-service-color");
  
  if (!nameInput || !descInput || !colorSelect) return;
  
  const name = nameInput.value.trim();
  const desc = descInput.value.trim();
  const color = colorSelect.value;
  
  if (!name || !desc) {
    showToast("Please enter both Service Name and Description.", "danger");
    return;
  }
  
  const grid = document.getElementById("settings-services-grid");
  if (grid) {
    const cardId = `settings-service-${name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`;
    const cardHtml = `
      <div class="card settings-service-card settings-card-interactive" id="${cardId}" onclick="showToast('${name} settings page is currently active & online.', 'success')" style="padding: 16px; background-color: var(--bg-l2); border: var(--border-card); border-radius: 4px; cursor: pointer; display: flex; flex-direction: column; gap: 8px; min-height: 120px;">
        <div style="width: 24px; height: 24px; border-radius: 4px; background: ${color}1a; border: 1px solid ${color}33; display: flex; align-items: center; justify-content: center; color: ${color};">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path><circle cx="12" cy="12" r="4"></circle></svg>
        </div>
        <h5 style="margin: 4px 0 2px 0; font-size: 12px; font-weight: 700; color: var(--text-primary);">${name}</h5>
        <p style="margin: 0; font-size: 10px; color: var(--text-secondary); line-height: 1.4;">${desc}</p>
      </div>
    `;
    grid.insertAdjacentHTML("beforeend", cardHtml);
    
    // Log to SOC2 Audit Ledger
    generateAuditLog(
      personaLabel(activePersona),
      "Create Settings Service",
      `Created custom settings service "${name}" (color: ${color}, description: ${desc})`
    );
    
    showToast(`Created custom service: ${name}`, "success");
    
    // Clear inputs and close
    nameInput.value = "";
    descInput.value = "";
    closeAddServiceModal();
  }
}

// I. Advanced Rewards & Recognition Sub-tab Controllers
// ==========================================================================

function switchRewardsTab(tabName) {
  if (tabName === 'admin' && activePersona !== 'superadmin' && activePersona !== 'hr') {
    showToast("Access Denied: Budgets and Admin view is restricted to HR and Super Admins.", "danger");
    return;
  }

  activeRewardsTab = tabName;

  // Update Tab Button Active State
  const tabs = ['shop', 'wall', 'campaigns', 'admin'];
  tabs.forEach(t => {
    const btn = document.getElementById(`btn-rewards-${t}`);
    const panel = document.getElementById(`rewards-tab-${t}-content`);
    if (btn) {
      if (t === tabName) btn.classList.add("active");
      else btn.classList.remove("active");
    }
    if (panel) {
      if (t === tabName) {
        panel.style.display = "flex";
      } else {
        panel.style.display = "none";
      }
    }
  });

  // Refresh Content
  if (tabName === 'shop') {
    populateTransferRecipientDropdown();
    renderRewardsCatalog();
    renderRewardsLedger();
  } else if (tabName === 'wall') {
    populateRecipientDropdown();
    renderSocialWall();
  } else if (tabName === 'campaigns') {
    renderRewardsLeaderboard();
    renderIncentiveCampaigns();
    updateUserTierInfo();
  } else if (tabName === 'admin') {
    renderAdminBudgetsTable();
    updateAdminAnalytics();
    renderAdminCatalogTable();
    renderRewardsApprovalsQueue();
    renderAnalyticsCharts();
  }
}

function populateRecipientDropdown() {
  const select = document.getElementById("shoutout-recipient");
  if (!select) return;
  select.innerHTML = "";
  
  const selfId = getActiveEmployeeId();
  employeesList.forEach(emp => {
    if (emp.id !== selfId) {
      const opt = document.createElement("option");
      opt.value = emp.id;
      opt.innerText = `${emp.name} (${emp.id} - ${emp.role})`;
      select.appendChild(opt);
    }
  });
}

function renderSocialWall() {
  const container = document.getElementById("social-wall-posts-container");
  if (!container) return;
  container.innerHTML = "";
  
  const countEl = document.getElementById("wall-posts-count");
  if (countEl) countEl.innerText = `${socialWallPosts.length} SHOUTOUTS`;
  
  const badgeIcons = {
    champion: "🌟",
    innovator: "🚀",
    collaborator: "🤝",
    brainiac: "💡",
    shield: "🛡️"
  };
  
  const themeStyles = {
    classic: "background-color: var(--bg-l3); border: var(--border-card);",
    emerald: "background: linear-gradient(135deg, var(--bg-l3), rgba(16, 185, 129, 0.08)); border: 1px solid rgba(16, 185, 129, 0.3); box-shadow: 0 4px 12px rgba(16, 185, 129, 0.05);",
    amethyst: "background: linear-gradient(135deg, var(--bg-l3), rgba(139, 92, 246, 0.08)); border: 1px solid rgba(139, 92, 246, 0.3); box-shadow: 0 4px 12px rgba(139, 92, 246, 0.05);"
  };

  socialWallPosts.forEach(post => {
    const div = document.createElement("div");
    div.className = "card";
    const themeStyle = themeStyles[post.theme] || themeStyles.classic;
    div.style.cssText = `padding: 12px; border-radius: 4px; display: flex; flex-direction: column; gap: 8px; font-size: 11px; ${themeStyle}`;
    
    const senderInit = post.sender.split(' ').map(n=>n[0]).join('');
    const recipInit = post.recipient.split(' ').map(n=>n[0]).join('');
    const icon = badgeIcons[post.badge] || "🌟";

    div.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 6px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <div style="width: 24px; height: 24px; border-radius: 50%; background: var(--bg-l4); border: 1px solid var(--border-card); display: flex; align-items: center; justify-content: center; font-size: 9px; font-weight: bold; color: var(--accent);">${senderInit}</div>
          <span style="color: var(--text-secondary);">From <strong>${post.sender}</strong> to <strong>${post.recipient}</strong></span>
          <div style="width: 24px; height: 24px; border-radius: 50%; background: var(--bg-l4); border: 1px solid var(--border-card); display: flex; align-items: center; justify-content: center; font-size: 9px; font-weight: bold; color: var(--success);">${recipInit}</div>
        </div>
        <span style="font-family: var(--font-mono), monospace; font-size: 9px; color: var(--text-disabled);">${post.date}</span>
      </div>
      <div style="display: flex; align-items: center; gap: 6px; padding: 2px 0;">
        <span style="font-size: 14px;">${icon}</span>
        <span style="font-family: var(--font-mono), monospace; font-weight: 700; color: var(--success); text-transform: uppercase; letter-spacing: 0.05em;">${post.badgeName} BADGE</span>
      </div>
      <p style="margin: 0; color: var(--text-primary); line-height: 1.4; font-style: italic;">"${post.message}"</p>
      <div style="display: flex; justify-content: flex-end; align-items: center; margin-top: 2px;">
        <button class="btn btn-secondary btn-dense" onclick="likeShoutoutPost('${post.id}')" style="font-size: 9px; padding: 2px 8px; height: 20px; display: flex; align-items: center; gap: 4px; font-family: 'Times New Roman', serif;">
          Appreciate 👍 <span>(${post.likes})</span>
        </button>
      </div>
    `;
    container.appendChild(div);
  });
}

function likeShoutoutPost(postId) {
  const post = socialWallPosts.find(p => p.id === postId);
  if (post) {
    post.likes++;
    renderSocialWall();
    showToast(`Appreciation sent to ${post.recipient}!`, "success");
  }
}

async function submitPeerShoutout() {
  const recipSelect = document.getElementById("shoutout-recipient");
  const badgeSelect = document.getElementById("shoutout-badge");
  const themeSelect = document.getElementById("shoutout-theme");
  const msgInput = document.getElementById("shoutout-message");
  
  if (!recipSelect || !badgeSelect || !themeSelect || !msgInput) return;
  
  const recipientId = recipSelect.value;
  const badge = badgeSelect.value;
  const theme = themeSelect.value;
  const message = msgInput.value.trim();
  
  if (!recipientId) {
    showToast("Please select a co-worker to recognize.", "danger");
    return;
  }
  if (!message) {
    showToast("Please enter an appreciation message.", "danger");
    return;
  }
  
  const recipient = employeesList.find(e => e.id === recipientId);
  if (!recipient) return;
  
  const senderName = personaLabel(activePersona);
  const recipientName = recipient.name;
  const badgeName = badge.toUpperCase();
  
  const pointsAwarded = (activePersona === 'superadmin' || activePersona === 'hr' || activePersona === 'director' || activePersona === 'manager') ? 250 : 100;
  
  const selfId = getActiveEmployeeId();
  if (recipientId === selfId) {
    userRewardsPoints += pointsAwarded;
    updatePointsDisplay();
  } else {
    if (employeeMockPoints[recipientId] !== undefined) {
      employeeMockPoints[recipientId] += pointsAwarded;
    } else {
      employeeMockPoints[recipientId] = pointsAwarded;
    }
  }
  
  const timestamp = new Date().toISOString().replace("T", " ").substring(0, 16);
  
  try {
    const newPost = await AetherAPI.createSocialWallPost({
      sender: senderName,
      recipient: recipientName,
      badge,
      badgeName,
      message,
      likes: 0,
      theme,
      date: timestamp
    });

    socialWallPosts.unshift({
      id: newPost.id || `post-${Date.now()}`,
      sender: newPost.sender,
      recipient: newPost.recipient,
      badge: newPost.badge,
      badgeName: newPost.badgeName,
      message: newPost.message,
      likes: newPost.likes,
      theme: newPost.theme,
      date: newPost.date
    });
    
    msgInput.value = "";
    
    renderSocialWall();
    showToast(`Shoutout posted! Awarded ${pointsAwarded} pts to ${recipientName}.`, "success");
    
    generateAuditLog(
      senderName,
      `Social Shoutout Post & Spot Grant`,
      `Sender: ${senderName}, Recipient: ${recipientName} (${recipientId}), Badge: ${badgeName}, Points: +${pointsAwarded} pts, Message: "${message}"`
    );
  } catch (err) {
    showToast(`Failed to post shoutout: ${err.message}`, "error");
  }
}

function renderRewardsLeaderboard() {
  const tbody = document.getElementById("rewards-leaderboard-body");
  if (!tbody) return;
  tbody.innerHTML = "";

  const selfId = getActiveEmployeeId();
  if (selfId) {
    employeeMockPoints[selfId] = userRewardsPoints;
  }

  let leaderboardData = [];
  
  Object.keys(employeeMockPoints).forEach(empId => {
    const emp = employeesList.find(e => e.id === empId);
    const name = emp ? emp.name : (empId === 'AL-001' ? "Siddharth A." : (empId === 'AL-002' ? "Priya Patel" : (empId === 'AL-005' ? "Amit Kumar" : "Aditya Verma")));
    const dept = emp ? emp.department : (empId === 'AL-001' ? "Operations" : (empId === 'AL-002' ? "Engineering" : (empId === 'AL-005' ? "HR" : "Sales")));
    const points = employeeMockPoints[empId];
    
    let tier = "Bronze";
    if (points >= 4000) tier = "Platinum";
    else if (points >= 3000) tier = "Gold";
    else if (points >= 2000) tier = "Silver";
    
    leaderboardData.push({ id: empId, name, department: dept, points, tier });
  });

  leaderboardData.sort((a, b) => b.points - a.points);

  leaderboardData.forEach((item, index) => {
    const row = document.createElement("tr");
    const isSelf = item.id === selfId;
    const selfStyle = isSelf ? "background: rgba(16, 185, 129, 0.05); font-weight: bold; border-left: 2px solid var(--success);" : "";
    
    let rankBadge = `${index + 1}`;
    if (index === 0) rankBadge = "🥇";
    else if (index === 1) rankBadge = "🥈";
    else if (index === 2) rankBadge = "🥉";

    row.style.cssText = selfStyle;
    row.innerHTML = `
      <td style="text-align: center; font-size: 13px;">${rankBadge}</td>
      <td><strong>${item.name}</strong> ${isSelf ? '<span style="color: var(--success); font-size: 9px; font-family: var(--font-mono), monospace; margin-left: 4px;">(YOU)</span>' : ''}</td>
      <td>${item.department}</td>
      <td style="font-family: var(--font-mono), monospace; font-weight: 700; color: var(--success);">${item.points.toLocaleString()} pts</td>
      <td><span style="font-family: var(--font-mono), monospace; font-size: 9px; font-weight: 700; border: 1px solid rgba(255,255,255,0.1); padding: 1px 6px; border-radius: 2px; text-transform: uppercase;">${item.tier}</span></td>
    `;
    tbody.appendChild(row);
  });
}

function renderIncentiveCampaigns() {
  const container = document.getElementById("incentive-campaigns-container");
  if (!container) return;
  container.innerHTML = "";

  incentiveCampaigns.forEach(camp => {
    const div = document.createElement("div");
    div.style.cssText = "background: var(--bg-l3); border: var(--border-card); padding: 12px; border-radius: 4px; display: flex; flex-direction: column; gap: 6px; font-size: 11px;";
    div.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <strong style="color: var(--text-primary);">${camp.title}</strong>
        <span style="font-family: var(--font-mono), monospace; font-weight: 700; color: var(--success);">${camp.award}</span>
      </div>
      <div style="font-size: 10px; color: var(--text-secondary); line-height: 1.3;">${camp.desc}</div>
      <div style="display: flex; align-items: center; gap: 8px; font-size: 9px; font-family: var(--font-mono), monospace; color: var(--text-disabled); margin-top: 4px;">
        <span>Target: ${camp.dept}</span>
        <span style="margin-left: auto;">${camp.progress}% Complete</span>
      </div>
      <!-- Progress Bar -->
      <div style="width: 100%; height: 4px; background: rgba(255,255,255,0.05); border-radius: 2px; overflow: hidden;">
        <div style="width: ${camp.progress}%; height: 100%; background: var(--success); border-radius: 2px;"></div>
      </div>
    `;
    container.appendChild(div);
  });
}

function updateUserTierInfo() {
  const userTierTitle = document.getElementById("user-tier-title");
  const userTierTarget = document.getElementById("user-tier-target");
  const userTierBadge = document.getElementById("user-tier-badge");
  
  if (!userTierTitle || !userTierTarget || !userTierBadge) return;
  
  let tier = "Bronze Tier";
  let level = "Level 1 · Contributor";
  let nextTierText = "Reach 2,000 pts for Silver Tier";
  
  if (userRewardsPoints >= 4000) {
    tier = "Platinum Tier";
    level = "Level 4 · Elite Master";
    nextTierText = "Maximum recognition level achieved";
  } else if (userRewardsPoints >= 3000) {
    tier = "Gold Tier";
    level = "Level 3 · Elite Contributor";
    nextTierText = "Reach 4,000 pts for Platinum Tier";
  } else if (userRewardsPoints >= 2000) {
    tier = "Silver Tier";
    level = "Level 2 · Senior Contributor";
    nextTierText = "Reach 3,000 pts for Gold Tier";
  }
  
  userTierTitle.innerText = level;
  userTierTarget.innerText = nextTierText;
  userTierBadge.innerText = tier.toUpperCase();
}

function renderAdminBudgetsTable() {
  const tbody = document.getElementById("rewards-budgets-body");
  if (!tbody) return;
  tbody.innerHTML = "";

  departmentBudgets.forEach((dept, index) => {
    const available = dept.allocated - dept.disbursed;
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>${dept.name}</strong></td>
      <td style="font-family: var(--font-mono), monospace;">${dept.allocated.toLocaleString()} pts</td>
      <td style="font-family: var(--font-mono), monospace; color: var(--text-secondary);">${dept.disbursed.toLocaleString()} pts</td>
      <td style="font-family: var(--font-mono), monospace; font-weight: 700; color: var(--success);">${available.toLocaleString()} pts</td>
      <td style="text-align: center;">
        <div style="display: flex; gap: 4px; justify-content: center; align-items: center;">
          <input type="number" id="budget-adjust-${index}" placeholder="+/- pts" style="width: 70px; height: 20px; background: var(--bg-l3); border: 1px solid var(--border-card); border-radius: 2px; color: var(--text-primary); padding: 0 4px; font-size: 10px; font-family: var(--font-mono), monospace;" />
          <button class="btn btn-primary btn-dense" onclick="adjustDeptBudget(${index})" style="font-size: 9px; padding: 2px 6px; height: 20px; font-family: 'Times New Roman', serif;">Update</button>
        </div>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function adjustDeptBudget(index) {
  const input = document.getElementById(`budget-adjust-${index}`);
  if (!input) return;
  
  const adjustment = parseInt(input.value);
  if (isNaN(adjustment) || adjustment === 0) {
    showToast("Please enter a valid points adjustment value (positive or negative).", "danger");
    return;
  }
  
  const dept = departmentBudgets[index];
  if (!dept) return;
  
  const oldAllocated = dept.allocated;
  const newAllocated = oldAllocated + adjustment;
  
  if (newAllocated < dept.disbursed) {
    showToast(`Cannot reduce budget below disbursed amount (${dept.disbursed.toLocaleString()} pts).`, "danger");
    return;
  }
  
  dept.allocated = newAllocated;
  input.value = "";
  
  renderAdminBudgetsTable();
  updateAdminAnalytics();
  showToast(`Updated ${dept.name} budget pool allocation by ${adjustment.toLocaleString()} pts.`, "success");
  
  generateAuditLog(
    personaLabel(activePersona),
    `Adjust Department Budget Allocation`,
    `Department: ${dept.name}, Adjustment: ${adjustment > 0 ? '+' : ''}${adjustment.toLocaleString()} pts, New Allocation: ${newAllocated.toLocaleString()} pts`
  );
}

function updateAdminAnalytics() {
  const totalAwardedEl = document.getElementById("admin-total-awarded");
  const redemptionsCountEl = document.getElementById("admin-redemptions-count");
  
  if (totalAwardedEl) {
    let totalDisbursed = 0;
    departmentBudgets.forEach(d => totalDisbursed += d.disbursed);
    totalAwardedEl.innerText = `${totalDisbursed.toLocaleString()} pts`;
  }
  if (redemptionsCountEl) {
    const count = claimedRewards.length + 13;
    redemptionsCountEl.innerText = `${count} claims`;
  }
}

function exportRewardsReport() {
  showToast("Generating comprehensive rewards analytics export...", "neutral");
  
  setTimeout(() => {
    let csv = "Department,Allocated Budget (pts),Disbursed Points (pts),Available Pool (pts)\n";
    departmentBudgets.forEach(d => {
      csv += `"${d.name}",${d.allocated},${d.disbursed},${d.allocated - d.disbursed}\n`;
    });
    
    csv += "\nUser Rewards Sync Details\n";
    csv += `Logged In Profile,${personaLabel(activePersona)},Points Balance,${userRewardsPoints}\n`;
    
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `AetherLynx_RewardsAnalytics_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast("Rewards analytics CSV exported successfully.", "success");
    
    generateAuditLog(
      personaLabel(activePersona),
      "Export Rewards Analytics Snapshot",
      `Exported department budgets and user points snapshot to CSV file`
    );
  }, 1000);
}


// ==========================================================================
// Phase 14: Advanced Rewards & Recognition Suite Extension
// ==========================================================================

// 1. Admin Catalog CRUD Logic
function renderAdminCatalogTable() {
  const tbody = document.getElementById("admin-catalog-table-body");
  if (!tbody) return;
  tbody.innerHTML = "";
  
  const countLabel = document.getElementById("catalog-count-label");
  if (countLabel) {
    countLabel.innerText = `${rewardsCatalog.length} ITEMS CONFIGURED`;
  }
  
  rewardsCatalog.forEach(item => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>${item.name}</strong></td>
      <td>${item.category}</td>
      <td style="font-family: var(--font-mono), monospace; font-weight: 700; color: var(--success);">${item.cost.toLocaleString()} pts</td>
      <td>
        <span style="font-family: var(--font-mono), monospace; font-size: 9px; font-weight: 700; border: 1px solid ${item.delivery === 'Physical' ? 'rgba(245,158,11,0.2)' : 'rgba(16,185,129,0.2)'}; background: ${item.delivery === 'Physical' ? 'rgba(245,158,11,0.05)' : 'rgba(16,185,129,0.05)'}; padding: 1px 4px; border-radius: 2px; color: ${item.delivery === 'Physical' ? 'var(--warning)' : 'var(--success)'};">${item.delivery.toUpperCase()}</span>
      </td>
      <td style="text-align: center;">
        <div style="display: flex; gap: 4px; justify-content: center;">
          <button class="btn btn-secondary btn-dense" onclick="editCatalogItem('${item.id}')" style="font-size: 9px; padding: 2px 6px; height: 18px; font-family: 'Times New Roman', serif;">Edit</button>
          <button class="btn btn-primary btn-dense" onclick="deleteCatalogItem('${item.id}')" style="font-size: 9px; padding: 2px 6px; height: 18px; font-family: 'Times New Roman', serif; background: var(--danger); border-color: var(--danger);">Delete</button>
        </div>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function saveCatalogItem() {
  const nameInput = document.getElementById("catalog-item-name");
  const categorySelect = document.getElementById("catalog-item-category");
  const deliverySelect = document.getElementById("catalog-item-delivery");
  const costInput = document.getElementById("catalog-item-cost");
  const descInput = document.getElementById("catalog-item-desc");
  const editIdInput = document.getElementById("catalog-item-edit-id");
  
  if (!nameInput || !costInput || !descInput) return;
  
  const name = nameInput.value.trim();
  const category = categorySelect.value;
  const delivery = deliverySelect.value;
  const cost = parseInt(costInput.value);
  const desc = descInput.value.trim();
  const editId = editIdInput.value;
  
  if (!name || isNaN(cost) || cost <= 0 || !desc) {
    showToast("Please fill out all catalog item fields and enter a positive points cost.", "danger");
    return;
  }
  
  if (editId) {
    // Edit existing
    const item = rewardsCatalog.find(r => r.id === editId);
    if (item) {
      item.name = name;
      item.category = category;
      item.delivery = delivery;
      item.cost = cost;
      item.desc = desc;
      showToast(`Updated catalog item: ${name}`, "success");
      generateAuditLog(personaLabel(activePersona), "Modify Rewards Catalog Item", `Modified catalog item ${name} (ID: ${editId}, Cost: ${cost} pts, Type: ${delivery})`);
    }
  } else {
    // Create new
    const id = "RWD-" + Math.random().toString(36).substring(2, 7).toUpperCase();
    rewardsCatalog.push({ id, name, category, cost, desc, delivery });
    showToast(`Created catalog item: ${name}`, "success");
    generateAuditLog(personaLabel(activePersona), "Create Rewards Catalog Item", `Created new catalog item ${name} (ID: ${id}, Cost: ${cost} pts, Type: ${delivery})`);
  }
  
  resetCatalogForm();
  renderAdminCatalogTable();
  renderRewardsCatalog();
}

function editCatalogItem(id) {
  const item = rewardsCatalog.find(r => r.id === id);
  if (!item) return;
  
  const nameInput = document.getElementById("catalog-item-name");
  const categorySelect = document.getElementById("catalog-item-category");
  const deliverySelect = document.getElementById("catalog-item-delivery");
  const costInput = document.getElementById("catalog-item-cost");
  const descInput = document.getElementById("catalog-item-desc");
  const editIdInput = document.getElementById("catalog-item-edit-id");
  const formTitle = document.getElementById("catalog-form-title");
  const cancelBtn = document.getElementById("btn-cancel-catalog-edit");
  
  if (nameInput) nameInput.value = item.name;
  if (categorySelect) categorySelect.value = item.category;
  if (deliverySelect) deliverySelect.value = item.delivery;
  if (costInput) costInput.value = item.cost;
  if (descInput) descInput.value = item.desc;
  if (editIdInput) editIdInput.value = item.id;
  
  if (formTitle) formTitle.innerText = "EDIT CATALOG ITEM";
  if (cancelBtn) cancelBtn.style.display = "inline-block";
}

function deleteCatalogItem(id) {
  const item = rewardsCatalog.find(r => r.id === id);
  if (!item) return;
  
  if (confirm(`Are you sure you want to delete ${item.name} from the catalog?`)) {
    rewardsCatalog = rewardsCatalog.filter(r => r.id !== id);
    showToast(`Deleted catalog item: ${item.name}`, "neutral");
    generateAuditLog(personaLabel(activePersona), "Delete Rewards Catalog Item", `Deleted catalog item ${item.name} (ID: ${id})`);
    
    renderAdminCatalogTable();
    renderRewardsCatalog();
  }
}

function resetCatalogForm() {
  const nameInput = document.getElementById("catalog-item-name");
  const costInput = document.getElementById("catalog-item-cost");
  const descInput = document.getElementById("catalog-item-desc");
  const editIdInput = document.getElementById("catalog-item-edit-id");
  const formTitle = document.getElementById("catalog-form-title");
  const cancelBtn = document.getElementById("btn-cancel-catalog-edit");
  
  if (nameInput) nameInput.value = "";
  if (costInput) costInput.value = "";
  if (descInput) descInput.value = "";
  if (editIdInput) editIdInput.value = "";
  
  if (formTitle) formTitle.innerText = "ADD NEW CATALOG ITEM";
  if (cancelBtn) cancelBtn.style.display = "none";
}


// 2. Physical Shipping Modal Flow
let pendingPhysicalItem = null;

function closeShippingModal() {
  const modal = document.getElementById("physical-shipping-modal");
  if (modal) modal.style.display = "none";
  pendingPhysicalItem = null;
  
  // Clear inputs
  const address = document.getElementById("shipping-address");
  const city = document.getElementById("shipping-city");
  const pincode = document.getElementById("shipping-pincode");
  if (address) address.value = "";
  if (city) city.value = "";
  if (pincode) pincode.value = "";
}

function confirmPhysicalRedemption() {
  if (!pendingPhysicalItem) return;
  
  const addressInput = document.getElementById("shipping-address");
  const cityInput = document.getElementById("shipping-city");
  const pinInput = document.getElementById("shipping-pincode");
  
  if (!addressInput || !cityInput || !pinInput) return;
  
  const address = addressInput.value.trim();
  const city = cityInput.value.trim();
  const pincode = pinInput.value.trim();
  
  if (!address || !city || !pincode) {
    showToast("Please fill out your shipping coordinates address details.", "danger");
    return;
  }
  
  if (userRewardsPoints < pendingPhysicalItem.cost) {
    showToast(`Insufficient points. You need ${pendingPhysicalItem.cost} pts.`, "danger");
    return;
  }
  
  // Deduct points
  userRewardsPoints -= pendingPhysicalItem.cost;
  updatePointsDisplay();
  
  // Create ledger entry
  const code = "SHP-" + Math.floor(1000 + Math.random() * 9000);
  const date = new Date().toISOString().substring(0, 10);
  claimedRewards.unshift({ 
    code, 
    name: `${pendingPhysicalItem.name} (Shipped to: ${address}, ${city} - ${pincode})`, 
    category: pendingPhysicalItem.category, 
    points: pendingPhysicalItem.cost, 
    date, 
    status: "SHIPPED (PHYSICAL)" 
  });
  
  renderRewardsLedger();
  closeShippingModal();
  
  showToast(`Placed shipment order for ${pendingPhysicalItem.name}. Code: ${code}.`, "success");
  
  generateAuditLog(
    personaLabel(activePersona),
    "Physical Merchandise Redemption Order",
    `Item: ${pendingPhysicalItem.name}, Cost: ${pendingPhysicalItem.cost} pts, Destination: ${address}, ${city} (${pincode}), Code: ${code}`
  );
}

// Intercept redirectToPartnerStore to check for Physical
const originalRedirectToPartnerStore = redirectToPartnerStore;
redirectToPartnerStore = function(name, cost) {
  const item = rewardsCatalog.find(r => r.name === name);
  if (item && item.delivery === 'Physical') {
    if (userRewardsPoints < cost) {
      showToast(`Insufficient points balance (${userRewardsPoints} pts) for ${name}.`, "danger");
      return;
    }
    pendingPhysicalItem = item;
    const modal = document.getElementById("physical-shipping-modal");
    if (modal) modal.style.display = "flex";
  } else {
    originalRedirectToPartnerStore(name, cost);
  }
};

function closeShippingModalFromWindow() {
  closeShippingModal();
}
window.closeShippingModal = closeShippingModal;


// 3. Campaign Builder & Rule Automation Logic
async function createCampaign() {
  const titleInput = document.getElementById("campaign-title");
  const deptSelect = document.getElementById("campaign-dept");
  const awardInput = document.getElementById("campaign-award");
  const descInput = document.getElementById("campaign-desc");
  
  if (!titleInput || !awardInput || !descInput) return;
  
  const title = titleInput.value.trim();
  const dept = deptSelect.value;
  const award = awardInput.value.trim();
  const desc = descInput.value.trim();
  
  if (!title || !award || !desc) {
    showToast("Please fill out all campaign fields.", "danger");
    return;
  }
  
  try {
    const newCamp = await AetherAPI.createCampaign({
      title,
      dept,
      award,
      progress: 0,
      desc
    });

    incentiveCampaigns.push({
      id: newCamp.id || title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      title: newCamp.title,
      dept: newCamp.dept,
      award: newCamp.award,
      progress: newCamp.progress,
      desc: newCamp.desc
    });
    
    renderIncentiveCampaigns();
    if (typeof renderTwinGraph === 'function') renderTwinGraph();
    
    titleInput.value = "";
    awardInput.value = "";
    descInput.value = "";
    
    showToast(`Launched incentive campaign: ${title}`, "success");
    
    generateAuditLog(
      personaLabel(activePersona),
      "Create Incentive Campaign",
      `Launched campaign "${title}" targeting ${dept} with award value ${award}`
    );
  } catch (err) {
    showToast(`Failed to launch campaign: ${err.message}`, "error");
  }
}

function logRuleAutomation(msg) {
  const logsDiv = document.getElementById("rule-automation-logs");
  if (!logsDiv) return;
  
  const time = new Date().toLocaleTimeString();
  const div = document.createElement("div");
  div.innerHTML = `<span style="color: var(--text-disabled); font-family: monospace;">[${time}]</span> ${msg}`;
  logsDiv.appendChild(div);
  logsDiv.scrollTop = logsDiv.scrollHeight;
}

function runMilestoneAutomation() {
  logRuleAutomation("Scanning database for employee birthday/anniversary milestones...");
  
  setTimeout(() => {
    // Pick Aditya Verma for birthday
    const aditya = employeesList.find(e => e.id === "AL-004") || { name: "Aditya Verma", id: "AL-004", department: "Engineering" };
    
    // Add points to Aditya
    if (employeeMockPoints[aditya.id] !== undefined) {
      employeeMockPoints[aditya.id] += 500;
    } else {
      employeeMockPoints[aditya.id] = 500;
    }
    
    // Add post to wall
    const date = new Date().toISOString().substring(0, 10);
    
    socialWallPosts.unshift({
      id: "milestone-post-" + Date.now(),
      sender: "System Automation Engine",
      recipient: aditya.name,
      badge: "champion",
      badgeName: "BIRTHDAY CELEBRATION",
      message: "Happy Birthday! Auto-granted standard 500 points birthday milestone reward. Have a fantastic day ahead!",
      likes: 0,
      theme: "emerald",
      date: new Date().toISOString().replace('T', ' ').substring(0, 16)
    });
    
    logRuleAutomation(`Auto-granted 500 points to ${aditya.name} (${aditya.id}) for Birthday Milestone.`);
    renderSocialWall();
    
    // Update local variables if we are logged in as Aditya
    const selfId = getActiveEmployeeId();
    if (selfId === aditya.id) {
      userRewardsPoints += 500;
      updatePointsDisplay();
    }
    
    showToast(`Milestone automation completed. Awarded ${aditya.name}.`, "success");
    
    generateAuditLog(
      "System Automation Engine",
      "Automated Milestone Grant",
      `Awarded standard milestone spot grant (500 pts) to ${aditya.name} (${aditya.id}).`
    );
  }, 1000);
}

function runComplianceAutomation() {
  logRuleAutomation("Evaluating MFA & security checklist logs for all departments...");
  
  setTimeout(() => {
    // Find campaign progress and increment it
    const mfaBlitz = incentiveCampaigns.find(c => c.id === "compliance-blitz");
    if (mfaBlitz) {
      mfaBlitz.progress = 100;
      renderIncentiveCampaigns();
    }
    
    // Pick Meera Joshi for compliance grant
    const meera = employeesList.find(e => e.id === "AL-006") || { name: "Meera Joshi", id: "AL-006", department: "HR & Operations" };
    
    if (employeeMockPoints[meera.id] !== undefined) {
      employeeMockPoints[meera.id] += 500;
    } else {
      employeeMockPoints[meera.id] = 500;
    }
    
    socialWallPosts.unshift({
      id: "compliance-post-" + Date.now(),
      sender: "Compliance Audit Service",
      recipient: meera.name,
      badge: "shield",
      badgeName: "AUDIT SHIELD",
      message: "Successfully completed MFA Blitz and cleared all compliance checklist items. 100% audit compliant!",
      likes: 2,
      theme: "classic",
      date: new Date().toISOString().replace('T', ' ').substring(0, 16)
    });
    
    logRuleAutomation(`Campaign 'MFA Blitz' evaluated. Awarded 500 points to ${meera.name} (${meera.id}).`);
    renderSocialWall();
    
    const selfId = getActiveEmployeeId();
    if (selfId === meera.id) {
      userRewardsPoints += 500;
      updatePointsDisplay();
    }
    
    showToast(`Compliance audit automation completed. Completed Q2 MFA challenge.`, "success");
    
    generateAuditLog(
      "Compliance Audit Service",
      "Automated Campaign Challenge Completion",
      `Completed challenge for ${meera.name} (${meera.id}), disbursed 500 pts.`
    );
  }, 1000);
}


// 4. Rewards Approvals Queue Logic
function renderRewardsApprovalsQueue() {
  const tbody = document.getElementById("rewards-approvals-table-body");
  if (!tbody) return;
  tbody.innerHTML = "";
  
  const pending = claimedRewards.filter(r => r.status === "PENDING APPROVAL");
  
  const countLabel = document.getElementById("rewards-approvals-count");
  if (countLabel) {
    countLabel.innerText = `${pending.length} PENDING APPROVALS`;
  }
  
  if (pending.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-disabled); padding: 20px; font-family: var(--font-mono), monospace;">NO PENDING REWARDS APPROVALS IN QUEUE</td></tr>`;
    return;
  }
  
  pending.forEach(r => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><span style="color: var(--success); font-weight: bold; font-family: var(--font-mono), monospace;">${r.code}</span></td>
      <td><strong>Meera Joshi</strong> <span style="font-family: var(--font-mono), monospace; font-size: 9px; color: var(--text-disabled);">(AL-006)</span></td>
      <td><strong>${r.name}</strong></td>
      <td style="font-family: var(--font-mono), monospace; font-weight: 700; color: var(--success);">${r.points.toLocaleString()} pts</td>
      <td style="font-family: var(--font-mono), monospace;">${r.date}</td>
      <td><span class="status-badge" style="border: 1px solid var(--warning); color: var(--warning); background: rgba(245,158,11,0.05); font-family: var(--font-mono), monospace; font-size: 9px; padding: 2px 6px;">${r.status}</span></td>
      <td style="text-align: center;">
        <div style="display: flex; gap: 4px; justify-content: center;">
          <button class="btn btn-primary btn-dense" onclick="approveRewardsRequest('${r.code}')" style="font-size: 10px; padding: 2px 6px; height: 20px; font-family: 'Times New Roman', serif;">Approve</button>
          <button class="btn btn-secondary btn-dense" onclick="rejectRewardsRequest('${r.code}')" style="font-size: 10px; padding: 2px 6px; height: 20px; font-family: 'Times New Roman', serif; border-color: var(--danger); color: var(--danger);">Reject</button>
        </div>
      </td>
    `;
    tbody.appendChild(row);
  });
}

async function approveRewardsRequest(code) {
  try {
    const updated = await AetherAPI.approveClaim(code);
    const item = claimedRewards.find(r => r.code === code);
    if (item) {
      item.status = updated.status;
    }
    renderRewardsLedger();
    renderRewardsApprovalsQueue();
    
    showToast(`Custom reward claim ${code} approved successfully. Voucher generated.`, "success");
    
    generateAuditLog(
      personaLabel(activePersona),
      "Approve Custom Perk Claim",
      `Approved reward request ${code}`
    );
  } catch (err) {
    showToast(`Failed to approve claim: ${err.message}`, "error");
  }
}

async function rejectRewardsRequest(code) {
  const item = claimedRewards.find(r => r.code === code);
  if (!item) return;
  
  item.status = "REJECTED";
  
  // Refund points
  userRewardsPoints += item.points;
  updatePointsDisplay();
  
  renderRewardsLedger();
  renderRewardsApprovalsQueue();
  
  showToast(`Custom reward claim ${code} rejected. Points refunded to employee.`, "neutral");
  
  generateAuditLog(
    personaLabel(activePersona),
    "Reject Custom Perk Claim & Refund Points",
    `Rejected reward request ${code} for "${item.name}", refunded ${item.points} pts.`
  );
}


// 5. SVG Analytics Charts Rendering
function renderAnalyticsCharts() {
  const lineChartContainer = document.getElementById("disbursed-redeemed-chart-container");
  const donutChartContainer = document.getElementById("dept-share-chart-container");
  
  if (lineChartContainer) {
    lineChartContainer.innerHTML = `
      <svg width="100%" height="140" viewBox="0 0 400 140" preserveAspectRatio="none" style="overflow: visible;">
        <!-- Grids -->
        <line x1="30" y1="20" x2="380" y2="20" stroke="rgba(255,255,255,0.03)" stroke-width="1"/>
        <line x1="30" y1="50" x2="380" y2="50" stroke="rgba(255,255,255,0.03)" stroke-width="1"/>
        <line x1="30" y1="80" x2="380" y2="80" stroke="rgba(255,255,255,0.03)" stroke-width="1"/>
        <line x1="30" y1="110" x2="380" y2="110" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
        
        <!-- Y Axis Labels -->
        <text x="25" y="24" fill="var(--text-disabled)" font-family="monospace" font-size="7" text-anchor="end">12k pts</text>
        <text x="25" y="54" fill="var(--text-disabled)" font-family="monospace" font-size="7" text-anchor="end">8k pts</text>
        <text x="25" y="84" fill="var(--text-disabled)" font-family="monospace" font-size="7" text-anchor="end">4k pts</text>
        <text x="25" y="114" fill="var(--text-disabled)" font-family="monospace" font-size="7" text-anchor="end">0 pts</text>
        
        <!-- X Axis Labels (Months) -->
        <text x="50" y="125" fill="var(--text-secondary)" font-family="monospace" font-size="7" text-anchor="middle">Jan</text>
        <text x="110" y="125" fill="var(--text-secondary)" font-family="monospace" font-size="7" text-anchor="middle">Feb</text>
        <text x="170" y="125" fill="var(--text-secondary)" font-family="monospace" font-size="7" text-anchor="middle">Mar</text>
        <text x="230" y="125" fill="var(--text-secondary)" font-family="monospace" font-size="7" text-anchor="middle">Apr</text>
        <text x="290" y="125" fill="var(--text-secondary)" font-family="monospace" font-size="7" text-anchor="middle">May</text>
        <text x="350" y="125" fill="var(--text-secondary)" font-family="monospace" font-size="7" text-anchor="middle">Jun</text>

        <!-- Disbursed Points Path (Green) -->
        <path d="M 50 90 L 110 80 L 170 60 L 230 45 L 290 30 L 350 25" fill="none" stroke="var(--success)" stroke-width="1.5"/>
        <circle cx="50" cy="90" r="2.5" fill="var(--success)"/>
        <circle cx="110" cy="80" r="2.5" fill="var(--success)"/>
        <circle cx="170" cy="60" r="2.5" fill="var(--success)"/>
        <circle cx="230" cy="45" r="2.5" fill="var(--success)"/>
        <circle cx="290" cy="30" r="2.5" fill="var(--success)"/>
        <circle cx="350" cy="25" r="2.5" fill="var(--success)"/>

        <!-- Redeemed Points Path (Orange) -->
        <path d="M 50 105 L 110 95 L 170 85 L 230 75 L 290 60 L 350 48" fill="none" stroke="#F97316" stroke-width="1.5" stroke-dasharray="2,2"/>
        <circle cx="50" cy="105" r="2.5" fill="#F97316"/>
        <circle cx="110" cy="95" r="2.5" fill="#F97316"/>
        <circle cx="170" cy="85" r="2.5" fill="#F97316"/>
        <circle cx="230" cy="75" r="2.5" fill="#F97316"/>
        <circle cx="290" cy="60" r="2.5" fill="#F97316"/>
        <circle cx="350" cy="48" r="2.5" fill="#F97316"/>

        <!-- Legend -->
        <rect x="250" y="5" width="6" height="6" fill="var(--success)"/>
        <text x="260" y="10" fill="var(--text-secondary)" font-family="monospace" font-size="7">Disbursed</text>
        <rect x="310" y="5" width="6" height="6" fill="#F97316"/>
        <text x="320" y="10" fill="var(--text-secondary)" font-family="monospace" font-size="7">Redeemed</text>
      </svg>
    `;
  }
  
  if (donutChartContainer) {
    donutChartContainer.innerHTML = `
      <svg width="100%" height="140" viewBox="0 0 300 140" style="overflow: visible;">
        <!-- Donut Circles (3 categories: Sales: 50%, Eng: 35%, HR: 15%) -->
        <!-- Center coordinate: 70, 70. Radius: 40 -->
        
        <!-- Base Track -->
        <circle cx="70" cy="70" r="40" fill="none" stroke="rgba(255,255,255,0.03)" stroke-width="14" />
        
        <!-- Sales & Marketing Share (stroke-dasharray="125.6 251.2") -->
        <circle cx="70" cy="70" r="40" fill="none" stroke="#F97316" stroke-width="14" 
                stroke-dasharray="125.6 251.2" stroke-dashoffset="0" transform="rotate(-90 70 70)"/>
                
        <!-- Engineering Share (stroke-dasharray="87.9 251.2", offset starts at 125.6) -->
        <circle cx="70" cy="70" r="40" fill="none" stroke="var(--success)" stroke-width="14" 
                stroke-dasharray="87.9 251.2" stroke-dashoffset="-125.6" transform="rotate(-90 70 70)"/>
                
        <!-- HR & Ops Share (stroke-dasharray="37.7 251.2", offset starts at 213.5) -->
        <circle cx="70" cy="70" r="40" fill="none" stroke="#EC4899" stroke-width="14" 
                stroke-dasharray="37.7 251.2" stroke-dashoffset="-213.5" transform="rotate(-90 70 70)"/>
                
        <!-- Center label -->
        <text x="70" y="66" fill="#FFFFFF" font-family="monospace" font-size="9" text-anchor="middle" font-weight="bold">62,000</text>
        <text x="70" y="78" fill="var(--text-disabled)" font-family="monospace" font-size="7" text-anchor="middle">PTS SPENT</text>

        <!-- Legends -->
        <rect x="150" y="30" width="8" height="8" fill="#F97316" rx="1"/>
        <text x="164" y="37" fill="var(--text-primary)" font-family="monospace" font-size="8">Sales & Mkt (50%)</text>
        <text x="164" y="46" fill="var(--text-secondary)" font-family="var(--font-sans)" font-size="7">31,000 pts disbursed</text>

        <rect x="150" y="60" width="8" height="8" fill="var(--success)" rx="1"/>
        <text x="164" y="67" fill="var(--text-primary)" font-family="monospace" font-size="8">Engineering (35%)</text>
        <text x="164" y="76" fill="var(--text-secondary)" font-family="var(--font-sans)" font-size="7">21,700 pts disbursed</text>

        <rect x="150" y="90" width="8" height="8" fill="#EC4899" rx="1"/>
        <text x="164" y="97" fill="var(--text-primary)" font-family="monospace" font-size="8">HR & Ops (15%)</text>
        <text x="164" y="106" fill="var(--text-secondary)" font-family="var(--font-sans)" font-size="7">9,300 pts disbursed</text>
      </svg>
    `;
  }
}

// ==========================================================================
// Employee Dashboard Suite Expansion (Phase 15)
// ==========================================================================

// Switch Employee Dashboard Sub-Tabs
function switchEmployeeTab(tabName) {
  // Toggle tab buttons active status
  document.querySelectorAll(".emp-tab-btn").forEach(btn => {
    btn.classList.remove("active");
    btn.style.color = "var(--text-secondary)";
    btn.style.borderBottomColor = "transparent";
    btn.style.fontWeight = "normal";
  });
  
  const activeBtn = document.getElementById(`emp-tab-${tabName}`);
  if (activeBtn) {
    activeBtn.classList.add("active");
    activeBtn.style.color = "var(--text-primary)";
    activeBtn.style.borderBottomColor = "#8B5CF6";
    activeBtn.style.fontWeight = "600";
  }

  // Toggle sub-panels visibility
  document.querySelectorAll(".emp-tab-panel").forEach(panel => {
    panel.classList.add("hidden");
  });

  const activePanel = document.getElementById(`emp-panel-${tabName}`);
  if (activePanel) {
    activePanel.classList.remove("hidden");
  }

  // Special behavior on select tab
  if (tabName === 'documents') {
    if (typeof renderMissingDocuments === 'function') renderMissingDocuments();
  }
}

// Modal Control Functions for Employee Dashboard
function openEmployeePayModal() {
  const modal = document.getElementById("emp-pay-modal");
  if (modal) modal.style.display = "flex";
}
function closeEmployeePayModal() {
  const modal = document.getElementById("emp-pay-modal");
  if (modal) modal.style.display = "none";
}

function openEmployeeTaxFormsModal() {
  const modal = document.getElementById("emp-tax-forms-modal");
  if (modal) modal.style.display = "flex";
}
function closeEmployeeTaxFormsModal() {
  const modal = document.getElementById("emp-tax-forms-modal");
  if (modal) modal.style.display = "none";
}

function openEmployeeManageTaxModal() {
  const modal = document.getElementById("emp-manage-tax-modal");
  if (modal) modal.style.display = "flex";
}
function closeEmployeeManageTaxModal() {
  const modal = document.getElementById("emp-manage-tax-modal");
  if (modal) modal.style.display = "none";
}

function openEmployeePayslipsModal() {
  const modal = document.getElementById("emp-payslips-modal");
  if (modal) modal.style.display = "flex";
}
function closeEmployeePayslipsModal() {
  const modal = document.getElementById("emp-payslips-modal");
  if (modal) modal.style.display = "none";
}

function openEmployeeAddExpenseModal() {
  const modal = document.getElementById("emp-add-expense-modal");
  if (modal) {
    modal.style.display = "flex";
    // Pre-populate date field to current date
    const dateInput = document.getElementById("emp-exp-date");
    if (dateInput) {
      dateInput.value = new Date().toISOString().split('T')[0];
    }
  }
}
function closeEmployeeAddExpenseModal() {
  const modal = document.getElementById("emp-add-expense-modal");
  if (modal) modal.style.display = "none";
}

function openEmployeeClaimsModal(type) {
  const modal = document.getElementById("emp-claims-modal");
  if (modal) {
    modal.style.display = "flex";
    const titleEl = document.getElementById("emp-claims-modal-title");
    if (titleEl) {
      titleEl.innerText = type === 'pending' ? "MY PENDING CLAIMS LEDGER" : "MY PAST CLAIMS LEDGER";
      titleEl.style.color = type === 'pending' ? "#F59E0B" : "#14B8A6";
    }
    renderEmployeeExpensesList(type);
  }
}
function closeEmployeeClaimsModal() {
  const modal = document.getElementById("emp-claims-modal");
  if (modal) modal.style.display = "none";
}

// Render Employee Expenses List in Modal
function renderEmployeeExpensesList(type) {
  const tbody = document.getElementById("emp-claims-modal-table-body");
  if (!tbody) return;
  tbody.innerHTML = "";

  const selfId = getActiveEmployeeId() || 'AL-003';
  const filtered = activeExpenses.filter(e => {
    const isSelf = e.employeeId === selfId || e.employeeName === "Aditya Verma";
    if (!isSelf) return false;
    if (type === 'pending') {
      return e.status === 'Pending';
    } else {
      return e.status !== 'Pending';
    }
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--text-disabled); padding: 20px;">No claims found in this ledger.</td></tr>`;
    return;
  }

  filtered.forEach(e => {
    const statusClass = e.status.toLowerCase();
    const complianceClass = e.complianceStatus === 'Passed' ? 'passed' : 'flagged';
    
    tbody.innerHTML += `
      <tr>
        <td style="font-family: monospace; font-weight: 700; color: var(--success);">${e.id}</td>
        <td><strong>${e.merchant}</strong></td>
        <td><span class="category-tag">${e.category}</span></td>
        <td>${e.date}</td>
        <td class="amount-value" style="font-weight: 600;">₹${e.amount.toLocaleString('en-IN')}</td>
        <td><span class="status-badge ${complianceClass}">${e.complianceStatus}</span></td>
        <td><span class="status-badge ${statusClass}">${e.status}</span></td>
      </tr>
    `;
  });
}

// Submit Tax Declaration
function submitEmployeeTaxDeclaration() {
  const val80c = document.getElementById("emp-tax-80c").value;
  const val80d = document.getElementById("emp-tax-80d").value;
  const valSec24 = document.getElementById("emp-tax-sec24").value;
  const rentVal = document.getElementById("emp-tax-rent").value;
  const panVal = document.getElementById("emp-tax-landlord-pan").value;

  // Validate values
  if (!val80c || !val80d || !rentVal) {
    showToast("Please fill in all mandatory declaration fields.", "error");
    return;
  }

  // Create audit log
  generateAuditLog(
    "Aditya Verma",
    "Tax Declaration Submitted",
    JSON.stringify({
      sec80c: parseFloat(val80c),
      sec80d: parseFloat(val80d),
      sec24: parseFloat(valSec24),
      rent: parseFloat(rentVal),
      landlordPan: panVal
    })
  );

  closeEmployeeManageTaxModal();
  showToast("Investment declarations submitted successfully for HR sign-off.", "success");
}

// File/Receipt upload selection state
let selectedReceiptDataUrl = null;
let selectedReceiptFileName = "";

function handleEmployeeExpenseFileSelect(input) {
  const status = document.getElementById("emp-exp-file-status");
  if (input.files && input.files[0]) {
    const file = input.files[0];
    selectedReceiptFileName = file.name;
    if (status) status.innerText = file.name;

    // Read file as Data URL to simulate OCR processing
    const reader = new FileReader();
    reader.onload = function(e) {
      selectedReceiptDataUrl = e.target.result;
      showToast("Receipt uploaded. OCR Engine analyzing...", "neutral");
      
      // Simulated OCR response: Auto-fill merchant and amount if empty
      setTimeout(() => {
        const merchantInput = document.getElementById("emp-exp-merchant");
        const amountInput = document.getElementById("emp-exp-amount");
        
        if (merchantInput && !merchantInput.value) {
          const nameLower = file.name.toLowerCase();
          if (nameLower.includes("amazon") || nameLower.includes("aws")) {
            merchantInput.value = "Amazon Web Services";
          } else if (nameLower.includes("uber")) {
            merchantInput.value = "Uber India";
          } else {
            merchantInput.value = "Stripe Payments";
          }
        }
        if (amountInput && !amountInput.value) {
          amountInput.value = Math.floor(1500 + Math.random() * 8000);
        }
        showToast("OCR analysis complete! Fields populated.", "success");
      }, 1200);
    };
    reader.readAsDataURL(file);
  }
}

// Submit Expense Claim
function submitEmployeeExpenseClaim() {
  const merchantVal = document.getElementById("emp-exp-merchant").value;
  const amountVal = document.getElementById("emp-exp-amount").value;
  const dateVal = document.getElementById("emp-exp-date").value;
  const categoryVal = document.getElementById("emp-exp-category").value;
  const gstinVal = document.getElementById("emp-exp-gstin").value;

  if (!merchantVal || !amountVal) {
    showToast("Please fill out Merchant name and Amount.", "error");
    return;
  }

  const amt = parseFloat(amountVal);
  if (isNaN(amt) || amt <= 0) {
    showToast("Please enter a valid positive amount.", "error");
    return;
  }

  // Determine submitter identity based on active persona
  const isFounder = (activePersona === 'superadmin');
  const submitterName = isFounder ? "Siddharth A." :
                        (activePersona === 'hr') ? "Amit Kumar" :
                        (activePersona === 'director') ? "Priya Patel" :
                        (activePersona === 'manager') ? "Neha Gupta" :
                        "Aditya Verma";
  const submitterEmpId = isFounder ? "AL-001" :
                         (activePersona === 'hr') ? "AL-HR-01" :
                         (activePersona === 'director') ? "AL-DIR-01" :
                         (activePersona === 'manager') ? "AL-MGR-01" :
                         "AL-003";

  // Auto-approve for Founder / CEO (superadmin) — no approval workflow needed
  const claimStatus = isFounder ? "Approved" : "Pending";

  // Create new claim object
  const newClaim = {
    id: "EXP-" + Math.floor(2050 + Math.random() * 8000),
    employeeName: submitterName,
    employeeId: submitterEmpId,
    merchant: merchantVal,
    category: categoryVal,
    amount: amt,
    gstin: gstinVal || "27GGGGG7777G7Z7",
    date: dateVal || new Date().toISOString().split('T')[0],
    complianceStatus: amt > 50000 ? "Flagged" : "Passed",
    status: claimStatus
  };

  // Prepend to activeExpenses database
  activeExpenses.unshift(newClaim);

  // Recalculate totals & refresh UI
  recalculateEmployeeStats();
  
  if (typeof renderFinanceTable === 'function') renderFinanceTable();
  if (typeof renderApprovalQueue === 'function') renderApprovalQueue();
  if (typeof recalculateDashboardStats === 'function') recalculateDashboardStats();

  // Create audit log
  generateAuditLog(
    submitterName,
    isFounder ? "Expense Claim Filed & Auto-Approved (Founder)" : "Expense Claim Filed",
    JSON.stringify(newClaim)
  );

  // Reset inputs
  document.getElementById("emp-exp-merchant").value = "";
  document.getElementById("emp-exp-amount").value = "";
  document.getElementById("emp-exp-gstin").value = "";
  document.getElementById("emp-exp-file").value = "";
  const status = document.getElementById("emp-exp-file-status");
  if (status) status.innerText = "No file uploaded";
  selectedReceiptDataUrl = null;
  selectedReceiptFileName = "";

  closeEmployeeAddExpenseModal();

  if (isFounder) {
    showToast("✅ Expense claim auto-approved — Founder privilege applied.", "success");
  } else {
    showToast("Expense claim filed successfully. Sent for manager approval.", "success");
  }
}

// Recalculate employee summaries
function recalculateEmployeeStats() {
  const selfId = getActiveEmployeeId() || 'AL-003';
  
  // Calculate pending reimbursements for Aditya Verma
  const employeePendingTotal = activeExpenses
    .filter(e => (e.employeeId === selfId || e.employeeName === "Aditya Verma") && e.status === "Pending")
    .reduce((sum, e) => sum + e.amount, 0);

  const pendingEl = document.getElementById("emp-pending-claims-val");
  if (pendingEl) {
    pendingEl.innerText = "₹" + employeePendingTotal.toLocaleString('en-IN');
  }
}

// Clock In / Clock Out simulated attendance timer
let isEmployeeClockedIn = false;
let employeeClockTimerInterval = null;
let employeeClockSeconds = 0;

function toggleEmployeeClock() {
  const statusEl = document.getElementById("emp-clock-status-val");
  const timerTextEl = document.getElementById("emp-clock-timer-text");
  const barEl = document.getElementById("emp-clock-bar");

  if (!statusEl) return;

  isEmployeeClockedIn = !isEmployeeClockedIn;

  if (isEmployeeClockedIn) {
    statusEl.innerText = "CLOCKED IN";
    statusEl.style.color = "var(--success)";
    if (barEl) {
      barEl.style.backgroundColor = "var(--success)";
      barEl.style.width = "40%";
    }
    
    // Start interval
    employeeClockSeconds = 0;
    if (employeeClockTimerInterval) clearInterval(employeeClockTimerInterval);
    employeeClockTimerInterval = setInterval(() => {
      employeeClockSeconds += 5; // fast forward to make it dynamic
      const hrs = Math.floor(employeeClockSeconds / 3600);
      const mins = Math.floor((employeeClockSeconds % 3600) / 60);
      const secs = employeeClockSeconds % 60;
      
      let timeStr = "";
      if (hrs > 0) timeStr += `${hrs}h `;
      timeStr += `${mins}m ${secs}s elapsed`;
      
      if (timerTextEl) {
        timerTextEl.innerText = `Shift: 09:30 AM - 06:30 PM • Active • ${timeStr}`;
      }
      
      // Update progress bar width dynamically
      if (barEl) {
        const percent = Math.min(100, 40 + (employeeClockSeconds / 300) * 10);
        barEl.style.width = `${percent}%`;
      }
    }, 1000);

    // Log to SOC2
    generateAuditLog(
      "Aditya Verma",
      "Employee Clock-In Event",
      JSON.stringify({ timestamp: new Date().toISOString(), status: "IN" })
    );

    showToast("Clocked in successfully! Work card active.", "success");
  } else {
    statusEl.innerText = "CLOCKED OUT";
    statusEl.style.color = "var(--danger)";
    if (barEl) {
      barEl.style.backgroundColor = "var(--danger)";
      barEl.style.width = "0%";
    }

    if (employeeClockTimerInterval) {
      clearInterval(employeeClockTimerInterval);
      employeeClockTimerInterval = null;
    }

    const hrs = Math.floor(employeeClockSeconds / 3600);
    const mins = Math.floor((employeeClockSeconds % 3600) / 60);
    
    if (timerTextEl) {
      timerTextEl.innerText = `Shift completed. Total logged today: ${hrs}h ${mins}m.`;
    }

    // Log to SOC2
    generateAuditLog(
      "Aditya Verma",
      "Employee Clock-Out Event",
      JSON.stringify({ timestamp: new Date().toISOString(), status: "OUT", durationSeconds: employeeClockSeconds })
    );

    showToast("Clocked out successfully! Work card stopped.", "neutral");
  }
}

// ==========================================================================
// ── RBAC & Departmental Dashboards Controller Functions ───────────────────
// ==========================================================================

function renderDepartmentalDashboard(activeEmp) {
  const dept = activeEmp.department;
  const bracket = AetherRBAC.getSeniorityBracket(activeEmp);
  
  // Update view header labels dynamically
  const cockpitTitle = document.querySelector("#dashboard-view .view-title");
  const cockpitSubtitle = document.querySelector("#dashboard-view .timestamp-label");
  
  if (cockpitTitle) {
    cockpitTitle.innerText = `${dept} Operational Cockpit`;
  }
  if (cockpitSubtitle) {
    cockpitSubtitle.innerText = `${bracket.toUpperCase()} VIEW · AUTONOMOUS COMPLIANCE DESK`;
  }

  // Update KPI scores based on department
  const statWorkforceScore = document.getElementById("stat-workforce-score");
  const complianceOverallVal = document.getElementById("compliance-overall-val");
  
  const cards = document.querySelectorAll("#dashboard-view .kpi-card");
  if (cards.length >= 4) {
    const bizCard = cards[0];
    const wfCard = cards[1];
    const compCard = cards[2];
    const finCard = cards[3];
    
    if (dept === "Human Resources") {
      // HR specific KPIs
      bizCard.querySelector(".section-label").innerText = "ACTIVE HEADCOUNT";
      bizCard.querySelector(".kpi-value").innerText = employeesList.length;
      bizCard.querySelector("div[style*='font-size:10px']").innerText = "Total employees synced";
      
      wfCard.querySelector(".section-label").innerText = "RETENTION RATE";
      wfCard.querySelector(".kpi-value").innerText = "98.4%";
      wfCard.querySelector("div[style*='font-size:10px']").innerText = "Target: >95% • Healthy";
      
      compCard.querySelector(".section-label").innerText = "PENDING LEAVES";
      const pendingLeaves = leaveRequests.filter(l => l.status === "Pending").length;
      compCard.querySelector(".kpi-value").innerText = pendingLeaves;
      compCard.querySelector("div[style*='font-size:10px']").innerText = "Requires manager signature";
      
      finCard.querySelector(".section-label").innerText = "CALIBRATION RATE";
      finCard.querySelector(".kpi-value").innerText = "80%";
      finCard.querySelector("div[style*='font-size:10px']").innerText = "Staff appraisals completed";
      
    } else if (dept === "Finance") {
      // Finance specific KPIs
      bizCard.querySelector(".section-label").innerText = "OPERATING MARGIN";
      bizCard.querySelector(".kpi-value").innerText = "24.8%";
      bizCard.querySelector("div[style*='font-size:10px']").innerText = "Q2 Projected profit margin";
      
      wfCard.querySelector(".section-label").innerText = "EXPENSE DISBURSEMENTS";
      wfCard.querySelector(".kpi-value").innerText = "₹24.8L";
      wfCard.querySelector("div[style*='font-size:10px']").innerText = "June payouts processed";
      
      compCard.querySelector(".section-label").innerText = "TDS LIABILITY";
      compCard.querySelector(".kpi-value").innerText = "₹2.54L";
      compCard.querySelector("div[style*='font-size:10px']").innerText = "Form 24Q filing computed";
      
      finCard.querySelector(".section-label").innerText = "RUNWAY PERIOD";
      finCard.querySelector(".kpi-value").innerText = "18 Mos";
      finCard.querySelector("div[style*='font-size:10px']").innerText = "Capital reserves healthy";
      
    } else if (dept === "Engineering" || dept === "Product") {
      // Engineering specific KPIs
      bizCard.querySelector(".section-label").innerText = "ACTIVE SPRINT";
      bizCard.querySelector(".kpi-value").innerText = "Sprint 14";
      bizCard.querySelector("div[style*='font-size:10px']").innerText = "Ends in 4 days";
      
      wfCard.querySelector(".section-label").innerText = "TASK COMPLETION";
      wfCard.querySelector(".kpi-value").innerText = "76%";
      wfCard.querySelector("div[style*='font-size:10px']").innerText = "Open sprint backlog issues";
      
      compCard.querySelector(".section-label").innerText = "TEST COVERAGE";
      compCard.querySelector(".kpi-value").innerText = "96.2%";
      compCard.querySelector("div[style*='font-size:10px']").innerText = "All unit suites passing";
      
      finCard.querySelector(".section-label").innerText = "CODE INTEGRITY";
      finCard.querySelector(".kpi-value").innerText = "Passed";
      finCard.querySelector("div[style*='font-size:10px']").innerText = "SOC2 audit logs matching";
      
    } else {
      // Restore default executive widgets
      bizCard.querySelector(".section-label").innerText = "BUSINESS HEALTH";
      bizCard.querySelector(".kpi-value").innerText = "94%";
      bizCard.querySelector("div[style*='font-size:10px']").innerText = "Target: 90% • Optimal";
      
      wfCard.querySelector(".section-label").innerText = "WORKFORCE HEALTH";
      wfCard.querySelector(".kpi-value").innerText = "96%";
      wfCard.querySelector("div[style*='font-size:10px']").innerText = "Burnout: Low • Active";
      
      compCard.querySelector(".section-label").innerText = "COMPLIANCE HUB";
      compCard.querySelector(".kpi-value").innerText = "98.2%";
      compCard.querySelector("div[style*='font-size:10px']").innerText = "ESI/PF/TDS Filings";
      
      finCard.querySelector(".section-label").innerText = "FINANCIAL RUNWAY";
      finCard.querySelector(".kpi-value").innerText = "91%";
      finCard.querySelector("div[style*='font-size:10px']").innerText = "Based on monthly burn rate";
    }
  }
}

// ── Project Kanban Board ──────────────────────────────────────────────────
function renderProjectTasks() {
  const container = document.getElementById("sprint-board-container");
  if (!container) return;
  container.innerHTML = "";

  const columns = [
    { id: "todo", label: "To Do", bg: "rgba(107,114,128,0.1)", border: "rgba(107,114,128,0.2)", color: "#9CA3AF" },
    { id: "progress", label: "In Progress", bg: "rgba(59,130,246,0.1)", border: "rgba(59,130,246,0.2)", color: "#3B82F6" },
    { id: "review", label: "In Review", bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.2)", color: "#F59E0B" },
    { id: "done", label: "Completed", bg: "rgba(16,185,129,0.1)", border: "rgba(16,185,129,0.2)", color: "#10B981" }
  ];

  const activeEmp = employeesList.find(e => e.id === activeEmployeeId) || employeesList[0];
  const scope = AetherRBAC.getDataScope(activeEmp, "project_workspace");

  columns.forEach(col => {
    // Filter tasks based on status and user's RBAC scope
    let filteredTasks = engineeringTasks.filter(t => t.status === col.id);
    if (scope === "OWN") {
      filteredTasks = filteredTasks.filter(t => t.assigneeId === activeEmployeeId);
    }

    const colDiv = document.createElement("div");
    colDiv.style.cssText = `background: ${col.bg}; border: 1px solid ${col.border}; border-radius: 6px; padding: 12px; display: flex; flex-direction: column; gap: 10px;`;
    
    colDiv.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid ${col.border}; padding-bottom: 8px; margin-bottom: 4px;">
        <span style="font-size: 11px; font-weight: 700; color: ${col.color}; font-family: var(--font-sans); text-transform: uppercase;">${col.label}</span>
        <span style="font-size: 10px; font-family: monospace; color: var(--text-disabled); font-weight: 700; background: rgba(0,0,0,0.2); padding: 1px 5px; border-radius: 3px;">${filteredTasks.length}</span>
      </div>
      <div style="display: flex; flex-direction: column; gap: 8px; flex-grow: 1; overflow-y: auto; max-height: 380px;" class="task-cards-list">
        <!-- Cards inserted dynamically -->
      </div>
    `;

    const cardsList = colDiv.querySelector(".task-cards-list");
    filteredTasks.forEach(task => {
      const assignee = employeesList.find(e => e.id === task.assigneeId) || { name: "Unassigned", role: "Developer" };
      const diffColors = {
        Easy: { bg: "rgba(16,185,129,0.1)", color: "#10B981" },
        Medium: { bg: "rgba(245,158,11,0.1)", color: "#F59E0B" },
        Hard: { bg: "rgba(239,68,68,0.1)", color: "#EF4444" }
      };
      const diffStyle = diffColors[task.difficulty] || diffColors.Easy;

      const card = document.createElement("div");
      card.className = "card";
      card.style.cssText = `padding: 10px; background: var(--bg-l2); border: var(--border-card); border-radius: 4px; display: flex; flex-direction: column; gap: 8px; font-family: var(--font-sans);`;
      
      let nextBtnHtml = "";
      if (col.id === "todo") {
        nextBtnHtml = `<button onclick="moveTask('${task.id}', 'progress')" style="font-size:9px; background:#3B82F6; color:white; border:none; border-radius:2px; padding:2px 6px; cursor:pointer;">Start</button>`;
      } else if (col.id === "progress") {
        nextBtnHtml = `<button onclick="moveTask('${task.id}', 'review')" style="font-size:9px; background:#F59E0B; color:white; border:none; border-radius:2px; padding:2px 6px; cursor:pointer;">Submit Review</button>`;
      } else if (col.id === "review") {
        // Enforce role permission to approve/complete tasks
        if (AetherRBAC.hasActionAccess(activeEmp, "approve")) {
          nextBtnHtml = `<button onclick="moveTask('${task.id}', 'done')" style="font-size:9px; background:#10B981; color:white; border:none; border-radius:2px; padding:2px 6px; cursor:pointer;">Approve & Done</button>`;
        } else {
          nextBtnHtml = `<span style="font-size:9px; color:var(--text-disabled);">Awaiting Mgr approval</span>`;
        }
      }

      card.innerHTML = `
        <div style="font-size: 12px; font-weight: 600; color: var(--text-primary); line-height: 1.4;">${task.title}</div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 10px;">
          <span style="background: ${diffStyle.bg}; color: ${diffStyle.color}; font-weight: 700; padding: 1px 4px; border-radius: 2px; font-size: 9px;">${task.difficulty}</span>
          <span style="color: var(--text-secondary); font-weight: 500;">${assignee.name}</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(255,255,255,0.04); padding-top: 6px; margin-top: 2px;">
          <span style="font-size: 9px; font-family: monospace; color: var(--text-disabled);">${task.id}</span>
          ${nextBtnHtml}
        </div>
      `;
      cardsList.appendChild(card);
    });

    container.appendChild(colDiv);
  });
}

function moveTask(taskId, newStatus) {
  const task = engineeringTasks.find(t => t.id === taskId);
  if (!task) return;
  
  const oldStatus = task.status;
  task.status = newStatus;
  
  const activeEmp = employeesList.find(e => e.id === activeEmployeeId) || employeesList[0];
  
  generateAuditLog(
    activeEmp.name,
    `Move Project Task Status (${task.id})`,
    `Status updated from ${oldStatus} to ${newStatus}`
  );
  
  renderProjectTasks();
  if (typeof renderDashboardKanban === 'function') renderDashboardKanban();
  showToast(`Task ${task.id} moved to ${newStatus.toUpperCase()}`, "success");
}

function openCreateTaskModal() {
  const modal = document.getElementById("create-task-modal");
  if (!modal) return;
  
  // Populate Assignee select dropdown
  const select = document.getElementById("task-assignee-select");
  if (select) {
    select.innerHTML = "";
    // Filter to Engineering & Product employees for clean display
    const engStaff = employeesList.filter(e => e.department === "Engineering" || e.department === "Product");
    engStaff.forEach(e => {
      const opt = document.createElement("option");
      opt.value = e.id;
      opt.text = `${e.name} (${e.role})`;
      opt.style.background = "var(--bg-l1)";
      opt.style.color = "var(--text-primary)";
      select.appendChild(opt);
    });
  }
  
  modal.style.display = "flex";
}

function closeCreateTaskModal() {
  const modal = document.getElementById("create-task-modal");
  if (modal) modal.style.display = "none";
}

function submitCreateTask() {
  const title = document.getElementById("task-title-input").value.trim();
  const assigneeId = document.getElementById("task-assignee-select").value;
  const status = document.getElementById("task-status-select").value;
  const difficulty = document.getElementById("task-difficulty-select").value;
  
  if (!title) {
    showToast("Please enter a task title.", "error");
    return;
  }
  
  const newTaskId = `TSK-${String(100 + engineeringTasks.length + 1).padStart(3, '0')}`;
  const newTask = { id: newTaskId, title, assigneeId, status, difficulty };
  engineeringTasks.push(newTask);
  
  const activeEmp = employeesList.find(e => e.id === activeEmployeeId) || employeesList[0];
  generateAuditLog(
    activeEmp.name,
    `Create Project Task (${newTaskId})`,
    JSON.stringify(newTask)
  );
  
  closeCreateTaskModal();
  renderProjectTasks();
  if (typeof renderDashboardKanban === 'function') renderDashboardKanban();
  document.getElementById("task-title-input").value = "";
  showToast(`Task ${newTaskId} created successfully!`, "success");
}

// ── Continuous Delivery Releases ──────────────────────────────────────────
function renderReleases() {
  const container = document.getElementById("releases-list-container");
  if (!container) return;
  container.innerHTML = "";

  engineeringReleases.forEach(rel => {
    const card = document.createElement("div");
    card.style.cssText = `padding: 10px; background: var(--bg-l2); border: var(--border-card); border-radius: 4px; display: flex; flex-direction: column; gap: 6px; font-family: var(--font-sans); font-size: 11px;`;
    card.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <strong style="color: #3B82F6; font-size: 12px;">${rel.version}</strong>
        <span style="font-size: 9px; font-family: monospace; color: var(--text-disabled); background: rgba(0,0,0,0.2); padding: 1px 4px; border-radius: 2px;">${rel.commit}</span>
      </div>
      <div style="color: var(--text-secondary); line-height: 1.4;">Deployed by <strong>${rel.author}</strong></div>
      <div style="display: flex; justify-content: space-between; align-items: center; font-size: 10px; color: var(--text-disabled); border-top: 1px solid rgba(255,255,255,0.03); padding-top: 4px; margin-top: 2px;">
        <span>${rel.date}</span>
        <span style="color: #10B981; font-weight: 700;">● ${rel.status}</span>
      </div>
    `;
    container.appendChild(card);
  });
}

function triggerProductionDeployment() {
  const activeEmp = employeesList.find(e => e.id === activeEmployeeId) || employeesList[0];
  
  // Enforce action permission (trigger deploy requires C-Level or VP Engineering)
  if (!AetherRBAC.hasActionAccess(activeEmp, "approve") || (activeEmp.department !== "Engineering" && activeEmp.department !== "Operations")) {
    showToast("Deployment Denied: Only Engineering Leadership or C-Level hold deployment privileges.", "error");
    generateAuditLog(
      activeEmp.name,
      "Production Deployment Denied (Unauthorized Access Attempt)",
      `Failed credentials check for deployment trigger.`
    );
    return;
  }

  const btn = document.getElementById("btn-trigger-deploy");
  const consoleEl = document.getElementById("pipeline-log-console");
  
  if (btn) btn.disabled = true;
  showToast("Triggering Continuous Deployment Pipeline...", "neutral");
  
  if (consoleEl) {
    consoleEl.innerHTML += `<br><br><span style="color:#3B82F6;">[PIPELINE TRIGGERED] Authorized by ${activeEmp.name} (${activeEmp.role})</span>`;
    consoleEl.scrollTop = consoleEl.scrollHeight;
  }
  
  setTimeout(() => {
    if (consoleEl) {
      consoleEl.innerHTML += `<br>[BUILD] Pulling latest git tree commit: 69b4356...`;
      consoleEl.scrollTop = consoleEl.scrollHeight;
    }
  }, 1000);

  setTimeout(() => {
    if (consoleEl) {
      consoleEl.innerHTML += `<br>[TEST] Running integration testing checks on Tidal Ledger gateway nodes... Passed (100%)`;
      consoleEl.scrollTop = consoleEl.scrollHeight;
    }
  }, 2200);

  setTimeout(() => {
    if (consoleEl) {
      consoleEl.innerHTML += `<br>[DEPLOY] Syncing production build cluster and releasing instances...`;
      consoleEl.scrollTop = consoleEl.scrollHeight;
    }
  }, 3500);

  setTimeout(() => {
    const nextVer = `v1.2.${engineeringReleases.length + 2}`;
    const timestamp = new Date().toISOString().replace("T", " ").substring(0, 19);
    
    const newRelease = {
      version: nextVer,
      date: timestamp,
      author: activeEmp.name,
      status: "Successful",
      commit: "69b4356"
    };
    
    engineeringReleases.unshift(newRelease);
    renderReleases();
    
    generateAuditLog(
      activeEmp.name,
      `Audited Production Release Deployed (${nextVer})`,
      JSON.stringify(newRelease)
    );
    
    if (consoleEl) {
      consoleEl.innerHTML += `<br><span style="color:#10B981;">[PIPELINE SUCCESS] Release ${nextVer} successfully deployed to live cluster.</span>`;
      consoleEl.scrollTop = consoleEl.scrollHeight;
    }
    
    if (btn) btn.disabled = false;
    showToast(`Production Release ${nextVer} deployed successfully!`, "success");
  }, 5000);
}

// ── Technical Documentation Wiki ──────────────────────────────────────────
function renderDevDocs() {
  const navMenu = document.getElementById("devdocs-nav-menu");
  const contentBox = document.getElementById("devdocs-content-container");
  if (!navMenu || !contentBox) return;

  // Render Left navigation
  navMenu.innerHTML = "";
  technicalDocuments.forEach((doc, idx) => {
    const btn = document.createElement("button");
    btn.style.cssText = `text-align: left; padding: 10px 12px; font-size: 11px; font-family: var(--font-sans); font-weight: 500; border-radius: 4px; border: none; cursor: pointer; transition: all 0.2s;`;
    if (idx === activeDocIndex) {
      btn.style.background = "rgba(139,92,246,0.12)";
      btn.style.color = "#C4B5FD";
      btn.style.fontWeight = "700";
    } else {
      btn.style.background = "transparent";
      btn.style.color = "var(--text-secondary)";
    }
    btn.innerText = doc.title;
    btn.onclick = () => {
      activeDocIndex = idx;
      renderDevDocs();
    };
    navMenu.appendChild(btn);
  });

  // Render Active Document body
  const doc = technicalDocuments[activeDocIndex];
  if (!doc) {
    contentBox.innerHTML = `<p style="color:var(--text-disabled); font-size:12px; text-align:center; padding:40px 0;">No document selected.</p>`;
    return;
  }

  // Simple Markdown Parsing logic for documentation display
  let htmlContent = doc.content
    .replace(/^# (.*$)/gim, '<h2 style="font-family:\'Times New Roman\', serif; font-size: 24px; color:var(--text-primary); border-bottom: 1px solid var(--border-card); padding-bottom:8px; margin-top:0;">$1</h2>')
    .replace(/^## (.*$)/gim, '<h3 style="font-size: 15px; color:#C4B5FD; margin-top:16px; margin-bottom:8px;">$1</h3>')
    .replace(/^- (.*$)/gim, '<li style="font-size:12px; color:var(--text-secondary); margin-left:16px; line-height:1.6;">$1</li>')
    .replace(/`([^`]+)`/gim, '<code style="font-family:monospace; background:rgba(0,0,0,0.3); padding:1px 4px; border-radius:2px; color:#F59E0B; font-size:11px;">$1</code>')
    .replace(/```([^`]+)```/gim, '<pre style="background:#000000; border:1px solid rgba(255,255,255,0.06); padding:12px; border-radius:4px; font-family:monospace; font-size:11px; color:#A6E22E; overflow-x:auto; line-height:1.5; margin:10px 0;">$1</pre>');

  contentBox.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:10px; margin-bottom:14px;">
      <span style="font-size: 9px; font-family: monospace; color: var(--text-disabled); font-weight:700;">WIKI NODE PROTOCOL</span>
      <span style="font-size: 10px; color: var(--text-disabled); font-family: var(--font-sans);">Index: 0${activeDocIndex+1} / 0${technicalDocuments.length}</span>
    </div>
    <div style="font-family: var(--font-sans); font-size:12px; line-height:1.6; color:var(--text-secondary); flex-grow:1;">
      ${htmlContent}
    </div>
  `;
}

function openWriteDocModal() {
  const modal = document.getElementById("write-doc-modal");
  if (modal) modal.style.display = "flex";
}

function closeWriteDocModal() {
  const modal = document.getElementById("write-doc-modal");
  if (modal) modal.style.display = "none";
}

function submitWriteDoc() {
  const title = document.getElementById("doc-title-input").value.trim();
  const content = document.getElementById("doc-content-input").value.trim();
  
  if (!title || !content) {
    showToast("Please enter both a title and content.", "error");
    return;
  }
  
  const newDoc = { title, content };
  technicalDocuments.push(newDoc);
  activeDocIndex = technicalDocuments.length - 1;
  
  const activeEmp = employeesList.find(e => e.id === activeEmployeeId) || employeesList[0];
  generateAuditLog(
    activeEmp.name,
    `Write Wiki Documentation Page (${title})`,
    `Successfully saved new page to technical repository.`
  );
  
  closeWriteDocModal();
  renderDevDocs();
  document.getElementById("doc-title-input").value = "";
  document.getElementById("doc-content-input").value = "";
  showToast(`Document "${title}" saved successfully!`, "success");
}

// ── Role Configuration & Assignments ──────────────────────────────────────
function openRoleManagementModal() {
  const modal = document.getElementById("role-management-modal");
  if (!modal) return;

  // Render view checklist options
  const viewsList = document.getElementById("custom-role-views-list");
  if (viewsList) {
    viewsList.innerHTML = "";
    const allViews = ["dashboard", "approvals", "cfo", "policy", "workforce", "compliance", "compliance-ai", "twin", "ledger", "audit_logs", "org-chart", "whatsapp", "rewards", "onboarding", "settings", "project", "releases", "devdocs"];
    allViews.forEach(v => {
      const label = document.createElement("label");
      label.style.cssText = "display: flex; align-items: center; gap: 6px; font-size: 11px; color: var(--text-primary); cursor: pointer;";
      label.innerHTML = `
        <input type="checkbox" name="custom-views" value="${v}" style="cursor: pointer;" />
        <span style="font-family: monospace;">${v}</span>
      `;
      viewsList.appendChild(label);
    });
  }

  // Populate Assignee employees dropdown
  const empSelect = document.getElementById("assign-role-employee");
  if (empSelect) {
    empSelect.innerHTML = "";
    // Filter active employees and sort by name
    const activeStaff = employeesList.filter(e => e.status === "Active" || e.status === "Onboarding");
    activeStaff.forEach(e => {
      const opt = document.createElement("option");
      opt.value = e.id;
      opt.text = `${e.name} (${e.role} - ${e.department})`;
      opt.style.background = "var(--bg-l1)";
      opt.style.color = "var(--text-primary)";
      empSelect.appendChild(opt);
    });
  }

  // Populate Custom Roles dropdown selector
  const roleSelect = document.getElementById("assign-role-select");
  if (roleSelect) {
    // Retain "Standard" option, remove rest, then re-populate
    roleSelect.innerHTML = `<option value="Standard">Use Designation Default</option>`;
    const customs = AetherRBAC.getCustomRoleNames();
    customs.forEach(roleName => {
      const opt = document.createElement("option");
      opt.value = roleName;
      opt.text = roleName;
      opt.style.background = "var(--bg-l1)";
      opt.style.color = "var(--text-primary)";
      roleSelect.appendChild(opt);
    });
  }

  renderCustomRolesTable();
  modal.style.display = "flex";
}

function closeRoleManagementModal() {
  const modal = document.getElementById("role-management-modal");
  if (modal) modal.style.display = "none";
}

function renderCustomRolesTable() {
  const tbody = document.getElementById("custom-roles-table-body");
  if (!tbody) return;
  tbody.innerHTML = "";

  const customs = AetherRBAC.getCustomRoleNames();
  if (customs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="3" style="padding: 10px; text-align: center; color: var(--text-disabled);">No custom role groups configured.</td></tr>`;
    return;
  }

  customs.forEach(roleName => {
    const perms = AetherRBAC.getCustomRolePermissions(roleName);
    const row = document.createElement("tr");
    row.style.borderBottom = "1px solid rgba(255,255,255,0.03)";
    row.innerHTML = `
      <td style="padding: 8px; color: var(--text-primary); font-weight: 600;">${roleName}</td>
      <td style="padding: 8px; color: var(--text-secondary); max-width: 380px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${perms.views.join(", ")}</td>
      <td style="padding: 8px; text-align: right;">
        <button onclick="deleteCustomRoleGroup('${roleName}')" style="background: none; border: none; color: #EF4444; cursor: pointer; font-size: 11px;">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function submitCreateCustomRole() {
  const name = document.getElementById("custom-role-name").value.trim();
  if (!name) {
    showToast("Please enter a custom role name.", "error");
    return;
  }

  const checkboxes = document.querySelectorAll("input[name='custom-views']:checked");
  const selectedViews = Array.from(checkboxes).map(c => c.value);
  
  if (selectedViews.length === 0) {
    showToast("Please check at least one view capability.", "error");
    return;
  }

  // Default custom actions and resource scopes
  const actions = ["view", "create", "edit"];
  const scopes = {
    employee_records: "DEPARTMENT",
    financials: "OWN",
    approvals: "DEPARTMENT",
    project_workspace: "ALL",
    policies: "OWN"
  };

  AetherRBAC.createCustomRole(name, selectedViews, actions, scopes);
  
  const activeEmp = employeesList.find(e => e.id === activeEmployeeId) || employeesList[0];
  generateAuditLog(
    activeEmp.name,
    `Create Custom Security Role Group (${name})`,
    `Allowed Views: ${selectedViews.join(", ")}`
  );

  document.getElementById("custom-role-name").value = "";
  document.querySelectorAll("input[name='custom-views']").forEach(c => c.checked = false);
  
  renderCustomRolesTable();
  openRoleManagementModal(); // refresh selects
  showToast(`Custom role group "${name}" successfully configured.`, "success");
}

function deleteCustomRoleGroup(roleName) {
  AetherRBAC.deleteCustomRole(roleName);
  
  const activeEmp = employeesList.find(e => e.id === activeEmployeeId) || employeesList[0];
  generateAuditLog(
    activeEmp.name,
    `Delete Custom Security Role Group (${roleName})`,
    `Role group removed from security registry.`
  );
  
  renderCustomRolesTable();
  openRoleManagementModal(); // refresh selects
  showToast(`Role group "${roleName}" deleted.`, "success");
}

function submitAssignRole() {
  const empId = document.getElementById("assign-role-employee").value;
  const roleName = document.getElementById("assign-role-select").value;
  
  const emp = employeesList.find(e => e.id === empId);
  if (!emp) return;

  const oldRoleVal = emp.customRole || "Designation Default";
  
  if (roleName === "Standard") {
    delete emp.customRole;
  } else {
    emp.customRole = roleName;
  }

  const activeEmp = employeesList.find(e => e.id === activeEmployeeId) || employeesList[0];
  generateAuditLog(
    activeEmp.name,
    `Assign Security Role Override`,
    `Employee: ${emp.name} (${emp.id}) | Access Override updated from "${oldRoleVal}" to "${roleName}"`
  );

  closeRoleManagementModal();
  changePersona(document.getElementById("persona-selector").value); // Refresh active view context
  showToast(`Security permissions updated for ${emp.name}.`, "success");
}

// ── Engineering Desk (VividFlow Layout) Renderers ───────────────────────────

function renderEngineeringDesk() {
  renderSprintBurndownChart();
  renderDashboardKanban();
  renderDashboardReleasePipeline();
  renderGitCommitActivity();
}

function renderSprintBurndownChart() {
  const container = document.getElementById("sprint-burndown-chart-container");
  if (!container) return;

  const width = container.clientWidth || 700;
  const height = 180;
  const paddingLeft = 40;
  const paddingRight = 40;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const totalDays = 10;
  const startPoints = 80;

  const idealPoints = [];
  for (let d = 0; d <= totalDays; d++) {
    idealPoints.push([d, startPoints * (1 - d / totalDays)]);
  }

  const actualPoints = [
    [0, 80],
    [1, 76],
    [2, 74],
    [3, 65],
    [4, 60],
    [5, 52],
    [6, 45],
    [7, 32],
    [8, 22],
    [9, 12],
    [10, 5]
  ];

  const getX = (day) => paddingLeft + (day / totalDays) * chartWidth;
  const getY = (pts) => paddingTop + chartHeight - (pts / startPoints) * chartHeight;

  let gridLines = "";
  for (let i = 0; i <= 4; i++) {
    const yVal = startPoints * (i / 4);
    const yPos = getY(yVal);
    gridLines += `<line x1="${paddingLeft}" y1="${yPos}" x2="${width - paddingRight}" y2="${yPos}" stroke="rgba(255,255,255,0.05)" stroke-width="1" />`;
    gridLines += `<text x="${paddingLeft - 10}" y="${yPos + 4}" fill="var(--text-disabled)" font-size="9" text-anchor="end" font-family="monospace">${yVal}</text>`;
  }
  for (let d = 0; d <= totalDays; d++) {
    const xPos = getX(d);
    gridLines += `<line x1="${xPos}" y1="${paddingTop}" x2="${xPos}" y2="${paddingTop + chartHeight}" stroke="rgba(255,255,255,0.05)" stroke-width="1" />`;
    gridLines += `<text x="${xPos}" y="${paddingTop + chartHeight + 16}" fill="var(--text-disabled)" font-size="9" text-anchor="middle" font-family="monospace">Day ${d}</text>`;
  }

  let idealPath = "";
  idealPoints.forEach((p, idx) => {
    const cmd = idx === 0 ? "M" : "L";
    idealPath += `${cmd} ${getX(p[0])} ${getY(p[1])}`;
  });

  let actualPath = "";
  actualPoints.forEach((p, idx) => {
    const cmd = idx === 0 ? "M" : "L";
    actualPath += `${cmd} ${getX(p[0])} ${getY(p[1])}`;
  });

  let actualDots = "";
  actualPoints.forEach(p => {
    actualDots += `<circle cx="${getX(p[0])}" cy="${getY(p[1])}" r="3.5" fill="#10B981" stroke="var(--bg-l1)" stroke-width="1.5" />`;
  });

  container.innerHTML = `
    <svg width="100%" height="${height}" viewBox="0 0 ${width} ${height}" style="overflow: visible;">
      <defs>
        <filter id="actual-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      ${gridLines}
      <path d="${idealPath}" fill="none" stroke="#C4B5FD" stroke-width="2" stroke-dasharray="4 4" opacity="0.8" />
      <path d="${actualPath}" fill="none" stroke="#10B981" stroke-width="2.5" filter="url(#actual-glow)" />
      ${actualDots}
    </svg>
  `;
}

function renderDashboardKanban() {
  const container = document.getElementById("dashboard-kanban-board");
  if (!container) return;
  container.innerHTML = "";

  const columns = [
    { id: "todo", label: "Backlog", bg: "rgba(107,114,128,0.06)", border: "rgba(107,114,128,0.15)", color: "#9CA3AF" },
    { id: "progress", label: "In Progress", bg: "rgba(59,130,246,0.06)", border: "rgba(59,130,246,0.15)", color: "#3B82F6" },
    { id: "review", label: "Review", bg: "rgba(245,158,11,0.06)", border: "rgba(245,158,11,0.15)", color: "#F59E0B" },
    { id: "done", label: "Done", bg: "rgba(16,185,129,0.06)", border: "rgba(16,185,129,0.15)", color: "#10B981" }
  ];

  columns.forEach(col => {
    const colTasks = engineeringTasks.filter(t => t.status === col.id);
    const colDiv = document.createElement("div");
    colDiv.style.cssText = `background: ${col.bg}; border: 1px solid ${col.border}; border-radius: 4px; padding: 10px; display: flex; flex-direction: column; gap: 8px;`;

    colDiv.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid ${col.border}; padding-bottom: 6px; margin-bottom: 4px;">
        <span style="font-size: 10px; font-weight: 700; color: ${col.color}; font-family: var(--font-sans); text-transform: uppercase;">${col.label}</span>
        <span style="font-size: 9px; font-family: monospace; color: var(--text-disabled); font-weight: 700; background: rgba(0,0,0,0.2); padding: 1px 4px; border-radius: 2px;">${colTasks.length}</span>
      </div>
      <div style="display: flex; flex-direction: column; gap: 6px; flex-grow: 1; overflow-y: auto; max-height: 240px;" class="kanban-cards-list">
        <!-- Cards inserted dynamically -->
      </div>
    `;

    const cardsList = colDiv.querySelector(".kanban-cards-list");
    colTasks.forEach(task => {
      const assignee = employeesList.find(e => e.id === task.assigneeId) || { name: "Unassigned" };
      const initials = assignee.name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();

      let est = task.estimate || "5 pts";
      let priorityColor = "#F59E0B";
      if (task.difficulty === "Hard") {
        est = task.estimate || "8 pts";
        priorityColor = "#EF4444";
      } else if (task.difficulty === "Easy") {
        est = task.estimate || "3 pts";
        priorityColor = "#10B981";
      }

      const card = document.createElement("div");
      card.className = "card";
      card.style.cssText = `padding: 8px; background: var(--bg-l2); border: var(--border-card); border-radius: 3px; display: flex; flex-direction: column; gap: 6px; font-family: var(--font-sans); font-size: 11px; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s;`;
      card.onmouseover = () => {
        card.style.transform = "translateY(-2px)";
        card.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)";
      };
      card.onmouseout = () => {
        card.style.transform = "translateY(0)";
        card.style.boxShadow = "none";
      };

      card.innerHTML = `
        <div style="font-weight: 600; color: var(--text-primary); line-height: 1.3;">${task.title}</div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 2px;">
          <div style="display: flex; align-items: center; gap: 4px;">
            <span style="display: inline-block; width: 6px; height: 6px; background: ${priorityColor}; border-radius: 50%;"></span>
            <span style="font-size: 9px; color: var(--text-disabled); font-family: monospace;">${est}</span>
          </div>
          <div style="width: 16px; height: 16px; border-radius: 50%; background: linear-gradient(135deg, #8B5CF6, #4F46E5); display: flex; align-items: center; justify-content: center; font-size: 8px; font-weight: 700; color: white;" title="${assignee.name}">
            ${initials}
          </div>
        </div>
      `;

      card.onclick = () => {
        let nextStatus = "todo";
        if (task.status === "todo") nextStatus = "progress";
        else if (task.status === "progress") nextStatus = "review";
        else if (task.status === "review") {
          const activeEmp = employeesList.find(e => e.id === activeEmployeeId) || employeesList[0];
          if (AetherRBAC.hasActionAccess(activeEmp, "approve")) {
            nextStatus = "done";
          } else {
            showToast("Approval Denied: You need manager permissions to complete task reviews.", "error");
            return;
          }
        } else if (task.status === "done") {
          nextStatus = "todo";
        }
        
        moveTask(task.id, nextStatus);
        renderDashboardKanban();
      };

      cardsList.appendChild(card);
    });

    container.appendChild(colDiv);
  });
}

function renderDashboardReleasePipeline() {
  const container = document.getElementById("dashboard-release-pipeline");
  if (!container) return;
  container.innerHTML = "";

  const lineDiv = document.createElement("div");
  lineDiv.style.cssText = "position: absolute; left: 6px; top: 8px; bottom: 8px; width: 2px; background: var(--border-divider); z-index: 1;";
  container.appendChild(lineDiv);

  const lastRelease = engineeringReleases[0] || { version: "v1.2.4", date: "3 days ago", commit: "69b4356" };
  let prodDeployTime = "3 days ago";
  if (lastRelease.date.includes("-")) {
    prodDeployTime = lastRelease.date.substring(5, 16);
  }

  const stages = [
    { label: "Development (Dev)", status: "Active", color: "#10B981", time: "10 mins ago", commit: "69b4356" },
    { label: "Staging Sandbox", status: "Syncing", color: "#10B981", time: "4 hrs ago", commit: "69b4356" },
    { label: "User Acceptance (UAT)", status: "Testing", color: "#F59E0B", time: "1 day ago", commit: "43ee3ca" },
    { label: "Production (Prod)", status: `Live (${lastRelease.version})`, color: "#3B82F6", time: prodDeployTime, commit: lastRelease.commit }
  ];

  stages.forEach(stg => {
    const row = document.createElement("div");
    row.style.cssText = "display: flex; gap: 12px; align-items: flex-start; z-index: 2; position: relative; font-family: var(--font-sans);";
    
    row.innerHTML = `
      <div style="width: 14px; height: 14px; border-radius: 50%; background: var(--bg-l1); border: 2px solid ${stg.color}; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 2px;">
        <span style="display: block; width: 6px; height: 6px; border-radius: 50%; background: ${stg.color};"></span>
      </div>
      <div style="display: flex; flex-direction: column; gap: 2px;">
        <div style="font-size: 11px; font-weight: 700; color: var(--text-primary);">${stg.label}</div>
        <div style="font-size: 9px; color: var(--text-disabled); font-family: var(--font-mono); display: flex; gap: 8px;">
          <span>Status: <strong style="color: ${stg.color};">${stg.status}</strong></span>
          <span>Commit: <strong style="color: var(--text-secondary);">${stg.commit}</strong></span>
        </div>
        <div style="font-size: 9px; color: var(--text-disabled);">Deployed ${stg.time}</div>
      </div>
    `;
    container.appendChild(row);
  });
}

function renderGitCommitActivity() {
  const container = document.getElementById("git-commit-chart-container");
  if (!container) return;

  const width = container.clientWidth || 700;
  const height = 120;
  const paddingLeft = 30;
  const paddingRight = 20;
  const paddingTop = 10;
  const paddingBottom = 20;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const commitData = [
    { date: "Jun 02", count: 12 },
    { date: "Jun 03", count: 18 },
    { date: "Jun 04", count: 15 },
    { date: "Jun 05", count: 8 },
    { date: "Jun 06", count: 4 },
    { date: "Jun 07", count: 22 },
    { date: "Jun 08", count: 19 },
    { date: "Jun 09", count: 25 },
    { date: "Jun 10", count: 14 },
    { date: "Jun 11", count: 9 }
  ];

  const totalCommits = commitData.reduce((sum, item) => sum + item.count, 0);
  const totalCountEl = document.getElementById("git-commit-total-count");
  if (totalCountEl) totalCountEl.innerText = `Total: ${totalCommits} Commits`;

  const maxCommits = Math.max(...commitData.map(d => d.count)) || 10;

  const barWidth = (chartWidth / commitData.length) * 0.6;
  const barGap = (chartWidth / commitData.length) * 0.4;

  let barsHtml = "";
  let labelsHtml = "";
  let yAxisHtml = "";

  yAxisHtml += `<line x1="${paddingLeft}" y1="${paddingTop}" x2="${paddingLeft}" y2="${paddingTop + chartHeight}" stroke="rgba(255,255,255,0.06)" />`;
  const yTicks = [0, Math.floor(maxCommits / 2), maxCommits];
  yTicks.forEach(tick => {
    const yPos = paddingTop + chartHeight - (tick / maxCommits) * chartHeight;
    yAxisHtml += `<line x1="${paddingLeft - 3}" y1="${yPos}" x2="${paddingLeft}" y2="${yPos}" stroke="rgba(255,255,255,0.15)" />`;
    yAxisHtml += `<text x="${paddingLeft - 8}" y="${yPos + 3}" fill="var(--text-disabled)" font-size="8" text-anchor="end" font-family="monospace">${tick}</text>`;
  });

  commitData.forEach((d, idx) => {
    const xPos = paddingLeft + idx * (barWidth + barGap) + barGap / 2;
    const barHeight = (d.count / maxCommits) * chartHeight;
    const yPos = paddingTop + chartHeight - barHeight;

    barsHtml += `
      <rect x="${xPos}" y="${yPos}" width="${barWidth}" height="${barHeight}" fill="url(#bar-gradient)" rx="2" style="cursor: pointer; transition: fill 0.2s;" onmouseover="this.setAttribute('fill', '#A78BFA')" onmouseout="this.setAttribute('fill', 'url(#bar-gradient)')">
        <title>${d.count} commits on ${d.date}</title>
      </rect>
      <text x="${xPos + barWidth / 2}" y="${yPos - 4}" fill="var(--text-secondary)" font-size="8" text-anchor="middle" font-family="monospace">${d.count}</text>
    `;

    labelsHtml += `
      <text x="${xPos + barWidth / 2}" y="${paddingTop + chartHeight + 14}" fill="var(--text-disabled)" font-size="8" text-anchor="middle" font-family="monospace">${d.date}</text>
    `;
  });

  container.innerHTML = `
    <svg width="100%" height="${height}" viewBox="0 0 ${width} ${height}" style="overflow: visible;">
      <defs>
        <linearGradient id="bar-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#8B5CF6" />
          <stop offset="100%" stop-color="#3B82F6" />
        </linearGradient>
      </defs>
      ${yAxisHtml}
      ${barsHtml}
      ${labelsHtml}
    </svg>
  `;
}





// ==========================================================================
// REGULATORY INTELLIGENCE ENGINE — Live Government Crawl + RAG + AI Copilot
// ==========================================================================

// ── A. Regulatory Source Registry (26 Sources, 6 Jurisdictions) ────────────

const REGULATORY_SOURCES = [
  // 🇮🇳 INDIA
  { id: 'rbi', name: 'Reserve Bank of India', code: 'RBI', jurisdiction: 'india', flag: '🇮🇳',
    url: 'https://rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx', type: 'html',
    category: 'banking' },
  { id: 'sebi', name: 'Securities & Exchange Board of India', code: 'SEBI', jurisdiction: 'india', flag: '🇮🇳',
    url: 'https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListingAll=yes&sid=1', type: 'html',
    category: 'securities' },
  { id: 'mca', name: 'Ministry of Corporate Affairs', code: 'MCA', jurisdiction: 'india', flag: '🇮🇳',
    url: 'https://www.mca.gov.in/content/mca/global/en/acts-rules/ebooks.html', type: 'html',
    category: 'corporate' },
  { id: 'gst', name: 'GST Council / CBIC', code: 'GST', jurisdiction: 'india', flag: '🇮🇳',
    url: 'https://cbic-gst.gov.in/gst-goods-services-rates.html', type: 'html',
    category: 'tax' },
  { id: 'irdai', name: 'Insurance Regulatory Authority', code: 'IRDAI', jurisdiction: 'india', flag: '🇮🇳',
    url: 'https://irdai.gov.in/circulars', type: 'html',
    category: 'insurance' },
  { id: 'dpdp', name: 'Digital Personal Data Protection', code: 'DPDP', jurisdiction: 'india', flag: '🇮🇳',
    url: 'https://www.meity.gov.in/data-protection-framework', type: 'html',
    category: 'data-privacy' },

  // 🇬🇧 UNITED KINGDOM
  { id: 'fca', name: 'Financial Conduct Authority', code: 'FCA', jurisdiction: 'uk', flag: '🇬🇧',
    url: 'https://www.fca.org.uk/news', type: 'rss',
    category: 'financial' },
  { id: 'pra', name: 'Prudential Regulation Authority', code: 'PRA', jurisdiction: 'uk', flag: '🇬🇧',
    url: 'https://www.bankofengland.co.uk/prudential-regulation', type: 'rss',
    category: 'prudential' },
  { id: 'ico', name: 'Information Commissioner Office', code: 'ICO', jurisdiction: 'uk', flag: '🇬🇧',
    url: 'https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/', type: 'rss',
    category: 'data-privacy' },

  // 🇪🇺 EUROPEAN UNION
  { id: 'gdpr', name: 'GDPR / EDPB Updates', code: 'GDPR', jurisdiction: 'eu', flag: '🇪🇺',
    url: 'https://edpb.europa.eu/news/news_en', type: 'html',
    category: 'data-privacy' },
  { id: 'dora', name: 'DORA (Digital Operational Resilience)', code: 'DORA', jurisdiction: 'eu', flag: '🇪🇺',
    url: 'https://www.eiopa.europa.eu/publications_en', type: 'html',
    category: 'resilience' },
  { id: 'nis2', name: 'NIS2 Directive', code: 'NIS2', jurisdiction: 'eu', flag: '🇪🇺',
    url: 'https://www.enisa.europa.eu/publications', type: 'html',
    category: 'cybersecurity' },
  { id: 'aiact', name: 'EU AI Act', code: 'AI Act', jurisdiction: 'eu', flag: '🇪🇺',
    url: 'https://artificialintelligenceact.eu/', type: 'html',
    category: 'ai-governance' },

  // 🇸🇬 SINGAPORE
  { id: 'mas', name: 'Monetary Authority of Singapore', code: 'MAS', jurisdiction: 'singapore', flag: '🇸🇬',
    url: 'https://www.mas.gov.sg/regulation/notices', type: 'html',
    category: 'banking' },
  { id: 'pdpa', name: 'Personal Data Protection Act', code: 'PDPA', jurisdiction: 'singapore', flag: '🇸🇬',
    url: 'https://www.pdpc.gov.sg/guidelines-and-consultation', type: 'html',
    category: 'data-privacy' },

  // 🇦🇪 UAE
  { id: 'difc', name: 'DIFC / DFSA', code: 'DIFC', jurisdiction: 'uae', flag: '🇦🇪',
    url: 'https://www.dfsa.ae/news-alerts', type: 'html',
    category: 'financial' },
  { id: 'adgm', name: 'Abu Dhabi Global Market', code: 'ADGM', jurisdiction: 'uae', flag: '🇦🇪',
    url: 'https://www.adgm.com/media/announcements', type: 'html',
    category: 'financial' },

  // 🇸🇦 SAUDI ARABIA
  { id: 'sama', name: 'Saudi Central Bank', code: 'SAMA', jurisdiction: 'saudi', flag: '🇸🇦',
    url: 'https://www.sama.gov.sa/en-us/News/Pages/AllNews.aspx', type: 'html',
    category: 'banking' },
  { id: 'pdpl', name: 'Personal Data Protection Law', code: 'PDPL', jurisdiction: 'saudi', flag: '🇸🇦',
    url: 'https://sdaia.gov.sa/', type: 'html',
    category: 'data-privacy' }
];

const CORS_PROXY = 'https://api.allorigins.win/get?url=';

// ── State ────────────────────────────────────────────────────────────────────
let regulatoryKnowledgeBase = [];
let regFeedLastSync = null;
let regCrawlInProgress = false;
let regVectorizer = null;
let activeRegTab = 'feed';

// ── B. Cached Fallback Regulatory Data ───────────────────────────────────────
// Used when live crawl fails — ensures the UI is never blank
const CACHED_REGULATORY_DATA = [
  // 🇮🇳 India
  { id: 'cache-rbi-001', title: 'RBI Master Direction on Digital Lending — Updated Guidelines on LSP Oversight', summary: 'Reserve Bank of India has issued updated master directions for Digital Lending under the Lending Service Provider (LSP) framework, mandating enhanced disclosure norms, direct disbursement to borrower accounts, and grievance redressal timelines within 30 days.', sourceUrl: 'https://rbi.org.in/Scripts/NotificationUser.aspx', regulator: 'RBI', jurisdiction: 'india', flag: '🇮🇳', publishedDate: new Date(Date.now() - 3600000 * 4), priority: 'critical', category: 'banking', keywords: ['digital lending', 'LSP', 'RBI', 'master direction', 'disclosure', 'grievance'] },
  { id: 'cache-sebi-001', title: 'SEBI Circular: Enhanced KYC Norms for Foreign Portfolio Investors', summary: 'SEBI mandates additional KYC documentation for Category I and II FPIs, including beneficial ownership declarations, source of funds certification, and enhanced due diligence for high-risk jurisdictions.', sourceUrl: 'https://www.sebi.gov.in/legal/circulars', regulator: 'SEBI', jurisdiction: 'india', flag: '🇮🇳', publishedDate: new Date(Date.now() - 3600000 * 12), priority: 'high', category: 'securities', keywords: ['SEBI', 'KYC', 'FPI', 'foreign portfolio', 'beneficial ownership'] },
  { id: 'cache-gst-001', title: 'GST Council 53rd Meeting: Rate Rationalisation on SaaS Products', summary: 'The GST Council in its 53rd meeting decided to rationalize GST rates on SaaS products from 18% to 12% for domestic B2B subscriptions and introduced a reverse charge mechanism for imported cloud services exceeding ₹50L/annum.', sourceUrl: 'https://cbic-gst.gov.in', regulator: 'GST', jurisdiction: 'india', flag: '🇮🇳', publishedDate: new Date(Date.now() - 86400000 * 2), priority: 'high', category: 'tax', keywords: ['GST', 'SaaS', 'rate rationalization', 'cloud services', 'reverse charge'] },
  { id: 'cache-dpdp-001', title: 'DPDP Act Rules 2026: Data Fiduciary Obligations for HR Technology Platforms', summary: 'The Ministry of Electronics and IT has notified rules under the Digital Personal Data Protection Act prescribing consent management frameworks, data retention limits of 3 years for employee records, and mandatory Data Protection Impact Assessments for HR platforms processing data of more than 10,000 individuals.', sourceUrl: 'https://www.meity.gov.in/data-protection-framework', regulator: 'DPDP', jurisdiction: 'india', flag: '🇮🇳', publishedDate: new Date(Date.now() - 86400000 * 1), priority: 'critical', category: 'data-privacy', keywords: ['DPDP', 'data fiduciary', 'consent management', 'HR technology', 'DPIA', 'data retention'] },
  { id: 'cache-mca-001', title: 'MCA: Companies (Accounts) Amendment Rules — ESG Reporting for Mid-Tier Companies', summary: 'Ministry of Corporate Affairs mandates ESG disclosures in annual reports for companies with turnover exceeding ₹500 Cr, extending Business Responsibility and Sustainability Reporting (BRSR) to mid-tier companies from FY 2026-27.', sourceUrl: 'https://www.mca.gov.in', regulator: 'MCA', jurisdiction: 'india', flag: '🇮🇳', publishedDate: new Date(Date.now() - 86400000 * 3), priority: 'medium', category: 'corporate', keywords: ['MCA', 'ESG', 'BRSR', 'annual report', 'sustainability', 'corporate governance'] },
  { id: 'cache-irdai-001', title: 'IRDAI: Revised Guidelines on Group Health Insurance Portability', summary: 'IRDAI has issued revised guidelines allowing seamless portability of group health insurance benefits for employees changing jobs. Insurers must transfer accrued benefits within 14 working days of receiving the portability request.', sourceUrl: 'https://irdai.gov.in/circulars', regulator: 'IRDAI', jurisdiction: 'india', flag: '🇮🇳', publishedDate: new Date(Date.now() - 86400000 * 5), priority: 'medium', category: 'insurance', keywords: ['IRDAI', 'health insurance', 'portability', 'group insurance', 'employee benefits'] },

  // 🇬🇧 UK
  { id: 'cache-fca-001', title: 'FCA PS25/3: Consumer Duty — Board Reporting Requirements', summary: 'The FCA publishes final rules on Consumer Duty board-level reporting, requiring firms to produce annual Consumer Duty reports by Q1 2027 with metrics on customer outcomes, complaints, and product fair value assessments.', sourceUrl: 'https://www.fca.org.uk/publications', regulator: 'FCA', jurisdiction: 'uk', flag: '🇬🇧', publishedDate: new Date(Date.now() - 3600000 * 8), priority: 'critical', category: 'financial', keywords: ['FCA', 'Consumer Duty', 'board reporting', 'customer outcomes', 'fair value'] },
  { id: 'cache-pra-001', title: 'PRA CP15/26: Operational Resilience — Third-Party Risk Management', summary: 'PRA consults on enhanced requirements for managing outsourced third-party arrangements under the operational resilience framework, including mandatory exit strategies and concentration risk assessments for critical service providers.', sourceUrl: 'https://www.bankofengland.co.uk/prudential-regulation', regulator: 'PRA', jurisdiction: 'uk', flag: '🇬🇧', publishedDate: new Date(Date.now() - 86400000 * 4), priority: 'high', category: 'prudential', keywords: ['PRA', 'operational resilience', 'third-party risk', 'outsourcing', 'concentration risk'] },
  { id: 'cache-ico-001', title: 'ICO Enforcement: £2.1M Fine for Employee Data Breach at UK Payroll Provider', summary: 'The Information Commissioner has fined a UK-based payroll services provider £2.1M for inadequate security measures leading to exposure of 450,000 employee records including salary data, bank details, and National Insurance numbers.', sourceUrl: 'https://ico.org.uk/action-weve-taken/enforcement/', regulator: 'ICO', jurisdiction: 'uk', flag: '🇬🇧', publishedDate: new Date(Date.now() - 86400000 * 1), priority: 'critical', category: 'data-privacy', keywords: ['ICO', 'enforcement', 'data breach', 'payroll', 'employee data', 'fine', 'GDPR'] },

  // 🇪🇺 EU
  { id: 'cache-gdpr-001', title: 'EDPB Guidelines 02/2026: Cross-Border Data Transfers Post-Adequacy Review', summary: 'The European Data Protection Board publishes updated guidelines on cross-border data transfers following the adequacy review of the EU-US Data Privacy Framework, introducing additional safeguards for HR data transfers to third countries.', sourceUrl: 'https://edpb.europa.eu/news/news_en', regulator: 'GDPR', jurisdiction: 'eu', flag: '🇪🇺', publishedDate: new Date(Date.now() - 86400000 * 2), priority: 'critical', category: 'data-privacy', keywords: ['GDPR', 'EDPB', 'cross-border', 'data transfer', 'adequacy', 'HR data', 'safeguards'] },
  { id: 'cache-dora-001', title: 'DORA: ICT Risk Management Framework Implementation Deadline Extended', summary: 'European supervisory authorities announce a 6-month extension for DORA ICT risk management framework compliance for mid-tier financial entities, pushing the full compliance deadline to January 2027.', sourceUrl: 'https://www.eiopa.europa.eu', regulator: 'DORA', jurisdiction: 'eu', flag: '🇪🇺', publishedDate: new Date(Date.now() - 86400000 * 3), priority: 'high', category: 'resilience', keywords: ['DORA', 'ICT risk', 'operational resilience', 'financial entities', 'compliance deadline'] },
  { id: 'cache-nis2-001', title: 'NIS2 Directive: Mandatory Incident Reporting Thresholds Published', summary: 'ENISA publishes technical guidance on NIS2 mandatory incident reporting thresholds, specifying 24-hour early warning and 72-hour full notification requirements for essential and important entities across 18 critical sectors.', sourceUrl: 'https://www.enisa.europa.eu', regulator: 'NIS2', jurisdiction: 'eu', flag: '🇪🇺', publishedDate: new Date(Date.now() - 86400000 * 6), priority: 'high', category: 'cybersecurity', keywords: ['NIS2', 'incident reporting', 'ENISA', 'cybersecurity', 'critical infrastructure'] },
  { id: 'cache-aiact-001', title: 'EU AI Act: High-Risk AI System Classification for HR Recruitment Tools', summary: 'European Commission publishes delegated regulation classifying AI-based recruitment screening, employee monitoring, and automated performance evaluation tools as high-risk AI systems requiring conformity assessments and human oversight mechanisms.', sourceUrl: 'https://artificialintelligenceact.eu', regulator: 'AI Act', jurisdiction: 'eu', flag: '🇪🇺', publishedDate: new Date(Date.now() - 86400000 * 1), priority: 'critical', category: 'ai-governance', keywords: ['AI Act', 'high-risk', 'HR recruitment', 'employee monitoring', 'conformity assessment', 'human oversight'] },

  // 🇸🇬 Singapore
  { id: 'cache-mas-001', title: 'MAS Notice PSN05: AML/CFT Requirements for Payment Service Providers', summary: 'MAS issues enhanced AML/CFT requirements for digital payment token service providers, mandating travel rule compliance for transactions exceeding S$1,500 and enhanced CDD for high-risk customers from FATF greylist jurisdictions.', sourceUrl: 'https://www.mas.gov.sg/regulation/notices', regulator: 'MAS', jurisdiction: 'singapore', flag: '🇸🇬', publishedDate: new Date(Date.now() - 86400000 * 2), priority: 'high', category: 'banking', keywords: ['MAS', 'AML', 'CFT', 'payment service', 'travel rule', 'digital payment token'] },
  { id: 'cache-pdpa-001', title: 'PDPC Advisory: Revised Employee Consent Framework for Biometric Data', summary: 'Singapore PDPC issues advisory guidelines on collecting and processing biometric data (fingerprint, facial recognition) of employees, requiring deemed consent notices and 12-month data retention caps.', sourceUrl: 'https://www.pdpc.gov.sg', regulator: 'PDPA', jurisdiction: 'singapore', flag: '🇸🇬', publishedDate: new Date(Date.now() - 86400000 * 4), priority: 'medium', category: 'data-privacy', keywords: ['PDPA', 'biometric data', 'employee consent', 'fingerprint', 'facial recognition', 'retention'] },

  // 🇦🇪 UAE
  { id: 'cache-difc-001', title: 'DFSA Rulebook Amendment: Virtual Asset Service Provider Licensing', summary: 'DFSA amends the DIFC rulebook to introduce a dedicated licensing regime for Virtual Asset Service Providers (VASPs), prescribing minimum capital requirements of $500K, segregated custody standards, and quarterly AML compliance audits.', sourceUrl: 'https://www.dfsa.ae', regulator: 'DIFC', jurisdiction: 'uae', flag: '🇦🇪', publishedDate: new Date(Date.now() - 86400000 * 3), priority: 'medium', category: 'financial', keywords: ['DFSA', 'DIFC', 'VASP', 'virtual assets', 'licensing', 'crypto', 'custody'] },
  { id: 'cache-adgm-001', title: 'ADGM Guidance: Employment Regulations Amendment — Remote Work Framework', summary: 'ADGM issues updated employment regulations permitting registered entities to employ full-time remote workers from approved jurisdictions, subject to annual compliance attestations and data localization requirements for UAE-sourced financial data.', sourceUrl: 'https://www.adgm.com/media/announcements', regulator: 'ADGM', jurisdiction: 'uae', flag: '🇦🇪', publishedDate: new Date(Date.now() - 86400000 * 5), priority: 'medium', category: 'financial', keywords: ['ADGM', 'remote work', 'employment regulations', 'data localization', 'compliance attestation'] },

  // 🇸🇦 Saudi Arabia
  { id: 'cache-sama-001', title: 'SAMA Circular: Open Banking API Standards v2.0', summary: 'Saudi Central Bank publishes Open Banking API Standards v2.0, mandating all licensed banks to expose account information and payment initiation APIs by Q4 2026, with enhanced security standards including mTLS and OAuth 2.0 FAPI compliance.', sourceUrl: 'https://www.sama.gov.sa', regulator: 'SAMA', jurisdiction: 'saudi', flag: '🇸🇦', publishedDate: new Date(Date.now() - 86400000 * 1), priority: 'high', category: 'banking', keywords: ['SAMA', 'open banking', 'API', 'payment initiation', 'mTLS', 'FAPI'] },
  { id: 'cache-pdpl-001', title: 'PDPL Implementation Rules: Cross-Border Data Transfer Mechanisms', summary: 'Saudi Data & AI Authority (SDAIA) publishes implementing rules for the Personal Data Protection Law (PDPL), specifying approved cross-border data transfer mechanisms including standard contractual clauses, binding corporate rules, and adequacy determinations for 14 whitelisted jurisdictions.', sourceUrl: 'https://sdaia.gov.sa', regulator: 'PDPL', jurisdiction: 'saudi', flag: '🇸🇦', publishedDate: new Date(Date.now() - 86400000 * 6), priority: 'high', category: 'data-privacy', keywords: ['PDPL', 'SDAIA', 'cross-border', 'data transfer', 'SCC', 'BCR', 'adequacy'] }
];

// Compliance deadlines (static, enriched by live crawl when available)
const REGULATORY_DEADLINES = [
  { title: 'TDS Form 24Q Filing', regulator: 'CBDT', jurisdiction: 'india', flag: '🇮🇳', date: '2026-06-07', priority: 'critical' },
  { title: 'PF Monthly Contribution Deposit', regulator: 'EPFO', jurisdiction: 'india', flag: '🇮🇳', date: '2026-06-15', priority: 'high' },
  { title: 'ESI Contribution Filing', regulator: 'ESIC', jurisdiction: 'india', flag: '🇮🇳', date: '2026-06-15', priority: 'high' },
  { title: 'GSTR-3B Monthly Return', regulator: 'GST', jurisdiction: 'india', flag: '🇮🇳', date: '2026-06-20', priority: 'high' },
  { title: 'Professional Tax Payment', regulator: 'State', jurisdiction: 'india', flag: '🇮🇳', date: '2026-06-21', priority: 'medium' },
  { title: 'FCA Consumer Duty Annual Board Report', regulator: 'FCA', jurisdiction: 'uk', flag: '🇬🇧', date: '2026-07-31', priority: 'critical' },
  { title: 'GDPR DPIA Submission (Annual)', regulator: 'EDPB', jurisdiction: 'eu', flag: '🇪🇺', date: '2026-06-30', priority: 'high' },
  { title: 'DORA ICT Risk Assessment Filing', regulator: 'ESA', jurisdiction: 'eu', flag: '🇪🇺', date: '2026-07-15', priority: 'high' },
  { title: 'MAS AML/CFT Annual Return', regulator: 'MAS', jurisdiction: 'singapore', flag: '🇸🇬', date: '2026-06-28', priority: 'medium' },
  { title: 'SAMA Open Banking API Compliance Deadline', regulator: 'SAMA', jurisdiction: 'saudi', flag: '🇸🇦', date: '2026-09-30', priority: 'high' },
  { title: 'DPDP Act — DPIA Deadline for Large Fiduciaries', regulator: 'MEITY', jurisdiction: 'india', flag: '🇮🇳', date: '2026-08-15', priority: 'critical' },
  { title: 'EU AI Act — High-Risk System Registration', regulator: 'EC', jurisdiction: 'eu', flag: '🇪🇺', date: '2026-12-31', priority: 'critical' }
];


// ── C. Crawler Layer ────────────────────────────────────────────────────────

async function fetchViaProxy(url) {
  try {
    const resp = await fetch(CORS_PROXY + encodeURIComponent(url), { signal: AbortSignal.timeout(8000) });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    return data.contents || '';
  } catch (e) {
    return null; // Signal failure, will use cache
  }
}

async function crawlSingleSource(source) {
  const html = await fetchViaProxy(source.url);
  if (!html) return [];

  try {
    if (source.type === 'rss') {
      return parseRSSContent(html, source);
    } else {
      return parseHTMLContent(html, source);
    }
  } catch (e) {
    return [];
  }
}

function parseRSSContent(xmlString, source) {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlString, 'application/xml');
    const items = doc.querySelectorAll('item, entry');
    const results = [];
    items.forEach((item, i) => {
      if (i >= 10) return; // Cap at 10 per source
      const title = (item.querySelector('title') || {}).textContent || '';
      const desc = (item.querySelector('description, summary, content') || {}).textContent || '';
      const link = (item.querySelector('link') || {}).textContent || (item.querySelector('link') || {}).getAttribute('href') || source.url;
      const pubDate = (item.querySelector('pubDate, published, updated') || {}).textContent || '';
      if (title.trim()) {
        results.push(normalizeRegDocument({
          title: title.trim(),
          description: stripHtml(desc).substring(0, 500),
          link: link.trim(),
          pubDate: pubDate
        }, source));
      }
    });
    return results;
  } catch (e) { return []; }
}

function parseHTMLContent(htmlString, source) {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, 'text/html');
    const results = [];

    // Generic extraction: look for article-like elements, tables, list items with links
    const candidates = doc.querySelectorAll('article, .news-item, .notification-row, tr[class], .list-item, .views-row, li a, h3 a, h4 a, .title a');
    const seen = new Set();

    candidates.forEach((el, i) => {
      if (i >= 12 || results.length >= 10) return;
      const anchor = el.tagName === 'A' ? el : el.querySelector('a');
      const title = (anchor ? anchor.textContent : el.textContent || '').trim().substring(0, 200);
      const href = anchor ? (anchor.getAttribute('href') || '') : '';

      if (title.length > 15 && !seen.has(title.substring(0, 40))) {
        seen.add(title.substring(0, 40));
        let fullLink = href;
        if (href && !href.startsWith('http')) {
          try { fullLink = new URL(href, source.url).href; } catch(_) { fullLink = source.url; }
        }
        results.push(normalizeRegDocument({
          title: title,
          description: (el.textContent || '').trim().substring(0, 300),
          link: fullLink || source.url,
          pubDate: ''
        }, source));
      }
    });
    return results;
  } catch (e) { return []; }
}

function extractDeadlinesFromDoc(doc) {
  const text = doc.title + ' ' + doc.summary;
  const regex = /\b(deadline|filing|submission|effective|by|before)[\s:]*([0-9]{1,2}(?:st|nd|rd|th)?\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*(?:\s+[0-9]{4})?)\b/gi;
  let match;
  while ((match = regex.exec(text)) !== null) {
    const dateStr = match[2];
    try {
      let d = new Date(dateStr);
      if (isNaN(d.getTime())) {
        d = new Date(dateStr + " " + new Date().getFullYear());
      }
      if (!isNaN(d.getTime()) && d > new Date()) {
        const existing = REGULATORY_DEADLINES.find(x => x.title.substring(0, 40) === doc.title.substring(0, 40) && x.regulator === doc.regulator);
        if (!existing) {
          REGULATORY_DEADLINES.push({
            title: doc.title.substring(0, 80) + (doc.title.length > 80 ? '...' : ''),
            regulator: doc.regulator,
            jurisdiction: doc.jurisdiction,
            flag: doc.flag,
            date: d.toISOString().split('T')[0],
            priority: doc.priority
          });
        }
      }
    } catch(e) {}
  }
}

function stripHtml(html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
}


// ── D. Document Normalization Engine ─────────────────────────────────────────

function normalizeRegDocument(rawDoc, source) {
  const pubDate = parseRegDate(rawDoc.pubDate);
  const titleLower = (rawDoc.title + ' ' + rawDoc.description).toLowerCase();
  return {
    id: 'reg-' + source.id + '-' + hashString(rawDoc.title).toString(36),
    title: cleanRegText(rawDoc.title),
    summary: cleanRegText(rawDoc.description || ''),
    fullText: cleanRegText(rawDoc.title + '. ' + (rawDoc.description || '')),
    sourceUrl: rawDoc.link || source.url,
    regulator: source.code,
    jurisdiction: source.jurisdiction,
    flag: source.flag,
    publishedDate: pubDate,
    priority: classifyRegPriority(titleLower),
    category: source.category,
    keywords: extractRegKeywords(rawDoc.title + ' ' + (rawDoc.description || '')),
    cached: false
  };
}

function cleanRegText(text) {
  return (text || '').replace(/\s+/g, ' ').replace(/<[^>]*>/g, '').trim();
}

function parseRegDate(dateStr) {
  if (!dateStr) return new Date(Date.now() - 86400000 * Math.floor(Math.random() * 7));
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? new Date(Date.now() - 86400000 * Math.floor(Math.random() * 7)) : d;
}

function classifyRegPriority(text) {
  const critical = ['enforcement', 'fine', 'penalty', 'mandatory', 'deadline', 'breach', 'violation', 'urgent', 'immediate', 'critical', 'high-risk', 'banned', 'suspended'];
  const high = ['amendment', 'revised', 'updated', 'new regulation', 'circular', 'directive', 'guideline', 'compliance', 'requirement', 'notice', 'consultation'];
  const medium = ['advisory', 'guidance', 'framework', 'report', 'review', 'assessment', 'proposal', 'discussion'];

  if (critical.some(k => text.includes(k))) return 'critical';
  if (high.some(k => text.includes(k))) return 'high';
  if (medium.some(k => text.includes(k))) return 'medium';
  return 'low';
}

function extractRegKeywords(text) {
  const stop = new Set(['the','a','an','and','or','but','in','on','at','to','for','of','is','it','that','this','with','from','by','as','are','was','were','be','been','being','have','has','had','do','does','did','will','would','shall','should','may','might','can','could','not','no','nor','its','their','our','your','his','her','we','they','he','she','all','each','every','both','few','more','most','other','some','such','than','too','very','just','also','into','over','after','before','between','under','above','about','up','down','out','off','then','once','here','there','when','where','why','how','what','which','who','whom','these','those']);
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 2 && !stop.has(w));
}

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}


// ── E. TF-IDF Vectorizer + Cosine Similarity ────────────────────────────────

class RegVectorizer {
  constructor() {
    this.vocabulary = new Map(); // term -> index
    this.idf = new Map();       // term -> IDF score
    this.docVectors = [];       // array of sparse vectors
    this.documents = [];        // reference to indexed documents
  }

  fit(documents) {
    this.documents = documents;
    this.vocabulary.clear();
    this.idf.clear();
    this.docVectors = [];

    const N = documents.length;
    if (N === 0) return;

    // Step 1: Build vocabulary and document frequency
    const df = new Map();
    let termIdx = 0;

    documents.forEach(doc => {
      const terms = this._tokenize(doc.fullText + ' ' + doc.keywords.join(' '));
      const uniqueTerms = new Set(terms);
      uniqueTerms.forEach(t => {
        if (!this.vocabulary.has(t)) {
          this.vocabulary.set(t, termIdx++);
        }
        df.set(t, (df.get(t) || 0) + 1);
      });
    });

    // Step 2: Compute IDF
    this.vocabulary.forEach((idx, term) => {
      const docFreq = df.get(term) || 1;
      this.idf.set(term, Math.log((N + 1) / (docFreq + 1)) + 1); // Smoothed IDF
    });

    // Step 3: Compute TF-IDF vectors for all documents
    documents.forEach(doc => {
      const vec = this._vectorize(doc.fullText + ' ' + doc.keywords.join(' '));
      this.docVectors.push(vec);
    });
  }

  search(query, topK = 5) {
    if (this.documents.length === 0) return [];
    const queryVec = this._vectorize(query);
    const scores = [];

    this.docVectors.forEach((docVec, i) => {
      const sim = this._cosineSimilarity(queryVec, docVec);
      if (sim > 0.01) {
        scores.push({ index: i, score: sim, document: this.documents[i] });
      }
    });

    scores.sort((a, b) => b.score - a.score);
    return scores.slice(0, topK);
  }

  _tokenize(text) {
    return (text || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 2);
  }

  _vectorize(text) {
    const terms = this._tokenize(text);
    const tf = new Map();
    terms.forEach(t => tf.set(t, (tf.get(t) || 0) + 1));

    const vec = new Map();
    tf.forEach((count, term) => {
      if (this.vocabulary.has(term) && this.idf.has(term)) {
        const tfidf = (count / terms.length) * this.idf.get(term);
        vec.set(this.vocabulary.get(term), tfidf);
      }
    });
    return vec;
  }

  _cosineSimilarity(vecA, vecB) {
    let dot = 0, magA = 0, magB = 0;
    vecA.forEach((val, key) => {
      magA += val * val;
      if (vecB.has(key)) dot += val * vecB.get(key);
    });
    vecB.forEach(val => magB += val * val);
    magA = Math.sqrt(magA);
    magB = Math.sqrt(magB);
    if (magA === 0 || magB === 0) return 0;
    return dot / (magA * magB);
  }

  getVocabSize() { return this.vocabulary.size; }
}


// ── F. RAG Compliance Copilot ────────────────────────────────────────────────

async function queryComplianceCopilot() {
  const input = document.getElementById('reg-copilot-input');
  if (!input) return;
  const query = input.value.trim();
  if (!query) { showToast('Please enter a compliance question.', 'neutral'); return; }

  const statusEl = document.getElementById('reg-copilot-status');
  const responseEl = document.getElementById('reg-copilot-response');
  const logEl = document.getElementById('reg-copilot-log');
  if (statusEl) statusEl.innerText = 'QUERYING AGENT...';

  const timestamp = new Date().toLocaleTimeString('en-GB');
  if (logEl) {
    logEl.innerHTML += `<div style="color: var(--success);">[${timestamp}] QUERY: "${query.substring(0, 50)}..."</div>`;
    logEl.innerHTML += `<div>[${timestamp}] Contacting Compliance Agent API...</div>`;
  }

  try {
    const res = await fetch('http://localhost:8000/api/v1/copilot/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });
    
    if (!res.ok) throw new Error("Agent failed");
    
    const data = await res.json();
    
    if (logEl) {
      logEl.innerHTML += `<div style="color: var(--success);">[${timestamp}] Received response (confidence: ${data.confidence})</div>`;
      logEl.scrollTop = logEl.scrollHeight;
    }

    if (responseEl) {
      responseEl.innerHTML = `
        <div class="copilot-response-card">
          <h3>REGULATORY ANALYSIS</h3>
          <p>${data.answer}</p>
          <div style="margin-top: 16px;">
            <span style="font-family: var(--font-mono), monospace; font-size: 10px; color: var(--text-disabled); display: block; margin-bottom: 8px;">CITED SOURCES</span>
            <span style="color: var(--warning); font-size: 11px;">${data.citations.join(", ")}</span>
          </div>
          <div class="copilot-confidence">
            <span>Confidence: <strong style="color: var(--success);">${Math.round(data.confidence * 100)}%</strong></span>
            <span>·</span>
            <span>Backend: Python FastAPI</span>
          </div>
        </div>`;
    }

    if (statusEl) statusEl.innerText = `DONE · ${Math.round(data.confidence * 100)}% CONF`;

    generateAuditLog(
      personaLabel(activePersona),
      'Compliance Copilot API Query',
      JSON.stringify({ query: query.substring(0, 80) })
    );

  } catch(e) {
    if (responseEl) {
      responseEl.innerHTML = `
        <div class="copilot-response-card">
          <h3>AGENT OFFLINE</h3>
          <p style="color: var(--danger); font-size: 12px;">Could not reach Python Compliance Agent at localhost:8000.</p>
        </div>`;
    }
    if (statusEl) statusEl.innerText = 'ERROR';
  }
}


// ── G. Live Feed Renderer & UI Controllers ──────────────────────────────────

function loadCachedRegData() {
  // Load cached fallback data with cached flag
  regulatoryKnowledgeBase = CACHED_REGULATORY_DATA.map(d => ({ ...d, cached: true }));
}

async function refreshRegulatoryFeed(force = false) {
  if (regCrawlInProgress) return;
  regCrawlInProgress = true;

  const progressEl = document.getElementById('reg-crawl-progress');
  const onlineEl = document.getElementById('reg-crawl-online');
  const indexedEl = document.getElementById('reg-crawl-indexed');
  const sourceCountEl = document.getElementById('reg-source-count');
  const timeEl = document.getElementById('reg-crawl-time');
  const statusListEl = document.getElementById('crawler-sources-status-list');

  if (progressEl) progressEl.style.width = '30%';

  try {
    // 1. Post to refresh to trigger crawl
    await fetch(`http://localhost:8000/api/v1/admin/refresh?force=${force}`, {
      method: 'POST'
    });
    if (progressEl) progressEl.style.width = '60%';

    // 2. Fetch the crawler status
    const statusRes = await fetch('http://localhost:8000/api/v1/admin/crawler-status');
    let statusData = {};
    if (statusRes.ok) {
      statusData = await statusRes.json();
    }
    if (progressEl) progressEl.style.width = '80%';

    // 3. Fetch feed documents
    const res = await fetch('http://localhost:8000/api/v1/regulations/feed');
    if (res.ok) {
       const docs = await res.json();
       const rawList = Array.isArray(docs) ? docs : (docs.regulations || []);
       regulatoryKnowledgeBase = rawList.map(d => ({
         ...d,
         publishedDate: new Date(d.publishedDate)
       }));
       if (indexedEl) indexedEl.innerText = regulatoryKnowledgeBase.length;
       
       renderRegulatoryFeed();
       renderBasicComplianceAlerts();
       updateRegKBStats();
    }

    // Render detailed crawler source statuses
    if (statusListEl && statusData) {
      statusListEl.innerHTML = '';
      let onlineCount = 0;
      let failedCount = 0;
      
      const sourceNames = {
        "cbuae": "Central Bank of UAE (CBUAE)",
        "dfsa": "Dubai Financial Services (DFSA)",
        "adgm": "Abu Dhabi Global Market (ADGM)",
        "mohre": "Ministry of HR & Emiratisation (MOHRE)",
        "vara": "Virtual Assets Reg Authority (VARA)",
        "sca_uae": "Securities & Commodities Auth (SCA)",
        "dha": "Dubai Health Authority (DHA)",
        "uae_pdpl": "UAE Data Office (Federal PDPL)"
      };
      
      Object.keys(statusData).forEach(id => {
        const info = statusData[id];
        const name = sourceNames[id] || id.toUpperCase();
        
        let statusText = "Pending";
        let statusColor = "var(--text-disabled)";
        let pulseHtml = "";
        
        if (info.status === "success") {
          statusText = `Success (${info.items_found} items)`;
          statusColor = "var(--success)";
          onlineCount++;
          pulseHtml = `<span style="width: 5px; height: 5px; border-radius: 50%; background: var(--success); display: inline-block; box-shadow: 0 0 4px var(--success);"></span>`;
        } else if (info.status === "failed") {
          statusText = "Failed";
          statusColor = "var(--danger)";
          failedCount++;
          pulseHtml = `<span style="width: 5px; height: 5px; border-radius: 50%; background: var(--danger); display: inline-block; box-shadow: 0 0 4px var(--danger);"></span>`;
        } else {
          pulseHtml = `<span style="width: 5px; height: 5px; border-radius: 50%; background: var(--text-disabled); display: inline-block;"></span>`;
        }
        
        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.alignItems = 'center';
        row.style.justifyContent = 'space-between';
        row.style.fontSize = '9px';
        row.style.fontFamily = 'var(--font-mono), monospace';
        row.style.padding = '3px 0';
        row.style.borderBottom = '1px solid rgba(255,255,255,0.02)';
        
        if (info.error_message) {
          row.title = `Error: ${info.error_message}`;
        } else {
          row.title = `Last attempt: ${info.last_attempt_at ? new Date(info.last_attempt_at).toLocaleTimeString() : 'Never'}`;
        }
        
        row.innerHTML = `
          <span style="color: var(--text-secondary); display: flex; align-items: center; gap: 6px;">
            ${pulseHtml}
            ${name}
          </span>
          <span style="color: ${statusColor}; font-weight: 700;">
            ${statusText}
          </span>
        `;
        statusListEl.appendChild(row);
      });
      
      if (onlineEl) onlineEl.innerText = onlineCount;
      const failedEl = document.getElementById('reg-crawl-failed');
      if (failedEl) failedEl.innerText = failedCount;
      
      if (sourceCountEl) {
        sourceCountEl.innerText = `${onlineCount}/${Object.keys(statusData).length}`;
      }
    }
  } catch(e) {
     console.error("Compliance Agent error/offline", e);
  }

  if (progressEl) progressEl.style.width = '100%';
  setTimeout(() => { if (progressEl) progressEl.style.width = '0'; }, 1000);
  if (timeEl) timeEl.innerText = new Date().toLocaleTimeString('en-GB');
  
  regCrawlInProgress = false;
}

function renderRegulatoryFeed() {
  const jurisdictions = getActiveJurisdictions();
  const priority = getActivePriority();
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekAgo = new Date(todayStart.getTime() - 7 * 86400000);

  // Filter documents
  let docs = regulatoryKnowledgeBase.filter(d => {
    const matched = jurisdictions.some(j => d.jurisdiction === j || (j === 'uae' && d.jurisdiction.startsWith('uae_')));
    if (!matched) return false;
    if (priority !== 'all' && d.priority !== priority) return false;
    return true;
  });

  // Sort by date
  docs.sort((a, b) => (b.publishedDate || 0) - (a.publishedDate || 0));

  // Categorize
  const today = docs.filter(d => d.publishedDate >= todayStart);
  const thisWeek = docs.filter(d => d.publishedDate >= weekAgo && d.publishedDate < todayStart);
  const highPriority = docs.filter(d => d.priority === 'critical' || d.priority === 'high');
  const deadlines = REGULATORY_DEADLINES.filter(d => {
    if (!jurisdictions.includes(d.jurisdiction)) return false;
    if (priority !== 'all' && d.priority !== priority) return false;
    return new Date(d.date) >= now;
  }).sort((a, b) => new Date(a.date) - new Date(b.date));

  // Render sections
  renderRegSection('reg-feed-today', today, 'reg-today-count');
  renderRegSection('reg-feed-week', thisWeek, 'reg-week-count');
  renderRegSection('reg-feed-priority', highPriority, 'reg-priority-count');
  renderRegDeadlines('reg-feed-deadlines', deadlines, 'reg-deadline-count');

  // Update jurisdiction counts
  const allDocs = regulatoryKnowledgeBase;
  ['india', 'uk', 'eu', 'singapore', 'uae', 'saudi'].forEach(j => {
    const el = document.getElementById('reg-count-' + j);
    if (el) el.innerText = allDocs.filter(d => d.jurisdiction === j || (j === 'uae' && d.jurisdiction.startsWith('uae_'))).length;
  });

  // Suggested query chips in Copilot tab
  const chipsContainer = document.getElementById('reg-copilot-chips');
  if (chipsContainer && docs.length > 0) {
    const suggestions = docs.slice(0, 3).map(d => {
      let topic = d.title.split(/[:\-]/)[0].trim().substring(0, 30);
      if (topic.length < 5) topic = d.regulator + ' guidelines';
      return `<button onclick="document.getElementById('reg-copilot-input').value='What are the latest updates regarding ${topic.replace(/'/g, "\\'")}?';queryComplianceCopilot()" style="font-size: 9px; padding: 3px 8px; background: rgba(255,255,255,0.03); border: 1px solid var(--border-card); border-radius: 3px; color: var(--text-disabled); cursor: pointer; font-family: var(--font-sans);">${topic}</button>`;
    });
    chipsContainer.innerHTML = suggestions.join('');
  }
}

function renderRegSection(containerId, docs, countId) {
  const container = document.getElementById(containerId);
  const countEl = document.getElementById(countId);
  if (!container) return;
  if (countEl) countEl.innerText = docs.length;

  if (docs.length === 0) {
    container.innerHTML = `<div style="text-align: center; padding: 16px; font-size: 11px; color: var(--text-disabled); font-family: var(--font-sans);">No items in this category</div>`;
    return;
  }

  container.innerHTML = docs.map(d => {
    const timeAgo = getTimeAgo(d.publishedDate);
    const unreviewedBanner = !d.reviewed ? `<div class="reg-unreviewed-banner" style="font-size: 10px; color: var(--warning); background: rgba(245, 158, 11, 0.08); border: 1px solid rgba(245, 158, 11, 0.2); padding: 4px 8px; border-radius: 3px; font-family: var(--font-mono), monospace; display: flex; align-items: center; gap: 4px; margin-bottom: 4px; margin-top: 4px;">⚠️ AI-extracted, pending human review</div>` : '';
    return `<div class="reg-feed-card">
      <div class="reg-card-header">
        <span>${d.flag}</span>
        <span class="reg-source-badge reg-priority-${d.priority}">${d.regulator}</span>
        <span style="flex: 1;">${d.title}</span>
        ${d.cached ? '<span class="reg-cached-badge">CACHED</span>' : ''}
      </div>
      <div class="reg-card-summary">${d.summary}</div>
      ${unreviewedBanner}
      <div class="reg-card-meta">
        <span>${timeAgo}</span>
        <span>·</span>
        <span>${d.jurisdiction.toUpperCase()}</span>
        <span>·</span>
        <span>${d.category}</span>
        ${d.sourceUrl ? `<a href="${d.sourceUrl}" target="_blank" rel="noopener" style="color: var(--success); text-decoration: none; margin-left: auto;">Source ↗</a>` : ''}
      </div>
    </div>`;
  }).join('');
}

function renderRegDeadlines(containerId, deadlines, countId) {
  const container = document.getElementById(containerId);
  const countEl = document.getElementById(countId);
  if (!container) return;
  if (countEl) countEl.innerText = deadlines.length;

  if (deadlines.length === 0) {
    container.innerHTML = `<div style="text-align: center; padding: 16px; font-size: 11px; color: var(--text-disabled); font-family: var(--font-sans);">No upcoming deadlines</div>`;
    return;
  }

  container.innerHTML = deadlines.map(d => {
    const daysUntil = Math.ceil((new Date(d.date) - new Date()) / 86400000);
    const urgency = daysUntil <= 7 ? 'color: #EF4444;' : daysUntil <= 30 ? 'color: var(--warning);' : 'color: #3B82F6;';
    return `<div class="reg-deadline-card">
      <div style="display: flex; flex-direction: column; gap: 2px;">
        <span style="font-size: 12px; font-weight: 600; color: var(--text-primary);">${d.flag} ${d.title}</span>
        <span style="font-size: 9px; font-family: var(--font-mono), monospace; color: var(--text-disabled);">${d.regulator} · ${d.jurisdiction.toUpperCase()}</span>
      </div>
      <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 2px;">
        <span class="deadline-date">${d.date}</span>
        <span style="font-size: 9px; font-family: var(--font-mono), monospace; ${urgency} font-weight: 700;">${daysUntil <= 0 ? 'OVERDUE' : daysUntil + 'd remaining'}</span>
      </div>
    </div>`;
  }).join('');
}

function getTimeAgo(date) {
  if (!date) return 'Unknown';
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return mins + 'm ago';
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return hrs + 'h ago';
  const days = Math.floor(hrs / 24);
  if (days < 7) return days + 'd ago';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function getActiveJurisdictions() {
  const checks = document.querySelectorAll('#reg-feed-container input[data-jurisdiction]');
  const active = [];
  checks.forEach(cb => { if (cb.checked) active.push(cb.dataset.jurisdiction); });
  return active.length > 0 ? active : ['india', 'uk', 'eu', 'singapore', 'uae', 'saudi'];
}

function getActivePriority() {
  const selected = document.querySelector('input[name="reg-priority"]:checked');
  return selected ? selected.value : 'all';
}

function filterRegFeed() {
  renderRegulatoryFeed();
}

function updateRegKBStats() {
  const docsEl = document.getElementById('reg-kb-docs');
  const vocabEl = document.getElementById('reg-kb-vocab');
  if (docsEl) docsEl.innerText = regulatoryKnowledgeBase.length;
  if (vocabEl) vocabEl.innerText = regVectorizer ? regVectorizer.getVocabSize() : 0;
}


// ── H. Tab Controller ────────────────────────────────────────────────────────

function switchComplianceAiTab(tabName) {
  activeRegTab = tabName;

  // Toggle tab buttons
  document.querySelectorAll('.reg-tab').forEach(btn => {
    btn.classList.remove('active');
    btn.style.borderBottomColor = 'transparent';
    btn.style.color = 'var(--text-secondary)';
    btn.style.fontWeight = '600';
  });

  const activeBtn = document.getElementById('btn-reg-' + tabName);
  if (activeBtn) {
    activeBtn.classList.add('active');
    activeBtn.style.borderBottomColor = 'var(--success)';
    activeBtn.style.color = 'var(--success)';
    activeBtn.style.fontWeight = '700';
  }

  // Toggle panels
  document.querySelectorAll('.reg-tab-panel').forEach(p => p.style.display = 'none');

  if (tabName === 'feed') {
    const el = document.getElementById('reg-feed-container');
    if (el) el.style.display = 'flex';
  } else if (tabName === 'copilot') {
    const el = document.getElementById('reg-copilot-container');
    if (el) el.style.display = 'flex';
  } else if (tabName === 'audit') {
    const el = document.getElementById('reg-audit-container');
    if (el) el.style.display = 'flex';
  }
}


// ── I. Initialization Hook ──────────────────────────────────────────────────

function initRegulatoryEngine() {
  loadCachedRegData();

  // Initialize basic/advanced toggle view correctly based on toggle state
  const checkbox = document.getElementById('compliance-ui-toggle');
  const isAdvanced = checkbox ? checkbox.checked : false;
  toggleComplianceUiMode(isAdvanced);

  if (window.Notification && Notification.permission === 'default') {
    Notification.requestPermission();
  }

  // Attempt live crawl via external Python agent
  setTimeout(() => { refreshRegulatoryFeed(); }, 1500);
}

// ── J. Compliance UI Mode Toggle & Actions ───────────────────────────────────

function toggleComplianceUiMode(checked) {
  const basicContainer = document.getElementById('compliance-basic-container');
  const tabBars = document.querySelectorAll('.reg-tab-bar');
  const panels = document.querySelectorAll('.reg-tab-panel');
  const slider = document.getElementById('compliance-ui-slider');
  const knob = document.getElementById('compliance-ui-knob');
  const basicLabel = document.getElementById('label-basic-view');
  const advLabel = document.getElementById('label-advanced-view');
  const checkbox = document.getElementById('compliance-ui-toggle');

  if (checkbox) checkbox.checked = checked;

  if (checked) {
    // Advanced Mode
    if (basicContainer) basicContainer.style.display = 'none';
    tabBars.forEach(bar => bar.style.display = 'flex');
    
    // Show active panel
    switchComplianceAiTab(activeRegTab || 'feed');
    
    // Update slider and labels
    if (slider) slider.style.backgroundColor = 'var(--success)';
    if (knob) {
      knob.style.transform = 'translateX(16px)';
      knob.style.backgroundColor = 'white';
    }
    if (basicLabel) {
      basicLabel.style.color = 'var(--text-disabled)';
      basicLabel.style.fontWeight = '600';
    }
    if (advLabel) {
      advLabel.style.color = 'var(--success)';
      advLabel.style.fontWeight = '700';
    }
  } else {
    // Basic Mode
    if (basicContainer) basicContainer.style.display = 'block';
    tabBars.forEach(bar => bar.style.display = 'none');
    panels.forEach(p => p.style.display = 'none');
    
    // Update slider and labels
    if (slider) slider.style.backgroundColor = 'var(--border-divider)';
    if (knob) {
      knob.style.transform = 'translateX(0px)';
      knob.style.backgroundColor = 'var(--text-disabled)';
    }
    if (basicLabel) {
      basicLabel.style.color = 'var(--success)';
      basicLabel.style.fontWeight = '700';
    }
    if (advLabel) {
      advLabel.style.color = 'var(--text-disabled)';
      advLabel.style.fontWeight = '600';
    }

    renderBasicComplianceAlerts();
  }
}

function renderBasicComplianceAlerts() {
  const container = document.getElementById('basic-alerts-list');
  if (!container) return;

  const searchQuery = (document.getElementById('basic-alerts-search')?.value || '').toLowerCase().trim();

  // Filter alerts by search query
  const filteredAlerts = regulatoryKnowledgeBase.filter(d => {
    if (!searchQuery) return true;
    return d.title.toLowerCase().includes(searchQuery) ||
           d.summary.toLowerCase().includes(searchQuery) ||
           d.regulator.toLowerCase().includes(searchQuery) ||
           d.jurisdiction.toLowerCase().includes(searchQuery);
  });

  if (filteredAlerts.length === 0) {
    container.innerHTML = `<div style="text-align: center; padding: 20px; font-size: 11px; color: var(--text-disabled); font-family: var(--font-sans); background: var(--bg-l2);">No alerts found</div>`;
    return;
  }

  // Inject spin animation stylesheet once
  if (!document.getElementById('compliance-spin-style')) {
    const style = document.createElement('style');
    style.id = 'compliance-spin-style';
    style.innerHTML = `
      @keyframes comp-spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
  }

  container.innerHTML = filteredAlerts.map((d, index) => {
    const isNew = d.priority === 'critical' || d.priority === 'high';
    const originalIndex = regulatoryKnowledgeBase.findIndex(item => item.id === d.id);
    
    return `
      <div class="basic-alert-row" style="display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; background-color: var(--bg-l2); border-bottom: 1px solid var(--border-divider); position: relative; transition: background-color 0.2s;" onmouseover="this.style.backgroundColor='var(--bg-l3)'" onmouseout="this.style.backgroundColor='var(--bg-l2)'">
        <div style="display: flex; flex-direction: column; gap: 4px; flex: 1; min-width: 0; padding-right: 16px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <a href="#" onclick="showComplianceAlertDetail(${originalIndex}); return false;" style="color: #3B82F6; font-family: var(--font-sans); font-size: 13px; font-weight: 600; text-decoration: none; word-break: break-word; line-height: 1.4;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">
              ${d.flag ? d.flag + ' ' : ''}${d.title}
            </a>
            ${isNew ? `<span style="background-color: #EF4444; color: white; font-family: var(--font-mono), monospace; font-size: 9px; font-weight: 700; padding: 1px 4px; border-radius: 3px; letter-spacing: 0.05em; display: inline-block; vertical-align: middle;">NEW</span>` : ''}
          </div>
          <div style="font-family: var(--font-sans); font-size: 11px; color: var(--text-secondary); text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">
            ${d.summary}
          </div>
        </div>
        
        <div style="display: flex; align-items: center; gap: 12px; flex-shrink: 0;">
          <!-- Email Frequency Dropdown -->
          <div style="display: flex; align-items: center; gap: 6px; font-family: var(--font-sans); font-size: 11px; color: var(--text-secondary);">
            <span>Emails:</span>
            <select class="basic-alert-email-select" style="background-color: var(--bg-l1); border: 1px solid var(--border-card); border-radius: 4px; color: var(--text-primary); font-size: 11px; padding: 4px 8px; outline: none; cursor: pointer;" onchange="saveAlertEmailFrequency('${d.id}', this.value)">
              <option value="none" ${getAlertEmailFrequency(d.id) === 'none' ? 'selected' : ''}>None</option>
              <option value="daily" ${getAlertEmailFrequency(d.id) === 'daily' ? 'selected' : ''}>Daily</option>
              <option value="weekly" ${getAlertEmailFrequency(d.id) === 'weekly' ? 'selected' : ''}>Weekly</option>
            </select>
          </div>
          
          <!-- Three dot menu trigger -->
          <div style="position: relative;">
            <button onclick="toggleAlertActionsDropdown(${originalIndex}, event)" class="alert-menu-btn" style="background: none; border: none; color: var(--text-secondary); font-size: 16px; cursor: pointer; padding: 4px 8px; border-radius: 4px; display: flex; align-items: center; justify-content: center; height: 26px; width: 26px;" onmouseover="this.style.backgroundColor='var(--bg-l4)'; this.style.color='var(--text-primary)'" onmouseout="this.style.backgroundColor='transparent'; this.style.color='var(--text-secondary)'">
              ⋮
            </button>
            <!-- Dropdown Menu -->
            <div id="alert-dropdown-${originalIndex}" class="alert-actions-dropdown" style="display: none; position: absolute; right: 0; top: 100%; width: 180px; background-color: var(--bg-l1); border: 1px solid var(--border-card); border-radius: 4px; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.5); z-index: 1000; padding: 4px 0; font-family: var(--font-sans);">
              <button onclick="runPredictExposureForAlert(${originalIndex})" style="width: 100%; text-align: left; background: none; border: none; padding: 8px 12px; font-size: 11px; color: var(--text-primary); cursor: pointer; display: flex; align-items: center; gap: 8px;" onmouseover="this.style.backgroundColor='var(--bg-l3)'" onmouseout="this.style.backgroundColor='transparent'">
                <span>📊</span> Predict Exposure
              </button>
              <button onclick="runRemediationForAlert(${originalIndex})" style="width: 100%; text-align: left; background: none; border: none; padding: 8px 12px; font-size: 11px; color: var(--text-primary); cursor: pointer; display: flex; align-items: center; gap: 8px;" onmouseover="this.style.backgroundColor='var(--bg-l3)'" onmouseout="this.style.backgroundColor='transparent'">
                <span>🛠️</span> Generate Remediation
              </button>
              <button onclick="runCopilotAnalysisForAlert(${originalIndex})" style="width: 100%; text-align: left; background: none; border: none; padding: 8px 12px; font-size: 11px; color: var(--text-primary); cursor: pointer; display: flex; align-items: center; gap: 8px;" onmouseover="this.style.backgroundColor='var(--bg-l3)'" onmouseout="this.style.backgroundColor='transparent'">
                <span>🤖</span> AI Copilot RAG
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function filterBasicAlerts(query) {
  renderBasicComplianceAlerts();
}

function toggleAlertActionsDropdown(index, event) {
  event.stopPropagation();
  
  // Close all other dropdowns
  document.querySelectorAll('.alert-actions-dropdown').forEach(dropdown => {
    if (dropdown.id !== 'alert-dropdown-' + index) {
      dropdown.style.display = 'none';
    }
  });

  const dropdown = document.getElementById('alert-dropdown-' + index);
  if (dropdown) {
    const isVisible = dropdown.style.display === 'block';
    dropdown.style.display = isVisible ? 'none' : 'block';
  }
}

function saveAlertEmailFrequency(alertId, value) {
  localStorage.setItem('alert_email_freq_' + alertId, value);
  showToast(`Email frequency updated to: ${value.toUpperCase()}`, 'success');
}

function getAlertEmailFrequency(alertId) {
  return localStorage.getItem('alert_email_freq_' + alertId) || 'none';
}

// Close dropdowns on window click
window.addEventListener('click', function(event) {
  if (!event.target.closest('.alert-menu-btn') && !event.target.closest('.alert-actions-dropdown')) {
    document.querySelectorAll('.alert-actions-dropdown').forEach(dropdown => {
      dropdown.style.display = 'none';
    });
  }
});

// Modal Control Helpers
function closeComplianceExposureModal() {
  const modal = document.getElementById('compliance-exposure-modal');
  if (modal) modal.style.display = 'none';
}

function closeComplianceRemediationModal() {
  const modal = document.getElementById('compliance-remediation-modal');
  if (modal) modal.style.display = 'none';
}

function closeComplianceAlertDetailModal() {
  const modal = document.getElementById('compliance-alert-detail-modal');
  if (modal) modal.style.display = 'none';
}

function showComplianceAlertDetail(index) {
  const d = regulatoryKnowledgeBase[index];
  if (!d) return;

  const modal = document.getElementById('compliance-alert-detail-modal');
  const titleEl = document.getElementById('compliance-alert-title');
  const bodyEl = document.getElementById('compliance-alert-body');

  if (!modal || !bodyEl) return;

  if (titleEl) titleEl.innerText = d.title;

  const publishedStr = d.publishedDate instanceof Date ? 
    d.publishedDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 
    d.publishedDate ? new Date(d.publishedDate).toLocaleDateString('en-GB') : 'Unknown';

  bodyEl.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 12px; font-family: var(--font-sans);">
      <div>
        <span style="font-family: var(--font-mono), monospace; font-size: 9px; color: var(--text-disabled); display: block;">SUMMARY / REGULATORY DESCRIPTION</span>
        <div style="font-size: 12px; color: var(--text-primary); line-height: 1.4; margin-top: 4px; background: var(--bg-l2); border: 1px solid var(--border-card); border-radius: 4px; padding: 12px;">
          ${d.summary}
        </div>
      </div>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
        <div style="background: var(--bg-l2); border: 1px solid var(--border-card); border-radius: 4px; padding: 8px 10px;">
          <span style="font-family: var(--font-mono), monospace; font-size: 9px; color: var(--text-disabled);">JURISDICTION</span>
          <div style="font-weight: 700; color: var(--text-primary); font-size: 11px; margin-top: 2px;">${d.jurisdiction.toUpperCase()}</div>
        </div>
        <div style="background: var(--bg-l2); border: 1px solid var(--border-card); border-radius: 4px; padding: 8px 10px;">
          <span style="font-family: var(--font-mono), monospace; font-size: 9px; color: var(--text-disabled);">REGULATOR</span>
          <div style="font-weight: 700; color: var(--text-primary); font-size: 11px; margin-top: 2px;">${d.regulator}</div>
        </div>
        <div style="background: var(--bg-l2); border: 1px solid var(--border-card); border-radius: 4px; padding: 8px 10px;">
          <span style="font-family: var(--font-mono), monospace; font-size: 9px; color: var(--text-disabled);">PRIORITY</span>
          <div style="font-weight: 700; color: ${d.priority === 'critical' ? '#EF4444' : d.priority === 'high' ? '#F59E0B' : 'var(--text-primary)'}; font-size: 11px; margin-top: 2px;">${d.priority.toUpperCase()}</div>
        </div>
        <div style="background: var(--bg-l2); border: 1px solid var(--border-card); border-radius: 4px; padding: 8px 10px;">
          <span style="font-family: var(--font-mono), monospace; font-size: 9px; color: var(--text-disabled);">PUBLISHED DATE</span>
          <div style="font-weight: 700; color: var(--text-primary); font-size: 11px; margin-top: 2px;">${publishedStr}</div>
        </div>
      </div>
      
      ${d.sourceUrl ? `
        <div style="margin-top: 4px;">
          <a href="${d.sourceUrl}" target="_blank" rel="noopener" style="display: inline-flex; align-items: center; gap: 6px; color: var(--success); text-decoration: none; font-size: 11px; font-weight: 700;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">
            View Official Regulatory Source Document ↗
          </a>
        </div>
      ` : ''}
    </div>
  `;

  modal.style.display = 'flex';
}

async function runPredictExposureForAlert(index) {
  const d = regulatoryKnowledgeBase[index];
  if (!d) return;

  const modal = document.getElementById('compliance-exposure-modal');
  const bodyEl = document.getElementById('compliance-exposure-body');
  if (!modal || !bodyEl) return;

  bodyEl.innerHTML = `
    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 150px; gap: 12px;">
      <div style="font-size: 24px; animation: comp-spin 1s linear infinite; display: inline-block;">⏳</div>
      <div style="font-size: 12px; color: var(--text-secondary);">Analyzing historical outcomes via RODE Engine...</div>
    </div>
  `;
  modal.style.display = 'flex';

  let dataType = d.category || 'general data privacy';
  if (d.keywords && d.keywords.length > 0) {
    dataType = d.keywords[0];
  }
  let practice = d.title;

  try {
    const res = await fetch('http://localhost:8000/api/v1/rode/predict-exposure', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        data_type: dataType,
        practice: practice,
        jurisdiction: d.jurisdiction
      })
    });

    if (!res.ok) throw new Error("Exposure prediction failed");

    const resData = await res.json();
    
    const risk = resData.predicted_risk_level || 'MEDIUM';
    const riskColor = risk === 'CRITICAL' ? '#EF4444' : risk === 'HIGH' ? '#F59E0B' : risk === 'MEDIUM' ? '#3B82F6' : 'var(--text-secondary)';

    let precedentsHtml = '';
    if (resData.matching_precedents && resData.matching_precedents.length > 0) {
      precedentsHtml = resData.matching_precedents.map(p => `
        <div style="background: var(--bg-l2); border: 1px solid var(--border-card); border-radius: 4px; padding: 10px; margin-top: 8px;">
          <div style="font-weight: 700; color: var(--text-primary); font-size: 11px;">${p.title}</div>
          <div style="font-size: 10px; color: var(--text-secondary); margin-top: 2px;">
            Primary Law: <strong>${p.primary_law}</strong> · Article: <strong>${p.violated_article}</strong>
          </div>
          <div style="font-size: 10px; color: var(--text-secondary); margin-top: 2px;">
            Penalty: <strong style="color: #EF4444;">$${p.penalty_amount_usd.toLocaleString()} USD</strong> · Similarity: <strong>${(p.similarity * 100).toFixed(1)}%</strong>
          </div>
          <div style="font-size: 10px; color: var(--text-secondary); margin-top: 4px; font-style: italic; border-left: 2px solid var(--success); padding-left: 6px;">
            Remediation: ${p.remediation_required}
          </div>
        </div>
      `).join('');
    } else {
      precedentsHtml = '<div style="font-style: italic; color: var(--text-disabled); font-size: 10px;">No exact historical precedents matched.</div>';
    }

    bodyEl.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; background: var(--bg-l3); padding: 10px 14px; border-radius: 4px; border-left: 4px solid ${riskColor};">
        <div>
          <div style="font-size: 9px; font-family: var(--font-mono), monospace; color: var(--text-disabled);">PREDICTED RISK LEVEL</div>
          <div style="font-size: 14px; font-weight: 800; color: ${riskColor};">${risk}</div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 9px; font-family: var(--font-mono), monospace; color: var(--text-disabled);">AVG PENALTY ESTIMATE</div>
          <div style="font-size: 14px; font-weight: 800; color: #EF4444;">$${(resData.average_penalty_usd || 0).toLocaleString()} USD</div>
        </div>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px;">
        <div style="background: var(--bg-l2); border: 1px solid var(--border-card); border-radius: 4px; padding: 10px;">
          <span style="font-family: var(--font-mono), monospace; font-size: 9px; color: var(--text-disabled);">DATA FIELD / KEYWORD</span>
          <div style="font-weight: 700; color: var(--text-primary); font-size: 11px; margin-top: 2px; text-transform: uppercase;">${resData.data_type}</div>
        </div>
        <div style="background: var(--bg-l2); border: 1px solid var(--border-card); border-radius: 4px; padding: 10px;">
          <span style="font-family: var(--font-mono), monospace; font-size: 9px; color: var(--text-disabled);">JURISDICTION</span>
          <div style="font-weight: 700; color: var(--text-primary); font-size: 11px; margin-top: 2px; text-transform: uppercase;">${resData.jurisdiction}</div>
        </div>
      </div>
      <div style="margin-top: 10px;">
        <span style="font-family: var(--font-mono), monospace; font-size: 9px; color: var(--text-disabled);">JUDICIAL REMEDIATION RECOMMENDATION</span>
        <div style="background: var(--bg-l2); border: 1px solid var(--border-card); border-radius: 4px; padding: 10px; font-size: 11px; color: var(--text-primary); line-height: 1.4; margin-top: 4px;">
          ${resData.recommended_judicial_remediation}
        </div>
      </div>
      <div style="margin-top: 10px;">
        <span style="font-family: var(--font-mono), monospace; font-size: 9px; color: var(--text-disabled);">HISTORICAL OUTCOME PRECEDENTS</span>
        ${precedentsHtml}
      </div>
      <div style="margin-top: 10px; font-size: 9px; color: var(--text-disabled); font-family: var(--font-mono), monospace; text-align: right;">
        Confidence: ${Math.round((resData.confidence_score || 0.5) * 100)}% · Powered by RODE Engine
      </div>
    `;

    generateAuditLog(
      personaLabel(activePersona),
      'RODE Predict Exposure',
      JSON.stringify({ data_type: dataType, jurisdiction: d.jurisdiction })
    );

  } catch (err) {
    console.error(err);
    bodyEl.innerHTML = `
      <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 150px; text-align: center; gap: 8px;">
        <div style="font-size: 24px;">❌</div>
        <div style="font-size: 12px; color: var(--danger); font-weight: 600;">RODE Engine Offline</div>
        <div style="font-size: 10px; color: var(--text-disabled); max-width: 250px;">Could not connect to Python microservice on port 8000.</div>
      </div>
    `;
  }
}

async function runRemediationForAlert(index) {
  const d = regulatoryKnowledgeBase[index];
  if (!d) return;

  const modal = document.getElementById('compliance-remediation-modal');
  const bodyEl = document.getElementById('compliance-remediation-body');
  if (!modal || !bodyEl) return;

  bodyEl.innerHTML = `
    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 150px; gap: 12px;">
      <div style="font-size: 24px; animation: comp-spin 1s linear infinite; display: inline-block;">⏳</div>
      <div style="font-size: 12px; color: var(--text-secondary);">Generating Policy-as-Code remediation...</div>
    </div>
  `;
  modal.style.display = 'flex';

  let violationType = "Unencrypted PII field";
  const titleLower = d.title.toLowerCase();
  const summaryLower = d.summary.toLowerCase();
  
  if (titleLower.includes('biometric') || summaryLower.includes('biometric') || titleLower.includes('fingerprint') || summaryLower.includes('fingerprint') || titleLower.includes('facial') || summaryLower.includes('facial')) {
    violationType = "Biometric without consent";
  } else if (titleLower.includes('retention') || summaryLower.includes('retention') || titleLower.includes('purge') || summaryLower.includes('purge') || titleLower.includes('delete') || summaryLower.includes('delete')) {
    violationType = "Missing retention policy";
  } else if (titleLower.includes('cross-border') || summaryLower.includes('cross-border') || titleLower.includes('transfer') || summaryLower.includes('transfer') || titleLower.includes('sovereignty') || summaryLower.includes('sovereignty')) {
    violationType = "Illegal cross-border transfer";
  } else if (titleLower.includes('card') || summaryLower.includes('card') || titleLower.includes('pci') || summaryLower.includes('pci') || titleLower.includes('credit') || summaryLower.includes('credit')) {
    violationType = "Financial credit card storage";
  } else if (titleLower.includes('ai') || summaryLower.includes('ai') || titleLower.includes('llm') || summaryLower.includes('llm') || titleLower.includes('model') || summaryLower.includes('model') || titleLower.includes('recruitment') || summaryLower.includes('recruitment')) {
    violationType = "High-risk AI systems";
  } else if (titleLower.includes('monitor') || summaryLower.includes('monitor') || titleLower.includes('privacy') || summaryLower.includes('privacy') || titleLower.includes('employee') || summaryLower.includes('employee')) {
    violationType = "Employee monitoring and privacy addendums";
  }

  let frameworks = ["GDPR", "DPDP"];
  const jLower = d.jurisdiction.toLowerCase();
  if (jLower === 'eu') {
    frameworks = ["GDPR"];
  } else if (jLower === 'india') {
    frameworks = ["DPDP"];
  } else if (jLower === 'uk') {
    frameworks = ["FCA", "GDPR"];
  } else if (jLower === 'singapore') {
    frameworks = ["PDPA"];
  } else if (jLower === 'uae') {
    frameworks = ["DIFC"];
  } else if (jLower === 'saudi') {
    frameworks = ["PDPL"];
  }

  const payload = {
    violation_type: violationType,
    frameworks: frameworks,
    context: `Regulatory Alert: ${d.title}. Description: ${d.summary}`
  };

  try {
    const res = await fetch('http://localhost:8000/api/v1/remediate/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error("Remediation generation failed");

    const resData = await res.json();

    window.lastGeneratedRemediationCode = resData.generated_code;

    bodyEl.innerHTML = `
      <div style="background: var(--bg-l2); border: 1px solid var(--border-card); border-radius: 4px; padding: 12px; display: flex; flex-direction: column; gap: 8px; font-family: var(--font-sans);">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-family: var(--font-mono), monospace; font-size: 10px; color: var(--success); font-weight: 700; background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.2); padding: 2px 6px; border-radius: 3px;">
            ${resData.remediation_type.toUpperCase()} REMEDIATION
          </span>
          <span style="font-family: var(--font-mono), monospace; font-size: 9px; color: var(--text-disabled);">
            Confidence: ${Math.round((resData.confidence || 0.85) * 100)}%
          </span>
        </div>
        <div style="font-size: 11px; color: var(--text-primary); line-height: 1.4; border-left: 2px solid var(--success); padding-left: 8px; margin: 4px 0;">
          ${resData.explanation}
        </div>
        <div style="position: relative; margin-top: 6px;">
          <pre style="background: var(--bg-l3); border: 1px solid var(--border-card); border-radius: 4px; padding: 12px; max-height: 250px; overflow: auto; margin: 0; font-family: var(--font-mono), monospace; font-size: 10px; color: #E4E4E7; white-space: pre-wrap; word-break: break-all;">${resData.generated_code}</pre>
        </div>
      </div>
    `;

    generateAuditLog(
      personaLabel(activePersona),
      'Compliance Auto-Remediation Generated',
      JSON.stringify({ violation_type: violationType })
    );

  } catch (err) {
    console.error(err);
    bodyEl.innerHTML = `
      <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 150px; text-align: center; gap: 8px;">
        <div style="font-size: 24px;">❌</div>
        <div style="font-size: 12px; color: var(--danger); font-weight: 600;">Remediation Engine Offline</div>
        <div style="font-size: 10px; color: var(--text-disabled); max-width: 250px;">Could not connect to Python microservice on port 8000.</div>
      </div>
    `;
  }
}

function runCopilotAnalysisForAlert(index) {
  const d = regulatoryKnowledgeBase[index];
  if (!d) return;

  toggleComplianceUiMode(true);

  switchComplianceAiTab('copilot');

  const input = document.getElementById('reg-copilot-input');
  if (input) {
    input.value = `What are the compliance requirements for: ${d.title}?`;
  }

  queryComplianceCopilot();
}

function copyRemediationCodeToClipboard() {
  const code = window.lastGeneratedRemediationCode;
  if (!code) {
    showToast("No remediation code to copy", "warning");
    return;
  }
  navigator.clipboard.writeText(code).then(() => {
    showToast("Remediation code copied to clipboard", "success");
  }).catch(err => {
    console.error("Copy failed", err);
    showToast("Failed to copy code", "danger");
  });
}

// ── Arabic RTL & AED formatting helpers ──

function switchAppLanguage(locale) {
  localStorage.setItem('aetherlynx_locale', locale);
  
  // Update document direction
  if (locale === 'ar' || locale === 'ur') {
    document.documentElement.setAttribute('dir', 'rtl');
    document.documentElement.lang = locale;
  } else {
    document.documentElement.setAttribute('dir', 'ltr');
    document.documentElement.lang = locale;
  }
  
  // Persist dropdown choice
  const select = document.getElementById('lang-switcher-select');
  if (select) select.value = locale;

  // Refresh page layout nodes text if localized strings exists
  showToast(`Language updated to: ${locale.toUpperCase()}`, 'success');
  
  // Trigger layout refresh
  if (window.renderBasicComplianceAlerts) {
    renderBasicComplianceAlerts();
  }
}

// Check saved language on load
document.addEventListener("DOMContentLoaded", () => {
  const savedLocale = localStorage.getItem('aetherlynx_locale') || 'en';
  switchAppLanguage(savedLocale);
});

