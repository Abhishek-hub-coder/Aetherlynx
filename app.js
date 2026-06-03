/* ==========================================================================
   AetherLynx Client Application Logic
   SAP Concur HCM Dark Enterprise Edition
   ========================================================================== */

// --- Global Application State ---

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
  twin: "Company Digital Twin Graph",
  ledger: "Corporate Operations Ledger",
  whatsapp: "WhatsApp Conversational Simulator",
  "org-chart": "Org Chart & Reporting Hierarchy",
  unauthorized: "Access Denied"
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

// Prepopulated Ramp-style policies
let configuredPolicies = [
  {
    id: "POL-001",
    category: "Meals & Entertainment",
    threshold: 1500,
    department: "All",
    action: "Flag for review",
    channel: "WhatsApp",
    sla: 24,
    active: true
  },
  {
    id: "POL-002",
    category: "Travel & Lodging",
    threshold: 2500,
    department: "Sales",
    action: "Auto-approve",
    channel: "Slack",
    sla: 12,
    active: true
  },
  {
    id: "POL-003",
    category: "SaaS & Utilities",
    threshold: 50000,
    department: "Engineering",
    action: "Auto-approve",
    channel: "Email",
    sla: 48,
    active: true
  }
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
    
    changePersona(activePersona);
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
      else if (key === 't') { e.preventDefault(); switchView('twin'); }
      else if (key === 'l') { e.preventDefault(); switchView('ledger'); }
      else if (key === 's') { e.preventDefault(); switchView('whatsapp'); }
      else if (key === 'p') { e.preventDefault(); switchView('policy'); }
      else if (key === 'o') { e.preventDefault(); switchView('org-chart'); }
      else if (key === 'r') { e.preventDefault(); switchView('rewards'); }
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
      else if (key === 't') { switchView('twin'); }
      else if (key === 'l') { switchView('ledger'); }
      else if (key === 's') { switchView('whatsapp'); }
      else if (key === 'p') { switchView('policy'); }
      else if (key === 'o') { switchView('org-chart'); }
      else if (key === 'r') { switchView('rewards'); }
    }
  });
});

// Switch Sidebar Views (Replaced toasts with Breadcrumbs trail)
function switchView(viewName) {
  // Enforce actor-based entitlements limits
  if (activePersona === 'employee') {
    if (viewName !== 'dashboard' && viewName !== 'whatsapp' && viewName !== 'unauthorized') {
      viewName = 'unauthorized';
    }
  } else if (activePersona === 'hr') {
    if (viewName === 'cfo' || viewName === 'policy') {
      viewName = 'unauthorized';
    }
  } else if (activePersona === 'director' || activePersona === 'manager') {
    if (viewName === 'cfo' || viewName === 'policy' || viewName === 'compliance' || viewName === 'approvals') {
      viewName = 'unauthorized';
    }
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
  } else if (viewName === "rewards") {
    renderRewardsLedger();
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

  const visibleApprovals = approvalQueue.filter(appr => {
    if (activePersona === 'superadmin') {
      return true;
    }
    if (activePersona === 'hr') {
      return appr.type === "Leave Request" || appr.type === "Appraisal Calibration" || appr.department === "HR" || appr.department === "Human Resources" || appr.department === "Operations";
    }
    if (activePersona === 'director') {
      return appr.department === "Engineering" || appr.department === "DevOps";
    }
    if (activePersona === 'manager') {
      return appr.department === "Marketing" || appr.department === "Sales";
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
      const badgeClass = exp.status === "FLAGGED" ? "badge-danger" : "badge-warning";
      const badgeBg = exp.status === "FLAGGED" ? "rgba(239, 68, 68, 0.15)" : "rgba(245, 158, 11, 0.15)";
      const badgeColor = exp.status === "FLAGGED" ? "var(--danger)" : "var(--warning)";
      const badgeBorder = exp.status === "FLAGGED" ? "rgba(239, 68, 68, 0.3)" : "rgba(245, 158, 11, 0.3)";
      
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
      
      if (lv.leaveType === "CASUAL") {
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
          <span class="badge" style="background-color: ${badgeBg}; color: ${badgeColor}; border: 1px solid ${badgeBorder}; font-size: 9px; font-weight: 700; padding: 2px 6px; border-radius: 2px; text-transform: uppercase; margin-left: 0; min-width: 60px; text-align: center;">${lv.leaveType}</span>
          <span style="font-size: 13px; color: var(--text-primary); font-weight: 500; min-width: 100px;">${lv.employeeName}</span>
          <span style="font-family: var(--font-mono); font-size: 12px; color: var(--text-secondary);">${lv.dates}</span>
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
      const badgeBg = "rgba(245, 158, 11, 0.15)";
      const badgeColor = "var(--warning)";
      const badgeBorder = "rgba(245, 158, 11, 0.3)";

      const row = document.createElement("div");
      row.style.display = "flex";
      row.style.justifyContent = "space-between";
      row.style.alignItems = "center";
      row.style.padding = "12px 0";
      row.style.borderBottom = "0.5px solid rgba(255, 255, 255, 0.06)";
      
      row.innerHTML = `
        <div style="display: flex; align-items: center; gap: 16px;">
          <span class="badge" style="background-color: ${badgeBg}; color: ${badgeColor}; border: 1px solid ${badgeBorder}; font-size: 9px; font-weight: 700; padding: 2px 6px; border-radius: 2px; text-transform: uppercase; margin-left: 0; min-width: 60px; text-align: center;">CALIBRATE</span>
          <span style="font-size: 13px; color: var(--text-primary); font-weight: 500; min-width: 100px;">${apr.employeeName}</span>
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
    personaLabel(activePersona),
    `Approved ${item.type} for ${item.employeeName}`,
    `ID: ${item.id} | Status -> Approved`
  );

  showToast(`Approved ${item.type} for ${item.employeeName}.`, "success");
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


// --- Employee Lifecycle Directory Table Rendering with RBAC & Pagination ---
let employeePage = 1;
const employeeRowsPerPage = 25;

function changeEmployeePage(page) {
  employeePage = page;
  renderEmployeesTable();
}

function getVisibleEmployeesForPersona(persona) {
  if (persona === 'superadmin' || persona === 'hr') {
    return employeesList;
  } else if (persona === 'director') {
    return employeesList.filter(e => e.department === 'Engineering');
  } else if (persona === 'manager') {
    const reports = new Set();
    const queue = ["EMP-112"];
    while (queue.length > 0) {
      const currentId = queue.shift();
      const directReports = employeesList.filter(e => e.managerId === currentId);
      directReports.forEach(r => {
        if (!reports.has(r)) {
          reports.add(r);
          queue.push(r.id);
        }
      });
    }
    const managerSelf = employeesList.find(e => e.id === "EMP-112");
    if (managerSelf) reports.add(managerSelf);
    return Array.from(reports);
  } else if (persona === 'employee') {
    const self = employeesList.find(e => e.id === 'AL-003');
    const list = [];
    if (self) {
      list.push(self);
      let current = self;
      while (current && current.managerId) {
        const mgr = employeesList.find(e => e.id === current.managerId);
        if (mgr) {
          list.push(mgr);
          current = mgr;
        } else {
          break;
        }
      }
    }
    return list;
  }
  return [];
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

    if (activePersona === 'superadmin') {
      showEmail = true;
      showSalary = true;
    } else if (activePersona === 'hr') {
      showEmail = true;
      showSalary = true;
      maskSalary = true;
    } else if (activePersona === 'director') {
      if (emp.department === 'Engineering') {
        showEmail = true;
        showSalary = true;
      }
    } else if (activePersona === 'manager') {
      const selfId = getActiveEmployeeId();
      const isReport = checkIsReport(selfId, emp.id);
      if (isReport || emp.id === selfId) {
        showEmail = true;
        showSalary = true;
      }
    } else if (activePersona === 'employee') {
      const selfId = getActiveEmployeeId();
      if (emp.id === selfId) {
        showEmail = true;
        showSalary = true;
      }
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

  const pendingLeaves = leaveRequests.filter(lv => lv.status === "Pending");
  
  const badge = document.getElementById("pending-leaves-count");
  if (badge) {
    badge.innerText = pendingLeaves.length;
    badge.style.display = pendingLeaves.length === 0 ? "none" : "inline-flex";
  }

  if (pendingLeaves.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-disabled);padding:24px;">No pending leave requests found.</td></tr>`;
    return;
  }

  pendingLeaves.forEach(lv => {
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

  const filtered = activeExpenses.filter(exp => {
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
function initializeDailyBriefing() {
  const display = document.getElementById("briefing-content");
  if (!display) return;
  
  let payrollVal = "₹26,80,000";
  let filingText = "TDS filing (Form 24Q) is due in 48 hours";
  
  if (activeEntity === 'uk_ltd') {
    payrollVal = "£26,800";
    filingText = "PAYE Income Tax Filing is due in 48 hours";
  }
  
  const text = `GOOD MORNING, SIDDHARTH A.\n\n• 2 approvals require human attention.\n• June payroll is forecast at ${payrollVal} (processed in 3d).\n• Travel claims led to an 18% increase in Marketing spend.\n• Attrition risk index flagged on 1 critical headcount (Aditya Verma).\n• ${filingText}.`;
  
  let index = 0;
  display.innerHTML = "";
  const timer = setInterval(() => {
    if (index < text.length) {
      display.innerHTML += text[index];
      index++;
      display.scrollTop = display.scrollHeight;
    } else {
      clearInterval(timer);
    }
  }, 15);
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

// 2. Swapper for Legal Entities (Delhi Pvt Ltd, Mumbai LLP, London UK Ltd)
function changeEntity(val) {
  activeEntity = val;
  
  // Set UI labels
  let entityLabel = "India Pvt Ltd (Delhi HQ)";
  if (val === 'india_llp') entityLabel = "India LLP (Mumbai Branch)";
  if (val === 'uk_ltd') entityLabel = "UK Ltd (London Subsidiary)";
  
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
function changePersona(val) {
  activePersona = val;
  showToast(`Switched active profile to: ${personaLabel(val)}`, "neutral");
  
  // Set persona class on body for CSS styling visibility while preserving other classes (like light-mode)
  Array.from(document.body.classList).forEach(cls => {
    if (cls.startsWith("persona-")) {
      document.body.classList.remove(cls);
    }
  });
  document.body.classList.add(`persona-${val}`);
  
  // Toggle avatar name SA / AK / PP / NG / AV
  const avatarUser = document.getElementById("avatar-user");
  if (avatarUser) {
    if (val === 'superadmin') avatarUser.innerText = "SA";
    else if (val === 'hr') avatarUser.innerText = "AK";
    else if (val === 'director') avatarUser.innerText = "PP";
    else if (val === 'manager') avatarUser.innerText = "NG";
    else avatarUser.innerText = "AV";
  }
  
  // Switch to proper dashboard view or redirect if restricted
  const execDashboard = document.getElementById("executive-dashboard-contents");
  const empDashboard = document.getElementById("employee-dashboard-contents");
  
  if (val === 'employee') {
    if (execDashboard) execDashboard.classList.add("hidden");
    if (empDashboard) empDashboard.classList.remove("hidden");
    switchView('dashboard');
  } else {
    if (execDashboard) execDashboard.classList.remove("hidden");
    if (empDashboard) empDashboard.classList.add("hidden");
    
    // Redirect restricted actors if in restricted administrative view
    const currentActiveView = document.querySelector(".view-panel.active");
    if (val === 'hr') {
      if (currentActiveView && (currentActiveView.id === 'cfo-view' || currentActiveView.id === 'policy-view')) {
        switchView('dashboard');
      }
    } else if (val === 'director' || val === 'manager') {
      if (currentActiveView && (currentActiveView.id === 'cfo-view' || currentActiveView.id === 'policy-view' || currentActiveView.id === 'compliance-view')) {
        switchView('dashboard');
      }
    }
  }

  // Sidebar link visibility configurations
  const hiddenButtonsMap = {
    hr: ['btn-cfo', 'btn-policy'],
    director: ['btn-cfo', 'btn-policy', 'btn-compliance'],
    manager: ['btn-cfo', 'btn-policy', 'btn-compliance']
  };

  document.querySelectorAll(".nav-item").forEach(item => {
    if (val === 'employee') {
      if (item.id === 'btn-dashboard' || item.id === 'btn-rewards' || item.id === 'btn-whatsapp') {
        item.style.display = "flex";
      } else {
        item.style.display = "none";
      }
    } else {
      const hiddenIds = hiddenButtonsMap[val] || [];
      if (hiddenIds.includes(item.id)) {
        item.style.display = "none";
      } else {
        item.style.display = "flex";
      }
    }
  });

  // Log SOC2 audit event
  generateAuditLog(
    personaLabel(val),
    "Actor Context Swap Request",
    JSON.stringify({ activePersona: val })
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
  recalculateDashboardStats();
  
  // Refresh rewards view
  if (typeof renderRewardsCatalog === 'function') renderRewardsCatalog();
  if (typeof renderRewardsLedger === 'function') renderRewardsLedger();
  
  // Toggle Award Points button for managers / admins
  const awardBtn = document.getElementById("btn-award-points");
  if (awardBtn) {
    awardBtn.style.display = val === 'employee' ? 'none' : 'inline-block';
  }
  
  // Toggle AI Compliance Report Generator for compliance folks (superadmin and hr)
  const complianceGenCard = document.getElementById("compliance-ai-generator-card");
  if (complianceGenCard) {
    if (val === 'superadmin' || val === 'hr') {
      complianceGenCard.style.display = "block";
    } else {
      complianceGenCard.style.display = "none";
    }
  }
  
  if (val === 'hr' || val === 'employee') {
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
}

function personaLabel(val) {
  if (val === 'superadmin') return "Siddharth A. (Super Admin)";
  if (val === 'hr') return "Amit Kumar (HR Admin)";
  if (val === 'director') return "Priya Patel (Engineering Director)";
  if (val === 'manager') return "Neha Gupta (Marketing Manager)";
  if (val === 'employee') return "Aditya Verma (Employee)";
  return val;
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

function generateAuditLog(actor, action, diff) {
  const eventId = `EV-${Math.floor(1000 + Math.random() * 9000)}`;
  const timestamp = new Date().toISOString().replace("T", " ").substring(0, 19);
  const ip = "192.168.1.45";
  
  // Previous entry signature chaining to simulate a tamper-evident blockchain
  const prevSignature = immutableAuditLogs.length > 0 ? immutableAuditLogs[0].signature : "0000000000000000000000000000000000000000000000000000000000000000";
  const signatureRaw = eventId + timestamp + actor + action + diff + prevSignature;
  const signature = mockSHA256(signatureRaw);
  
  const newLog = { eventId, timestamp, actor, ip, action, diff, signature };
  immutableAuditLogs.unshift(newLog);
  
  // Update UI if audit ledger is active
  renderAuditLedgerTable();
}

// 5. Draw Audit Ledger
function renderAuditLedgerTable() {
  const tbody = document.getElementById("audit-ledger-body");
  if (!tbody) return;
  tbody.innerHTML = "";

  immutableAuditLogs.forEach(log => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><span style="font-family: monospace; font-weight:600; color:var(--accent);">${log.eventId}</span></td>
      <td style="color:var(--text-secondary); font-size:11px;">${log.timestamp}</td>
      <td><strong>${log.actor}</strong></td>
      <td style="color:var(--text-disabled); font-family:monospace;">${log.ip}</td>
      <td><strong style="color:var(--text-primary); font-size:12px;">${log.action}</strong></td>
      <td><code style="font-size:10px; color:var(--warning); background:rgba(0,0,0,0.2); padding:2px 4px; border-radius:2px;">${log.diff}</code></td>
      <td><span style="font-family:monospace; font-size:10px; color:var(--text-disabled);" title="${log.signature}">${log.signature.substring(0, 20)}...</span></td>
    `;
    tbody.appendChild(row);
  });
}

// 6. Ramp-style Policy Editor & List
function renderActivePolicies() {
  const container = document.getElementById("policies-list-container");
  if (!container) return;
  container.innerHTML = "";
  
  const countLabel = document.getElementById("active-policies-count-label");
  if (countLabel) {
    countLabel.innerText = `${configuredPolicies.length} RUNNING IN AUTOMATION`;
  }

  configuredPolicies.forEach(pol => {
    const card = document.createElement("div");
    card.className = "policy-rule-card";
    
    // Convert threshold display dynamically
    const limitDisplay = formatMoney(pol.threshold);
    
    card.innerHTML = `
      <div class="policy-rule-info">
        <div class="policy-rule-title">${pol.category} Limit (${pol.department} Dept)</div>
        <div class="policy-rule-meta">
          Threshold: <strong>${limitDisplay}</strong> daily cap • Action: <strong style="color:var(--warning);">${pol.action}</strong>
          <br>Route: <span style="font-family:monospace; color:var(--accent);">${pol.channel} Gateway (${pol.sla}h SLA)</span>
        </div>
      </div>
      <div class="policy-rule-actions">
        <label class="switch-toggle">
          <input type="checkbox" ${pol.active ? 'checked' : ''} onchange="togglePolicyActive('${pol.id}', this.checked)">
          <span class="switch-slider"></span>
        </label>
        <button class="btn-delete-policy" onclick="deletePolicyRule('${pol.id}')" title="Delete policy">&times;</button>
      </div>
    `;
    container.appendChild(card);
  });
}

function createNewPolicyRule(e) {
  e.preventDefault();
  
  const category = document.getElementById("policy-category").value;
  const threshold = parseFloat(document.getElementById("policy-threshold").value);
  const department = document.getElementById("policy-department").value;
  const action = document.getElementById("policy-action").value;
  const channel = document.getElementById("policy-channel").value;
  const sla = parseInt(document.getElementById("policy-sla").value) || 24;
  
  const id = `POL-${Math.floor(100 + Math.random() * 900)}`;
  const newRule = { id, category, threshold, department, action, channel, sla, active: true };
  configuredPolicies.unshift(newRule);
  
  // Log SOC2 event
  generateAuditLog(
    personaLabel(activePersona),
    "Create policy rule: " + category,
    JSON.stringify({ threshold, department, action, channel })
  );

  renderActivePolicies();
  showToast(`New Policy ${id} committed to governance rules.`, "success");
  e.target.reset();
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
  if (activePersona === 'superadmin') return 'AL-001';
  if (activePersona === 'hr') return 'AL-005';
  if (activePersona === 'director') return 'AL-002';
  if (activePersona === 'manager') return 'EMP-112';
  if (activePersona === 'employee') return 'AL-003';
  return null;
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

function dispatchDocumentResolver(empName, docType, templateCode) {
  showToast(`Resolver dispatched: Request via WhatsApp · template ${templateCode}`, "success");
  
  generateAuditLog(
    personaLabel(activePersona),
    `Dispatched WhatsApp resolver request for ${empName}`,
    `Requested: ${docType} (Template: ${templateCode})`
  );
  
  missingDocuments = missingDocuments.filter(d => !(d.name === empName && d.docType === docType));
  renderMissingDocuments();
}

function renderComplianceScorecard() {
  const tbody = document.getElementById("compliance-scorecard-body");
  if (!tbody) return;
  tbody.innerHTML = "";
  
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
  
  if (activeEntity === 'uk_ltd') {
    tbody.innerHTML = `
      <tr>
        <td><strong>PAYE Income Tax Filing</strong></td>
        <td>Q1 2026</td>
        <td class="amount-value">${formatMoney(254500)}</td>
        <td>Tide HMRC Clearing Gateway</td>
        <td style="color:var(--danger); font-weight:600;">In 48 Hours</td>
        <td><span class="status-badge pending">Warning</span></td>
        <td><button class="btn btn-primary btn-dense" onclick="resolveAlert('alt-002', 'submitTdsFiling')">Process PAYE</button></td>
      </tr>
      <tr>
        <td><strong>Pension Auto-Enrolment</strong></td>
        <td>May 2026</td>
        <td class="amount-value">${formatMoney(305400)}</td>
        <td>Nest Pension Payout Node</td>
        <td>Jun 15, 2026</td>
        <td><span class="status-badge paid">Auto-Prepared</span></td>
        <td><button class="btn btn-secondary btn-dense" disabled style="opacity:0.5;">Queued (Jun 12)</button></td>
      </tr>
      <tr>
        <td><strong>NHS Employer Contribution</strong></td>
        <td>May 2026</td>
        <td class="amount-value">${formatMoney(30282)}</td>
        <td>BACS Direct Bank Node</td>
        <td>Jun 15, 2026</td>
        <td><span class="status-badge approved">Audited</span></td>
        <td><button class="btn btn-secondary btn-dense" onclick="showToast('NHS payment approved for auto-clearing.', 'success')">Approve payment</button></td>
      </tr>
      <tr>
        <td><strong>HMRC VAT Return Filing</strong></td>
        <td>May 2026</td>
        <td class="amount-value">${formatMoney(180000)}</td>
        <td>HMRC VAT API Integration</td>
        <td>Jun 11, 2026</td>
        <td><span class="status-badge paid">Audited</span></td>
        <td><button class="btn btn-secondary btn-dense" disabled style="opacity:0.5;">Validated</button></td>
      </tr>
    `;
  } else {
    tbody.innerHTML = `
      <tr>
        <td><strong>TDS Filing (Form 24Q)</strong></td>
        <td>Q1 FY26</td>
        <td class="amount-value">${formatMoney(254500)}</td>
        <td>Tide Tax Clearing Gateway</td>
        <td style="color:var(--danger); font-weight:600;">In 48 Hours</td>
        <td><span class="status-badge pending">Warning</span></td>
        <td><button class="btn btn-primary btn-dense" onclick="resolveAlert('alt-002', 'submitTdsFiling')">Process Filing</button></td>
      </tr>
      <tr>
        <td><strong>Provident Fund (EPF) Contribution</strong></td>
        <td>May 2026</td>
        <td class="amount-value">${formatMoney(305400)}</td>
        <td>IMPS Direct Bank Node</td>
        <td>Jun 15, 2026</td>
        <td><span class="status-badge paid">Auto-Prepared</span></td>
        <td><button class="btn btn-secondary btn-dense" disabled style="opacity:0.5;">Queued (Jun 12)</button></td>
      </tr>
      <tr>
        <td><strong>Employee State Insurance (ESI)</strong></td>
        <td>May 2026</td>
        <td class="amount-value">${formatMoney(30282)}</td>
        <td>IMPS Direct Bank Node</td>
        <td>Jun 15, 2026</td>
        <td><span class="status-badge approved">Audited</span></td>
        <td><button class="btn btn-secondary btn-dense" onclick="showToast('ESI payment approved for auto-clearing.', 'success')">Approve Payment</button></td>
      </tr>
      <tr>
        <td><strong>GST Return Filing (GSTR-1)</strong></td>
        <td>May 2026</td>
        <td class="amount-value">${formatMoney(180000)}</td>
        <td>GSTN API Integration</td>
        <td>Jun 11, 2026</td>
        <td><span class="status-badge paid">Audited</span></td>
        <td><button class="btn btn-secondary btn-dense" disabled style="opacity:0.5;">Validated</button></td>
      </tr>
    `;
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
function handleLoginSubmit(e) {
  e.preventDefault();
  
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  const role = document.getElementById("login-role-select").value;
  const errorEl = document.getElementById("login-error");
  
  // Basic credential checks: password length 4+ accepted
  if (email && password.length >= 4) {
    if (errorEl) errorEl.style.display = "none";
    
    // Set Session values
    localStorage.setItem("aetherlynx_logged_in", "true");
    localStorage.setItem("aetherlynx_active_persona", role);
    
    // Hide Overlay
    const overlay = document.getElementById("login-overlay");
    if (overlay) overlay.style.display = "none";
    
    const appContainer = document.querySelector(".app-container");
    if (appContainer) appContainer.style.display = "flex";
    
    // Sync persona selector value
    const personaSel = document.getElementById("persona-selector");
    if (personaSel) personaSel.value = role;
    
    // Apply role context
    changePersona(role);
    
    // Log SOC2 audit event
    generateAuditLog(
      personaLabel(role),
      "User Authentication Success (Session Started)",
      JSON.stringify({ email: email, roleClass: role })
    );
    
    showToast(`Welcome! Authorized session started as ${personaLabel(role)}.`, "success");
  } else {
    if (errorEl) errorEl.style.display = "block";
  }
}

function handleSignOut() {
  localStorage.setItem("aetherlynx_logged_in", "false");
  
  const overlay = document.getElementById("login-overlay");
  if (overlay) overlay.style.display = "flex";
  
  const appContainer = document.querySelector(".app-container");
  if (appContainer) appContainer.style.display = "none";
  
  // Clear credential fields
  document.getElementById("login-email").value = "";
  document.getElementById("login-password").value = "";
  
  // Log SOC2 audit event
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

let rewardsCatalog = [
  { id: "RWD-AMZ", name: "Amazon eGift Card", category: "Gift Voucher", cost: 1000, desc: "Redeem for ₹1,000 Amazon shopping voucher. Delivered instantly." },
  { id: "RWD-GH", name: "GitHub Pro 1-Yr", category: "SaaS Subscription", cost: 1500, desc: "Get 1-year GitHub Pro upgrade for personal developer accounts." },
  { id: "RWD-FIT", name: "Cult.fit Pass (1 Month)", category: "Wellness", cost: 1200, desc: "Access fitness classes and gym sessions for 30 days." },
  { id: "RWD-LOG", name: "Logitech MX Master 3S", category: "Workstation", cost: 5000, desc: "Premium ergonomic wireless mouse for high-performance work." },
  { id: "RWD-SPO", name: "Spotify Premium 6-Mo", category: "Entertainment", cost: 800, desc: "Ad-free music streaming with offline play for 6 months." },
  { id: "RWD-SLK", name: "Slack Pro Upgrade", category: "SaaS Subscription", cost: 2000, desc: "Slack Pro features for team collaborations and workflows." },
  { id: "RWD-COP", name: "Cursor Pro (3 Months)", category: "SaaS Subscription", cost: 2500, desc: "Access premium agentic AI IDE features for 90 days." },
  { id: "RWD-JET", name: "JetBrains All Products Pack", category: "SaaS Subscription", cost: 6000, desc: "1-year access to all JetBrains IDEs and developer tools." }
];

let activeRewardsCategory = "all";

function renderRewardsCatalog() {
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
      <div style="font-family: var(--font-mono), monospace; font-size: 11px; color: var(--text-secondary); margin-bottom: 8px;">${item.category.toUpperCase()}</div>
      <h3 style="font-size: 16px; font-weight: 700; color: var(--text-primary); margin-bottom: 4px;">${item.name}</h3>
      <p style="font-size: 11px; color: var(--text-secondary); line-height: 1.4; flex-grow: 1;">${item.desc}</p>
      <div style="border-top: 1px solid var(--border-divider); padding-top: 12px; margin-top: 12px; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-family: var(--font-mono), monospace; font-weight: 700; color: var(--success);">${item.cost.toLocaleString()} pts</span>
        <button onclick="claimReward('${item.name}', ${item.cost})" class="btn btn-primary btn-dense" style="font-size: 10px; padding: 4px 10px; border-radius: 2px;">Claim</button>
      </div>
    `;
    grid.appendChild(card);
  });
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

function claimReward(rewardName, pointsCost) {
  if (userRewardsPoints >= pointsCost) {
    userRewardsPoints -= pointsCost;
    updatePointsDisplay();
    
    const code = "RWD-" + Math.floor(1000 + Math.random() * 9000);
    const date = new Date().toISOString().substring(0, 10);
    
    let category = "Gift Voucher";
    const matched = rewardsCatalog.find(r => r.name === rewardName);
    if (matched) category = matched.category;
    
    claimedRewards.unshift({ code, name: rewardName, category, points: pointsCost, date, status: "DELIVERED" });
    renderRewardsLedger();
    
    showToast(`Claim successful: Voucher for ${rewardName} generated (Code: ${code}).`, "success");
    
    generateAuditLog(
      personaLabel(activePersona),
      `Claimed SaaS Reward: ${rewardName}`,
      `Deducted: ${pointsCost} pts (Balance: ${userRewardsPoints} pts)`
    );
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

function submitCustomPerk() {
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

  userRewardsPoints -= points;
  updatePointsDisplay();

  const code = "RWD-" + Math.floor(1000 + Math.random() * 9000);
  const date = new Date().toISOString().substring(0, 10);

  claimedRewards.unshift({ code, name: `${name} (Custom Request)`, category, points, date, status: "PENDING APPROVAL" });
  renderRewardsLedger();
  closeCustomPerkModal();

  showToast(`Custom perk request submitted: ${name} (Pending HR review)`, "success");

  generateAuditLog(
    personaLabel(activePersona),
    `Requested Custom SaaS Reward: ${name}`,
    `Deducted: ${points} pts (Balance: ${userRewardsPoints} pts), Status: PENDING APPROVAL`
  );
}

function approveClaim(code) {
  const claim = claimedRewards.find(r => r.code === code);
  if (claim) {
    claim.status = "DELIVERED";
    renderRewardsLedger();
    showToast(`Approved custom reward claim for Code: ${code}. Voucher dispatched.`, "success");
    
    generateAuditLog(
      personaLabel(activePersona),
      `Approved Custom Reward Claim`,
      `Code: ${code}, Item: ${claim.name}, Recipient: Aditya Verma`
    );
  }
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
    const runwayVal = document.querySelector("#cfo-view .kpi-card:nth-child(1) .kpi-value");
    if (runwayVal) {
      runwayVal.innerText = `${newRunway.toFixed(1)} Months`;
    }
    const runwayProgress = document.querySelector("#cfo-view .kpi-card:nth-child(1) .progress-bar");
    if (runwayProgress) {
      const pct = Math.min(100, (newRunway / 30) * 100);
      runwayProgress.style.width = `${pct}%`;
      runwayProgress.style.backgroundColor = newRunway < 12 ? "var(--danger)" : "var(--success)";
    }

    const burnVal = document.querySelector("#cfo-view .kpi-card:nth-child(2) .kpi-value");
    if (burnVal) {
      burnVal.innerText = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(clampedBurn);
    }
    const burnProgress = document.querySelector("#cfo-view .kpi-card:nth-child(2) .progress-bar");
    if (burnProgress) {
      const pct = Math.min(100, (clampedBurn / 800000) * 100);
      burnProgress.style.width = `${pct}%`;
      burnProgress.style.backgroundColor = clampedBurn > 600000 ? "var(--warning)" : "var(--success)";
    }

    // Dynamic Chart Update
    const yJul = Math.max(15, Math.min(170, 90 - (clampedBurn - 480000) / 10000));
    const yAug = Math.max(15, Math.min(170, 90 - (clampedBurn - 480000) / 5000));

    const yJulUpper = Math.max(10, yJul - 15);
    const yAugUpper = Math.max(10, yAug - 25);
    const yJulLower = Math.min(185, yJul + 10);
    const yAugLower = Math.min(185, yAug + 20);

    const forecastLine = document.getElementById("cfo-forecast-line");
    if (forecastLine) {
      forecastLine.setAttribute("d", `M 304 90 L 392 ${yJul.toFixed(1)} L 480 ${yAug.toFixed(1)}`);
    }
    const upperBound = document.getElementById("cfo-upper-bound");
    if (upperBound) {
      upperBound.setAttribute("d", `M 304 90 L 392 ${yJulUpper.toFixed(1)} L 480 ${yAugUpper.toFixed(1)}`);
    }
    const lowerBound = document.getElementById("cfo-lower-bound");
    if (lowerBound) {
      lowerBound.setAttribute("d", `M 304 90 L 392 ${yJulLower.toFixed(1)} L 480 ${yAugLower.toFixed(1)}`);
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

  const catEl = document.getElementById("policy-category");
  const thEl = document.getElementById("policy-threshold");
  const deptEl = document.getElementById("policy-department");
  const actEl = document.getElementById("policy-action");
  const slaEl = document.getElementById("policy-sla");

  if (catEl) catEl.value = activeDraftParameters.category;
  if (thEl) thEl.value = activeDraftParameters.threshold;
  if (deptEl) deptEl.value = activeDraftParameters.department;
  if (actEl) {
    if (activeDraftParameters.action === "Flag for review") actEl.value = "Flag for review";
    else if (activeDraftParameters.action === "Reject") actEl.value = "Reject";
    else actEl.value = "Auto-approve";
  }
  if (slaEl) slaEl.value = activeDraftParameters.sla;

  showToast("AI parameters successfully loaded to Policy Creator.", "success");
  
  // Hide draft preview box
  cancelDraftPolicy();

  // Highlight fields in green momentarily for feedback!
  [catEl, thEl, deptEl, actEl, slaEl].forEach(el => {
    if (el) {
      const origBorder = el.style.borderColor;
      el.style.borderColor = "var(--success)";
      setTimeout(() => {
        el.style.borderColor = origBorder;
      }, 1500);
    }
  });
}

// --- Login UI Helper Functions ---
function emailToRole(email) {
  const em = email.toLowerCase();
  if (em.includes("siddharth") || em.includes("superadmin") || em.includes("admin")) return "superadmin";
  if (em.includes("amit") || em.includes("hr")) return "hr";
  if (em.includes("priya") || em.includes("director")) return "director";
  if (em.includes("neha") || em.includes("manager")) return "manager";
  if (em.includes("aditya") || em.includes("employee")) return "employee";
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


