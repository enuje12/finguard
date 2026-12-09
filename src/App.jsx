import React, { useState, useMemo, useEffect } from 'react';

import {
  ShieldCheck,
  LayoutDashboard,
  Search,
  Activity,
  FilePlus2,
  ClipboardList,
  ShieldAlert,
  BarChart3,
  UploadCloud,
  Database,
  Settings,
  BookOpen,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Menu,
  X,
  RotateCcw,
  Download,
  FileSpreadsheet,
  Info,
  ExternalLink,
  Copy,
  Check,
  SlidersHorizontal,
  TrendingUp,
  IndianRupee,
  Building2,
  Layers,
  Sparkles,
  Loader2
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

// ============================================================================
// 1. VERIFIED PUBLIC AGGREGATE DATA (NPCI UPI PRODUCT STATISTICS)
// Only columns genuinely present in NPCI monthly public statistics are included.
// Numerators/denominators for approval or decline rates are NOT fabricated.
// ============================================================================
const INITIAL_PUBLIC_AGGREGATE_DATA = [
  {
    period: '2024-08',
    label: 'Aug 2024',
    totalVolumeMn: 14960.0,
    totalValueCr: 2060735.57,
    banksLiveOnUpi: 605,
    source: 'NPCI UPI Product Statistics',
    lastUpdated: '2024-09-02'
  },
  {
    period: '2024-09',
    label: 'Sep 2024',
    totalVolumeMn: 15041.75,
    totalValueCr: 2064292.4,
    banksLiveOnUpi: 622,
    source: 'NPCI UPI Product Statistics',
    lastUpdated: '2024-10-01'
  },
  {
    period: '2024-10',
    label: 'Oct 2024',
    totalVolumeMn: 16584.97,
    totalValueCr: 2349821.46,
    banksLiveOnUpi: 625,
    source: 'NPCI UPI Product Statistics',
    lastUpdated: '2024-11-01'
  },
  {
    period: '2024-11',
    label: 'Nov 2024',
    totalVolumeMn: 15482.02,
    totalValueCr: 2155187.4,
    banksLiveOnUpi: 632,
    source: 'NPCI UPI Product Statistics',
    lastUpdated: '2024-12-02'
  },
  {
    period: '2024-12',
    label: 'Dec 2024',
    totalVolumeMn: 16730.01,
    totalValueCr: 2324699.91,
    banksLiveOnUpi: 641,
    source: 'NPCI UPI Product Statistics',
    lastUpdated: '2025-01-01'
  },
  {
    period: '2025-01',
    label: 'Jan 2025',
    totalVolumeMn: 16996.0,
    totalValueCr: 2348037.12,
    banksLiveOnUpi: 647,
    source: 'NPCI UPI Product Statistics',
    lastUpdated: '2025-02-01'
  },
  {
    period: '2025-02',
    label: 'Feb 2025',
    totalVolumeMn: 16106.19,
    totalValueCr: 2196481.69,
    banksLiveOnUpi: 653,
    source: 'NPCI UPI Product Statistics',
    lastUpdated: '2025-03-01'
  },
  {
    period: '2025-03',
    label: 'Mar 2025',
    totalVolumeMn: 18301.51,
    totalValueCr: 2477221.61,
    banksLiveOnUpi: 661,
    source: 'NPCI UPI Product Statistics',
    lastUpdated: '2025-04-01'
  }
];

const SOURCE_DOCUMENTATION = [
  {
    reportName: 'UPI Product Statistics (Monthly Ecosystem Volume & Value)',
    publisher: 'National Payments Corporation of India (NPCI)',
    reportingPeriod: 'Aug 2024 – Mar 2025 (8 Monthly Reporting Periods)',
    publicationDate: 'Published monthly on 1st/2nd business day of following month',
    sourceUrl: 'https://www.npci.org.in/what-we-do/upi/product-statistics',
    supportedFields: 'Month, Volume (in Mn), Value (in Cr), No. of Banks live on UPI',
    limitations: 'Does NOT contain individual transaction IDs, technical/business decline splits, or auto-reversal counts.'
  },
  {
    reportName: 'Payment System Indicators (Table 43 / Monthly Bulletin)',
    publisher: 'Reserve Bank of India (RBI)',
    reportingPeriod: 'Monthly / Annual Payment System Releases',
    publicationDate: 'Published monthly in RBI Bulletin',
    sourceUrl: 'https://www.rbi.org.in/Scripts/PSIUserView.aspx',
    supportedFields: 'System-wide UPI volume and settlement value aggregates',
    limitations: 'Aggregate settlement data only; does not expose customer complaint TAT or bank-level failure codes.'
  }
];

const REGULATORY_REFERENCES = [
  {
    title: 'Harmonisation of Turn Around Time (TAT) and Customer Compensation for Failed Transactions',
    circularNo: 'RBI/2019-20/67 DPSS.CO.PD No.629/02.01.014/2019-20',
    issuer: 'Reserve Bank of India (Department of Payment and Settlement Systems)',
    effectiveDate: '15 October 2019',
    sourceUrl: 'https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=11693',
    summary:
      'Informational regulatory reference: Defines T+1 auto-reversal framework for failed UPI transactions where customer account is debited without beneficiary credit (and T+5 for merchant/P2M disputes).'
  }
];

// ============================================================================
// 2. SYNTHETIC DEMONSTRATION DATA GENERATOR (STRICTLY ISOLATED FROM REAL KPIs)
// ============================================================================
const DEMO_USERS = {
  customer: {
    id: 'USR-DEMO-01',
    name: 'Aarav Sharma (Demo User)',
    handle: 'aarav.demo@okicici',
    role: 'CUSTOMER'
  },
  admin: {
    id: 'OPS-DEMO-99',
    name: 'Priya Nair (Payment Ops)',
    handle: 'ops-lead@finguard.demo',
    role: 'ADMIN'
  }
};

function generateSyntheticTransactions(count = 150) {
  const banks = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank', 'Punjab National Bank'];
  const pspApps = ['BHIM', 'Google Pay', 'PhonePe', 'Paytm', 'Amazon Pay'];
  const scenarios = [
    {
      status: 'Failed',
      failureCategory: 'Technical Decline',
      reasonCode: 'U30 - Debit has been failed at Remitter Bank',
      debitStatus: 'Debited',
      reversalStatus: 'Auto-Reversal Queued'
    },
    {
      status: 'Reversal Initiated',
      failureCategory: 'Technical Decline',
      reasonCode: 'UT1 - Remitter CBS Offline / Timeout',
      debitStatus: 'Debited',
      reversalStatus: 'Reversal In Progress (NPCI T+1 Reference)'
    },
    {
      status: 'Reversal Completed',
      failureCategory: 'Technical Decline',
      reasonCode: 'U16 - Risk Threshold / Network Timeout',
      debitStatus: 'Debited',
      reversalStatus: 'Credited to Source Account'
    },
    {
      status: 'Pending',
      failureCategory: 'Deemed Approved / Timeout',
      reasonCode: 'RB - Beneficiary Bank Response Awaited',
      debitStatus: 'Debited',
      reversalStatus: 'Awaiting Final Switch Confirmation'
    },
    {
      status: 'Failed',
      failureCategory: 'Business Decline',
      reasonCode: 'ZM - Invalid MPIN / Daily Limit Exceeded',
      debitStatus: 'Not Debited',
      reversalStatus: 'Not Applicable'
    },
    {
      status: 'Successful',
      failureCategory: 'None',
      reasonCode: '00 - Approved & Settled',
      debitStatus: 'Debited',
      reversalStatus: 'Not Applicable'
    }
  ];

  const records = [];
  const baseTime = new Date('2025-03-28T18:30:00Z').getTime();

  for (let i = 0; i < count; i++) {
    const scenario = scenarios[i % scenarios.length];
    const bank = banks[i % banks.length];
    const psp = pspApps[(i * 2) % pspApps.length];
    const amount = Number((((i * 347) % 14500) + 120 + ((i % 9) * 0.5)).toFixed(2));
    const ts = new Date(baseTime - i * 3600 * 1000 * 2.5).toISOString();
    const idNum = String(10001 + i);

    records.push({
      id: `UPI-DEMO-${idNum}`,
      rrn: `5087${String(210000 + i)}`,
      timestamp: ts,
      amount,
      remitterBank: bank,
      pspApp: psp,
      status: scenario.status,
      failureCategory: scenario.failureCategory,
      reasonCode: scenario.reasonCode,
      debitStatus: scenario.debitStatus,
      reversalStatus: scenario.reversalStatus,
      isSynthetic: true
    });
  }
  return records;
}

const INITIAL_SYNTHETIC_TRANSACTIONS = generateSyntheticTransactions(150);

const INITIAL_SYNTHETIC_COMPLAINTS = [
  {
    id: 'FG-CMP-4001',
    transactionId: 'UPI-DEMO-10001',
    category: 'Debited but Not Credited',
    description: 'Amount debited from SBI account during merchant QR scan, merchant confirmed non-receipt.',
    status: 'Under Review',
    priority: 'High',
    createdAt: new Date(Date.now() - 32 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
    adminNote: 'Awaiting synthetic remitter switch reconciliation log.',
    isSynthetic: true
  },
  {
    id: 'FG-CMP-4002',
    transactionId: 'UPI-DEMO-10002',
    category: 'Reversal Delayed Beyond T+1',
    description: 'Transaction timed out 2 days ago; reversal status still shows in progress.',
    status: 'Escalated',
    priority: 'High',
    createdAt: new Date(Date.now() - 54 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    adminNote: 'Escalated in demo queue due to SLA breach > 24h.',
    isSynthetic: true
  },
  {
    id: 'FG-CMP-4003',
    transactionId: 'UPI-DEMO-10003',
    category: 'Status Clarity Request',
    description: 'Checking whether auto-reversal credit has been posted to source account.',
    status: 'Resolved',
    priority: 'Medium',
    createdAt: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
    adminNote: 'Verified synthetic reversal completion entry and updated timeline.',
    isSynthetic: true
  },
  {
    id: 'FG-CMP-4004',
    transactionId: 'UPI-DEMO-10004',
    category: 'Pending Transaction Outcome',
    description: 'Payment stuck in Deemed Approved / Timeout state for over 6 hours.',
    status: 'Open',
    priority: 'Medium',
    createdAt: new Date(Date.now() - 10 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 3600 * 1000).toISOString(),
    adminNote: '',
    isSynthetic: true
  },
  {
    id: 'FG-CMP-4005',
    transactionId: 'UPI-DEMO-10007',
    category: 'Debited but Not Credited',
    description: 'Duplicate debit observed on failed P2P transfer.',
    status: 'Resolved',
    priority: 'High',
    createdAt: new Date(Date.now() - 96 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 80 * 3600 * 1000).toISOString(),
    adminNote: 'Demo workflow marked resolved after simulated T+1 credit.',
    isSynthetic: true
  }
];

// ============================================================================
// 3. REUSABLE UI COMPONENTS
// ============================================================================
function DataProvenanceTag({ type, verified = false }) {
  if (type === 'REAL') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide border ${
          verified
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : 'bg-blue-50 text-blue-800 border-blue-200'
        }`}
      >
        <Database className="w-3 h-3 shrink-0" />
        <span>{verified ? 'PUBLIC AGGREGATE • CSV VERIFIED' : 'PUBLIC AGGREGATE • REFERENCE SAMPLE'}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide bg-amber-50 text-amber-900 border border-amber-300">
      <AlertTriangle className="w-3 h-3 shrink-0 text-amber-600" />
      <span>SYNTHETIC DEMONSTRATION DATA</span>
    </span>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Successful: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Reversal Completed': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Failed: 'bg-rose-50 text-rose-700 border-rose-200',
    Escalated: 'bg-rose-50 text-rose-700 border-rose-200',
    Pending: 'bg-amber-50 text-amber-800 border-amber-200',
    Open: 'bg-amber-50 text-amber-800 border-amber-200',
    'Reversal Initiated': 'bg-blue-50 text-blue-700 border-blue-200',
    'Under Review': 'bg-indigo-50 text-indigo-700 border-indigo-200'
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        styles[status] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {status}
    </span>
  );
}

function KPICard({ title, value, subtext, icon: Icon, badge, accentColor = 'blue', formulaNote }) {
  const accentMap = {
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    navy: 'bg-slate-100 text-slate-800 border-slate-300',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    rose: 'bg-rose-50 text-rose-700 border-rose-200'
  };

  const renderIcon = () => {
    if (!Icon) return null;
    if (React.isValidElement(Icon)) return Icon;
    if (typeof Icon === 'function') {
      const IconComp = Icon;
      return <IconComp className="w-4 h-4" />;
    }
    return null;
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col justify-between">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</span>
        {Icon && (
          <div className={`p-2 rounded-lg border ${accentMap[accentColor] || accentMap.blue}`}>
            {renderIcon()}
          </div>
        )}
      </div>
      <div className="mt-3">
        <div className="text-2xl font-bold text-slate-900 tracking-tight">{value}</div>
        {subtext && <p className="text-xs text-slate-500 mt-1">{subtext}</p>}
      </div>
      {(badge || formulaNote) && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
          {badge && <span className="font-medium text-slate-600">{badge}</span>}
          {formulaNote && (
            <span className="text-slate-400 truncate" title={String(formulaNote)}>
              {formulaNote}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

class ChartErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
          Chart visualization unavailable in this viewport. View tabular figures in Analytics & Insights.
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// 4. SCREEN A: PRODUCT CASE STUDY & LANDING PAGE
// ============================================================================
function LandingCaseStudyScreen({ navigateTo }) {
  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-10 shadow-sm border border-slate-800">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold">
            <span>Senior Product Manager Portfolio Artifact</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
            FinGuard — UPI Payment Failure &amp; Resolution Companion
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Bringing transparency and accountability to digital payment failure resolution. FinGuard separates verified public ecosystem indicators from simulated complaint-resolution workflows so users and payment operations teams can track outcomes without misleading claims.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              onClick={() => navigateTo('dashboard')}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-2 transition"
            >
              <span>Open Executive Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigateTo('resolution')}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold transition"
            >
              Explore Resolution Timeline
            </button>
            <button
              onClick={() => navigateTo('data-sources')}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold transition"
            >
              Review Data Provenance
            </button>
          </div>
        </div>
      </div>

      {/* Product Strategy & North Star Metric */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900">1. Problem Statement &amp; Product Positioning</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            When a UPI transaction fails or enters a deemed-approved timeout while funds are debited, users face anxiety due to fragmented status messages across PSP apps, remitter banks, and merchants. FinGuard acts as a centralized status-clarity and complaint-tracking companion.
          </p>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-700">Strict Scope Boundary</div>
            <p className="text-xs text-slate-600">
              FinGuard is an informational monitoring and workflow prototype. It is <strong>NOT</strong> a UPI PSP app, bank, payment gateway, or official NPCI/RBI service, and never directly initiates bank refunds or collects UPI PINs/OTPs.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700">North Star Metric</span>
            <h3 className="text-base font-bold text-slate-900 mt-1">
              Documented Issue Resolution Rate
            </h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Percentage of eligible reported payment issues that reach a documented, transparent resolution state within target SLA (calculated strictly from the synthetic complaint workflow).
            </p>
          </div>
          <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
            <div><strong>Supporting KPIs:</strong></div>
            <div>• Lookup journey completion rate</div>
            <div>• Complaint submission completion</div>
            <div>• Mean resolution &amp; escalation rate</div>
          </div>
        </div>
      </div>

      {/* MoSCoW Feature Prioritisation */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900">2. MoSCoW Feature Prioritisation</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-2">
            <div className="text-xs font-bold uppercase text-emerald-800">Must Have (MVP)</div>
            <ul className="text-xs text-slate-700 space-y-1.5">
              <li>• Transaction status &amp; debit visibility</li>
              <li>• Complaint creation &amp; tracking</li>
              <li>• Strict real vs. synthetic data separation</li>
              <li>• Data-source &amp; limitation transparency</li>
            </ul>
          </div>
          <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 space-y-2">
            <div className="text-xs font-bold uppercase text-blue-800">Should Have</div>
            <ul className="text-xs text-slate-700 space-y-1.5">
              <li>• Multi-stage resolution timelines</li>
              <li>• CSV upload with schema mapping</li>
              <li>• Multi-criteria search &amp; filters</li>
              <li>• Admin Ops escalation queue</li>
            </ul>
          </div>
          <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-200 space-y-2">
            <div className="text-xs font-bold uppercase text-indigo-800">Could Have</div>
            <ul className="text-xs text-slate-700 space-y-1.5">
              <li>• Automated period-over-period insights</li>
              <li>• Configurable SLA escalation rules</li>
              <li>• Processed CSV export</li>
            </ul>
          </div>
          <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 space-y-2">
            <div className="text-xs font-bold uppercase text-slate-700">Won&apos;t Have (Out of Scope)</div>
            <ul className="text-xs text-slate-600 space-y-1.5">
              <li>• Direct NPCI UPI switch integration</li>
              <li>• Live bank account linking</li>
              <li>• Automatic fund reversals</li>
              <li>• Collection of UPI PINs / OTPs</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Experimentation Framework */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900">3. Proposed Product Experimentation Framework</h2>
          <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
            PROPOSED EXPERIMENT • NO FABRICATED A/B RESULTS
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="font-bold text-slate-900">Hypothesis</div>
            <p className="text-slate-600 leading-relaxed">
              Displaying a structured 7-stage transaction-resolution timeline with clear debit/reversal state guidance will reduce user uncertainty and improve next-action comprehension compared to a static status badge.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="font-bold text-slate-900">Control vs. Variant</div>
            <p className="text-slate-600 leading-relaxed">
              <strong>Control:</strong> Basic transaction status screen showing only status code and timestamp.<br />
              <strong>Variant:</strong> Interactive Resolution Centre with step-by-step timeline and RBI TAT informational context.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="font-bold text-slate-900">Primary &amp; Guardrail Metrics</div>
            <p className="text-slate-600 leading-relaxed">
              <strong>Primary:</strong> Lookup journey completion rate.<br />
              <strong>Secondary:</strong> Time to locate next action, duplicate complaint submission rate, and self-reported clarity score.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 5. SCREEN B: EXECUTIVE DASHBOARD (STRICT REAL VS SYNTHETIC SEPARATION)
// ============================================================================
function DashboardScreen({
  realNetworkKPIs,
  syntheticWorkflowKPIs,
  publicAggregateData,
  selectedPeriodFilter,
  setSelectedPeriodFilter,
  navigateTo,
  importAuditMeta
}) {
  return (
    <div className="space-y-8">
      {/* Header & Reporting Period Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Executive Payment &amp; Resolution Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Strict separation between verified public payment-network aggregates and synthetic complaint workflows.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-sm">
          <SlidersHorizontal className="w-4 h-4 text-slate-500" />
          <label className="text-xs font-semibold text-slate-600">Reporting Window:</label>
          <select
            value={selectedPeriodFilter}
            onChange={e => setSelectedPeriodFilter(e.target.value)}
            className="text-xs font-bold text-slate-900 bg-transparent focus:outline-none"
          >
            <option value="ALL">All Available Periods ({publicAggregateData.length})</option>
            <option value="LAST_6">Last 6 Reporting Periods</option>
            <option value="LAST_3">Last 3 Reporting Periods</option>
            {publicAggregateData.map(row => (
              <option key={row.period} value={row.period}>
                {row.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* SECTION A: VERIFIED PUBLIC AGGREGATE PAYMENT DATA */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-bold text-slate-900">Section A — UPI Ecosystem Aggregate Indicators</h2>
            <DataProvenanceTag type="REAL" verified={importAuditMeta.isCsvVerified} />
          </div>
          <span className="text-xs text-slate-500">
            Source: <strong>{realNetworkKPIs?.source || 'NPCI UPI Product Statistics'}</strong> • Window:{' '}
            <strong>{realNetworkKPIs?.periodRange || 'Unavailable'}</strong>
          </span>
        </div>

        {/* Supported Real KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title="Total UPI Volume"
            value={realNetworkKPIs ? `${realNetworkKPIs.totalVolMn.toLocaleString('en-IN', { maximumFractionDigits: 2 })} Mn` : 'Unavailable'}
            subtext={
              realNetworkKPIs?.momVolDelta !== null && realNetworkKPIs?.momVolDelta !== undefined
                ? `Latest MoM volume delta: ${realNetworkKPIs.momVolDelta >= 0 ? '+' : ''}${realNetworkKPIs.momVolDelta.toFixed(2)}%`
                : 'Cumulative across selected periods'
            }
            icon={TrendingUp}
            accentColor="blue"
            badge="CALCULATED"
            formulaNote="Σ monthly_volume_mn"
          />

          <KPICard
            title="Total Settled Value"
            value={realNetworkKPIs ? `₹${(realNetworkKPIs.totalValCr / 100000).toFixed(2)} Lakh Cr` : 'Unavailable'}
            subtext={realNetworkKPIs ? `₹${realNetworkKPIs.totalValCr.toLocaleString('en-IN', { maximumFractionDigits: 0 })} Crore total` : 'Unavailable'}
            icon={IndianRupee}
            accentColor="navy"
            badge="CALCULATED"
            formulaNote="Σ monthly_value_cr"
          />

          <KPICard
            title="Average Transaction Value"
            value={
              realNetworkKPIs?.avgTxnValueINR
                ? `₹${realNetworkKPIs.avgTxnValueINR.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
                : 'Unavailable'
            }
            subtext="Derived from aggregate value ÷ volume"
            icon={Layers}
            accentColor="emerald"
            badge="CALCULATED"
            formulaNote="(Value Cr × 10⁷) ÷ (Vol Mn × 10⁶)"
          />

          <KPICard
            title="Banks Live on UPI"
            value={
              realNetworkKPIs?.latestBanksLive !== null && realNetworkKPIs?.latestBanksLive !== undefined
                ? `${realNetworkKPIs.latestBanksLive} Banks`
                : 'Unavailable'
            }
            subtext={
              realNetworkKPIs?.banksDelta !== null && realNetworkKPIs?.banksDelta !== undefined
                ? `${realNetworkKPIs.banksDelta >= 0 ? '+' : ''}${realNetworkKPIs.banksDelta} banks across window`
                : 'Latest reporting month member count'
            }
            icon={Building2}
            accentColor="blue"
            badge={realNetworkKPIs?.hasBanksLive ? 'CALCULATED' : 'UNAVAILABLE'}
            formulaNote="latest(banks_live_on_upi)"
          />
        </div>

        {/* Data Limitation Banner for Unsupported Decline / Reversal Metrics */}
        {!realNetworkKPIs?.hasApprovedCol && (
          <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 flex items-start gap-3 text-xs text-slate-700">
            <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <strong>Data Limitation Notice (Decline &amp; Reversal Rates Omitted):</strong> Official NPCI UPI Product Statistics publish monthly transaction volume, value, and live bank counts, but do <strong>not</strong> provide technical decline, business decline, or auto-reversal numerators. FinGuard refuses to fabricate those percentages. To compute decline rates from your own internal report, upload a CSV with numerator columns in{' '}
              <button
                onClick={() => navigateTo('csv-upload')}
                className="text-blue-700 font-semibold underline hover:text-blue-900"
              >
                CSV Import &amp; Schema
              </button>
              .
            </div>
          </div>
        )}

        {/* Real Ecosystem Trend Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="mb-4">
              <h3 className="text-sm font-bold text-slate-900">Monthly UPI Transaction Volume (in Millions)</h3>
              <p className="text-xs text-slate-500">Source: NPCI UPI Product Statistics ({realNetworkKPIs?.periodRange})</p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={realNetworkKPIs?.chartSeries || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="totalVolumeMn"
                    name="Volume (Mn)"
                    stroke="#1d4ed8"
                    fill="#dbeafe"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="mb-4">
              <h3 className="text-sm font-bold text-slate-900">Monthly Settled Value (₹ Crore) &amp; Avg Ticket (₹)</h3>
              <p className="text-xs text-slate-500">Calculated directly from imported aggregate reporting periods</p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={realNetworkKPIs?.chartSeries || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="totalValueCr" name="Settled Value (₹ Cr)" fill="#0f172a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION B: SYNTHETIC DEMONSTRATION WORKFLOW METRICS */}
      <section className="pt-6 border-t border-slate-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-bold text-slate-900">Section B — Simulated Complaint &amp; Resolution Sandbox</h2>
            <DataProvenanceTag type="SYNTHETIC" />
          </div>
          <button
            onClick={() => navigateTo('explorer')}
            className="text-xs font-semibold text-blue-700 hover:text-blue-900 inline-flex items-center gap-1"
          >
            <span>Inspect All {syntheticWorkflowKPIs.totalTxns} Demo Records</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title="Demo Transactions"
            value={syntheticWorkflowKPIs.totalTxns}
            subtext={`${syntheticWorkflowKPIs.failedOrPendingCount} failed, pending, or in reversal`}
            icon={Activity}
            accentColor="amber"
            badge="SIMULATED"
            formulaNote="count(synth_txns)"
          />

          <KPICard
            title="Open Demo Complaints"
            value={syntheticWorkflowKPIs.openComplaints}
            subtext={`Out of ${syntheticWorkflowKPIs.totalComplaints} total demo tickets`}
            icon={ClipboardList}
            accentColor="rose"
            badge="SIMULATED"
            formulaNote="status != 'Resolved'"
          />

          <KPICard
            title="Demo Escalation Count"
            value={syntheticWorkflowKPIs.escalatedCount}
            subtext={`${syntheticWorkflowKPIs.escalationRate.toFixed(1)}% demo escalation rate`}
            icon={ShieldAlert}
            accentColor="amber"
            badge="SIMULATED"
            formulaNote="status == 'Escalated'"
          />

          <KPICard
            title="Demo Resolution Rate"
            value={`${syntheticWorkflowKPIs.resolutionRate.toFixed(1)}%`}
            subtext={`Avg resolution: ${syntheticWorkflowKPIs.avgResolutionHours.toFixed(1)}h (Simulated)`}
            icon={CheckCircle2}
            accentColor="emerald"
            badge="SIMULATED"
            formulaNote="resolved ÷ total_complaints"
          />
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// 6. SCREEN C: TRANSACTION EXPLORER (AGGREGATE + SYNTHETIC EXPLORER)
// ============================================================================
function ExplorerScreen({ publicAggregateData, syntheticTransactions, onSelectTransaction, importAuditMeta }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [bankFilter, setBankFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('NEWEST');
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const banks = useMemo(() => {
    return ['ALL', ...Array.from(new Set(syntheticTransactions.map(t => t.remitterBank)))];
  }, [syntheticTransactions]);

  const filteredTxns = useMemo(() => {
    return syntheticTransactions
      .filter(t => {
        if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
        if (bankFilter !== 'ALL' && t.remitterBank !== bankFilter) return false;
        if (categoryFilter !== 'ALL' && t.failureCategory !== categoryFilter) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return (
            t.id.toLowerCase().includes(q) ||
            t.rrn.toLowerCase().includes(q) ||
            t.remitterBank.toLowerCase().includes(q) ||
            t.reasonCode.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'NEWEST') return new Date(b.timestamp) - new Date(a.timestamp);
        if (sortBy === 'OLDEST') return new Date(a.timestamp) - new Date(b.timestamp);
        if (sortBy === 'AMOUNT_HIGH') return b.amount - a.amount;
        if (sortBy === 'AMOUNT_LOW') return a.amount - b.amount;
        return 0;
      });
  }, [syntheticTransactions, searchQuery, statusFilter, bankFilter, categoryFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredTxns.length / pageSize));
  const paginatedTxns = filteredTxns.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Transaction &amp; Cohort Explorer</h1>
        <p className="text-sm text-slate-500 mt-1">
          Inspect official monthly aggregate reporting periods separately from individual synthetic demonstration records.
        </p>
      </div>

      {/* Part 1: Public Aggregate Reporting Periods */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">1. Public Aggregate Reporting Periods (No Individual IDs)</h2>
            <p className="text-xs text-slate-500">
              Official NPCI/RBI releases are published at monthly aggregate granularity. Individual transaction exploration is unavailable in public datasets.
            </p>
          </div>
          <DataProvenanceTag type="REAL" verified={importAuditMeta.isCsvVerified} />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase bg-slate-50">
                <th className="py-2.5 px-3">Reporting Period</th>
                <th className="py-2.5 px-3">Total Volume (Mn)</th>
                <th className="py-2.5 px-3">Settled Value (₹ Cr)</th>
                <th className="py-2.5 px-3">Banks Live on UPI</th>
                <th className="py-2.5 px-3">Source Provenance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {publicAggregateData.map(row => (
                <tr key={row.period} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{row.label}</td>
                  <td className="py-2.5 px-3">{Number(row.totalVolumeMn).toLocaleString('en-IN')}</td>
                  <td className="py-2.5 px-3">₹{Number(row.totalValueCr).toLocaleString('en-IN')}</td>
                  <td className="py-2.5 px-3">{row.banksLiveOnUpi ?? 'Unavailable'}</td>
                  <td className="py-2.5 px-3 text-slate-500">{row.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Part 2: Synthetic Individual Transaction Explorer */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">2. Synthetic Demonstration Transaction Explorer</h2>
            <p className="text-xs text-slate-500">
              Simulated UPI records ({syntheticTransactions.length} rows) generated solely to test lookup, reversal tracking, and complaint workflows.
            </p>
          </div>
          <DataProvenanceTag type="SYNTHETIC" />
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search Demo ID, RRN, bank, reason code..."
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-blue-600"
            />
          </div>

          <select
            value={statusFilter}
            onChange={e => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="Failed">Failed</option>
            <option value="Pending">Pending</option>
            <option value="Reversal Initiated">Reversal Initiated</option>
            <option value="Reversal Completed">Reversal Completed</option>
            <option value="Successful">Successful</option>
          </select>

          <select
            value={bankFilter}
            onChange={e => {
              setBankFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white"
          >
            {banks.map(b => (
              <option key={b} value={b}>
                {b === 'ALL' ? 'All Remitter Banks' : b}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white"
          >
            <option value="NEWEST">Sort: Newest First</option>
            <option value="OLDEST">Sort: Oldest First</option>
            <option value="AMOUNT_HIGH">Amount: High to Low</option>
            <option value="AMOUNT_LOW">Amount: Low to High</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase bg-slate-50">
                <th className="py-2.5 px-3">Demo Reference</th>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Remitter Bank</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Debit / Reversal State</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedTxns.map(txn => (
                <tr key={txn.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono font-semibold text-slate-900">{txn.id}</td>
                  <td className="py-2.5 px-3 text-slate-500">
                    {new Date(txn.timestamp).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">
                    ₹{txn.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700">{txn.remitterBank}</td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={txn.status} />
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">
                    <div>{txn.debitStatus}</div>
                    <div className="text-[11px] text-slate-400">{txn.reversalStatus}</div>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      onClick={() => onSelectTransaction(txn)}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-blue-700 text-white font-semibold transition"
                    >
                      Inspect Timeline
                    </button>
                  </td>
                </tr>
              ))}
              {paginatedTxns.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No synthetic transactions match your current filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between pt-2 text-xs text-slate-600">
          <span>
            Showing {(page - 1) * pageSize + (paginatedTxns.length > 0 ? 1 : 0)}–
            {Math.min(page * pageSize, filteredTxns.length)} of {filteredTxns.length} synthetic records
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 font-semibold"
            >
              Previous
            </button>
            <span className="font-semibold">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 font-semibold"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ResolutionCentreScreen({
  transaction,
  allTransactions,
  onSelectTxnId,
  onSimulateNextStage,
  onRaiseComplaint
}) {
  const [aiStructuredOutput, setAiStructuredOutput] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  useEffect(() => {
    setAiStructuredOutput(null);
    setAiError('');
    setAiLoading(false);
  }, [transaction?.id]);

  if (!transaction) return null;

  // Rule-based safety & consistency check before invoking Gemini
  const checkTransactionConsistency = txn => {
    if (!txn || !txn.status || !txn.debitStatus || !txn.reversalStatus || !txn.reasonCode) {
      return {
        valid: false,
        reason:
          'Required transaction status, debit state, or reversal fields are missing from the record. FinGuard cannot determine the actual payment or reversal status.'
      };
    }
    if (txn.status === 'Successful' && txn.debitStatus === 'Not Debited') {
      return {
        valid: false,
        reason:
          'Contradictory record detected: Status is marked Successful while Debit Status is Not Debited. FinGuard cannot determine the actual payment or reversal status; please verify directly with your bank.'
      };
    }
    if (
      txn.debitStatus === 'Not Debited' &&
      ['Reversal Initiated', 'Reversal Completed'].includes(txn.status)
    ) {
      return {
        valid: false,
        reason:
          'Contradictory record detected: Reversal status is present even though Debit Status is Not Debited. FinGuard cannot determine the actual payment or reversal status; please check with your bank.'
      };
    }
    return { valid: true };
  };

  // Strip any accidental markdown symbols (*, #, `) from rendered strings
  const cleanText = str =>
    String(str || '')
      .replace(/[*#`]+/g, '')
      .replace(/^\s*[-•]\s*/gm, '')
      .trim();

  const generateAiResolutionGuidance = async () => {
    setAiLoading(true);
    setAiError('');
    setAiStructuredOutput(null);

    const consistency = checkTransactionConsistency(transaction);
    if (!consistency.valid) {
      setAiStructuredOutput({
        whatHappened: consistency.reason,
        errorCodeMeaning: 'Cannot reliably interpret error code due to incomplete or contradictory transaction fields.',
        wasAccountDebited: `Recorded debit field: ${transaction.debitStatus || 'Unavailable'} (Unverified due to record conflict).`,
        nextSteps: [
          'Check your official bank account statement or passbook for actual debit/credit entries.',
          'Contact your remitter bank or UPI PSP support with your transaction reference.'
        ],
        importantLimitations: [
          'This record is synthetic demonstration data and not connected to live bank or NPCI systems.',
          'FinGuard cannot determine actual payment outcomes when record fields conflict or are missing.'
        ]
      });
      setAiLoading(false);
      return;
    }

    const systemPrompt = `You are FinGuard AI Resolution Copilot, an informational UPI status explainer operating strictly on top of a rule-based engine.
STRICT RULES:
1. Only explain the exact facts provided in the rule-engine payload. Never invent transaction details, bank confirmations, RRN outcomes, or settlement statuses.
2. Never state that a reversal has been initiated, queued, processed, or completed unless that exact state is explicitly present in the provided status or reversalStatus fields.
3. Never claim that a bank has confirmed a refund.
4. Do NOT present T+1 or 24-48 hours as a universal refund timeline. Explain that RBI turnaround time (TAT) and compensation rules (under RBI/2019-20/67) depend on the specific transaction scenario (e.g., P2P vs. P2M, remitter debit vs. beneficiary timeout), and if the applicable rule cannot be established from the record, advise the user to check directly with their bank. Clearly distinguish regulatory reference guidance from simulated demonstration timelines.
5. If any information is missing or contradictory, explicitly state that you cannot determine the actual payment or reversal status.
6. Output plain text only inside JSON fields with NO Markdown formatting characters (no asterisks, hashes, or backticks).`;

    const minimalPayload = {
      paymentStatus: transaction.status,
      failureCategory: transaction.failureCategory,
      reasonCode: transaction.reasonCode,
      debitStatus: transaction.debitStatus,
      reversalState: transaction.reversalStatus,
      dataPartition: 'SYNTHETIC_DEMONSTRATION_RECORD'
    };

    const userQuery = `Explain this rule-engine transaction state strictly adhering to all guardrails:\n${JSON.stringify(
      minimalPayload,
      null,
      2
    )}`;

    const apiKey =
      (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_GEMINI_API_KEY) || '';

    if (!apiKey) {
      setAiError(
        'Gemini API key not configured. Add VITE_GEMINI_API_KEY=your_key to your .env file (locally) or Vercel Environment Variables to enable live AI explanations.'
      );
      setAiLoading(false);
      return;
    }

    const listRes = await fetch(
     `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
   );
   const listData = await listRes.json();
   const validModel =
     listData?.models?.find(
       m =>
         m.name.includes('flash') &&
         m.supportedGenerationMethods?.includes('generateContent')
     )?.name || 'models/gemini-1.5-flash';

   const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

    const payload = {
  contents: [
    {
      role: 'user',
      parts: [
        {
          text: `${systemPrompt}\n\nRespond ONLY with a valid JSON object (no markdown backticks) matching this exact structure:\n{"whatHappened":"...","errorCodeMeaning":"...","wasAccountDebited":"...","nextSteps":["..."],"importantLimitations":["..."]}\n\n${userQuery}`
        }
      ]
    }
  ]
};

    const maxRetries = 3;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const result = await response.json();
        const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (rawText) {
          const parsed = JSON.parse(rawText);
          setAiStructuredOutput({
            whatHappened: cleanText(parsed.whatHappened),
            errorCodeMeaning: cleanText(parsed.errorCodeMeaning),
            wasAccountDebited: cleanText(parsed.wasAccountDebited),
            nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps.map(cleanText) : [],
            importantLimitations: Array.isArray(parsed.importantLimitations)
              ? parsed.importantLimitations.map(cleanText)
              : []
          });
          setAiLoading(false);
          return;
        } else {
          throw new Error('Empty response from Gemini');
        }
      } catch (err) {
        if (attempt === maxRetries) {
          setAiError(
            `API Error: ${err.message}`
          );
          setAiLoading(false);
          return;
        }
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  };

  const scenarioTestShortcuts = useMemo(() => {
    const findBy = predicate => allTransactions.find(predicate);
    return [
      {
        label: 'Failed (Not Debited)',
        txn: findBy(t => t.status === 'Failed' && t.debitStatus === 'Not Debited')
      },
      {
        label: 'Debited-Not-Credited',
        txn: findBy(t => t.status === 'Failed' && t.debitStatus === 'Debited')
      },
      {
        label: 'Pending Outcome',
        txn: findBy(t => t.status === 'Pending')
      },
      {
        label: 'Reversal Completed',
        txn: findBy(t => t.status === 'Reversal Completed')
      }
    ].filter(item => item.txn);
  }, [allTransactions]);

  const isFailedOrReversing = ['Failed', 'Reversal Initiated', 'Reversal Completed', 'Pending'].includes(
    transaction.status
  );

  const steps = [
    {
      title: '1. Payment Initiated via PSP App',
      desc: `Simulated request originated on ${transaction.pspApp} (${transaction.remitterBank}).`,
      done: true
    },
    {
      title: '2. NPCI Switch & Remitter CBS Routing',
      desc: `RRN ${transaction.rrn} routed for debit authorization.`,
      done: true
    },
    {
      title: `3. Transaction Outcome: ${transaction.status}`,
      desc: `${transaction.reasonCode} • Account Debit State: ${transaction.debitStatus}`,
      done: transaction.status !== 'Pending'
    },
    {
      title: '4. Auto-Reversal Eligibility Check',
      desc:
        transaction.debitStatus === 'Debited' && transaction.status !== 'Successful'
          ? 'Debit recorded without confirmed beneficiary credit; reversal timelines depend on the specific UPI scenario under RBI guidelines.'
          : 'No reversal required based on current recorded debit/status fields.',
      done: ['Reversal Initiated', 'Reversal Completed'].includes(transaction.status)
    },
    {
      title: '5. Reversal Settlement Confirmation',
      desc: `Current synthetic state: ${transaction.reversalStatus}.`,
      done: transaction.status === 'Reversal Completed'
    }
  ];

  const getSuggestedNextAction = () => {
    if (transaction.status === 'Successful') {
      return 'Transaction is marked Successful in the simulation. No dispute action required.';
    }
    if (transaction.status === 'Pending') {
      return 'Outcome is still marked Pending in the rule engine. Wait for final bank/switch status confirmation or simulate the next stage.';
    }
    if (transaction.debitStatus === 'Not Debited') {
      return 'Funds are recorded as Not Debited. You may safely retry the payment through your UPI app.';
    }
    if (transaction.status === 'Reversal Completed') {
      return 'Simulated reversal state is marked Reversal Completed. In an actual scenario, verify the credit entry on your official bank statement.';
    }
    return 'Amount is recorded as Debited on a non-successful transaction. Applicable reversal timelines depend on the transaction scenario (P2P vs. P2M) under RBI circular RBI/2019-20/67; check with your bank or log a demo complaint for tracking.';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900">Transaction Resolution Centre</h1>
            <DataProvenanceTag type="SYNTHETIC" />
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Interactive rule-based resolution timeline for demonstration transactions. Not connected to live bank switches.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-sm">
          <label className="text-xs font-semibold text-slate-600">Select Demo Txn:</label>
          <select
            value={transaction.id}
            onChange={e => onSelectTxnId(e.target.value)}
            className="text-xs font-mono font-bold text-slate-900 bg-transparent focus:outline-none"
          >
            {allTransactions.slice(0, 30).map(t => (
              <option key={t.id} value={t.id}>
                {t.id} ({t.status})
              </option>
            ))}
          </select>
        </div>
      </div>

      {scenarioTestShortcuts.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-600 mr-1">Test Synthetic Scenarios:</span>
          {scenarioTestShortcuts.map(sc => (
            <button
              key={sc.label}
              onClick={() => onSelectTxnId(sc.txn.id)}
              className={`px-2.5 py-1 rounded-lg border font-medium transition ${
                transaction.id === sc.txn.id
                  ? 'bg-blue-50 border-blue-600 text-blue-800 font-semibold'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {sc.label} ({sc.txn.id})
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-slate-500">{transaction.id}</span>
            <StatusBadge status={transaction.status} />
          </div>

          <div>
            <div className="text-xs text-slate-500">Transaction Amount</div>
            <div className="text-3xl font-bold text-slate-900">
              ₹{transaction.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-slate-100 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Simulated RRN</span>
              <span className="font-mono font-semibold text-slate-800">{transaction.rrn}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Timestamp</span>
              <span className="font-semibold text-slate-800">
                {new Date(transaction.timestamp).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Remitter Bank</span>
              <span className="font-semibold text-slate-800">{transaction.remitterBank}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Debit Status</span>
              <span className="font-semibold text-slate-800">{transaction.debitStatus}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Reversal State</span>
              <span className="font-semibold text-slate-800">{transaction.reversalStatus}</span>
            </div>
            <div className="pt-2">
              <span className="text-slate-500 block mb-1">Reason Code</span>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-[11px] text-slate-800">
                {transaction.reasonCode}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2">
            {isFailedOrReversing && transaction.status !== 'Reversal Completed' && (
              <button
                onClick={() => onSimulateNextStage(transaction.id)}
                className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition"
              >
                Simulate Next Resolution Stage
              </button>
            )}
            <button
              onClick={() => onRaiseComplaint(transaction.id)}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
            >
              Log Demo Complaint Against Transaction
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <h2 className="text-base font-bold text-slate-900">Simulated Resolution Timeline</h2>
            <div className="space-y-4">
              {steps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-3.5">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                      step.done ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {step.done ? '✓' : idx + 1}
                  </div>
                  <div className="flex-1 pb-4 border-b border-slate-100 last:border-none">
                    <div className="text-xs font-bold text-slate-900">{step.title}</div>
                    <p className="text-xs text-slate-600 mt-0.5">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-blue-900">
              Suggested Next Action &amp; Regulatory Reference
            </div>
            <p className="text-xs text-blue-950 leading-relaxed">{getSuggestedNextAction()}</p>
            <p className="text-[11px] text-blue-800 pt-1">
              <strong>Informational Note:</strong> RBI Circular RBI/2019-20/67 outlines turnaround time (TAT) and compensation rules that vary by specific transaction scenario (such as P2P vs. merchant P2M). If the applicable rule cannot be established from the displayed state, check directly with your bank. FinGuard does not guarantee refund dates or issue bank confirmations.
            </p>
          </div>

          <div className="bg-white border border-blue-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-blue-50 text-blue-700 border border-blue-200">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    AI Resolution &amp; Reason-Code Copilot
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Read-only explanation of rule-engine fields powered by Gemini
                  </p>
                </div>
              </div>

              <button
                onClick={generateAiResolutionGuidance}
                disabled={aiLoading}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Explaining Record...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{aiStructuredOutput ? 'Refresh Explanation' : 'Explain with AI'}</span>
                  </>
                )}
              </button>
            </div>

            {aiError && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                {aiError}
              </div>
            )}

            {aiStructuredOutput ? (
              <div className="space-y-3 pt-1">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <h4 className="text-xs font-bold text-slate-900">What happened?</h4>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {aiStructuredOutput.whatHappened}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <h4 className="text-xs font-bold text-slate-900">What does the error code mean?</h4>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {aiStructuredOutput.errorCodeMeaning}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <h4 className="text-xs font-bold text-slate-900">Was the account debited?</h4>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {aiStructuredOutput.wasAccountDebited}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200 space-y-1.5">
                  <h4 className="text-xs font-bold text-blue-950">What should the user do next?</h4>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-slate-800">
                    {aiStructuredOutput.nextSteps.map((item, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1.5">
                  <h4 className="text-xs font-bold text-amber-950">Important limitations</h4>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-amber-900">
                    {aiStructuredOutput.importantLimitations.map((item, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              !aiLoading &&
              !aiError && (
                <p className="text-xs text-slate-500">
                  Click <strong>Explain with AI</strong> to generate a structured breakdown of the recorded status ({transaction.status}), debit state ({transaction.debitStatus}), and reason code ({transaction.reasonCode}).
                </p>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 8. SCREEN E, F, G: COMPLAINT CREATION, TRACKING & ADMIN OPS QUEUE
// ============================================================================
function ComplaintCreateScreen({ transactions, preselectedTxnId, currentUser, onCreateComplaint }) {
  const eligibleTxns = useMemo(
    () => transactions.filter(t => t.status !== 'Successful'),
    [transactions]
  );

  const [selectedTxn, setSelectedTxn] = useState(
    preselectedTxnId || eligibleTxns[0]?.id || transactions[0]?.id || ''
  );
  const [category, setCategory] = useState('Debited but Not Credited');
  const [priority, setPriority] = useState('High');
  const [description, setDescription] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = e => {
    e.preventDefault();
    if (!selectedTxn) {
      setErrorMsg('Please select a synthetic transaction reference.');
      return;
    }
    if (description.trim().length < 10) {
      setErrorMsg('Please enter at least 10 characters describing the issue (do not include UPI PINs or OTPs).');
      return;
    }
    setErrorMsg('');
    const newComplaint = {
      id: `FG-CMP-${Math.floor(4006 + Math.random() * 5000)}`,
      transactionId: selectedTxn,
      category,
      description: description.trim(),
      status: 'Open',
      priority,
      submittedBy: currentUser.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      adminNote: '',
      isSynthetic: true
    };
    onCreateComplaint(newComplaint);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-bold text-slate-900">Raise Demonstration Complaint</h1>
          <DataProvenanceTag type="SYNTHETIC" />
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Document an unresolved synthetic transaction issue and generate a trackable FinGuard complaint reference.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
            {errorMsg}
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Synthetic Transaction Reference
          </label>
          <select
            value={selectedTxn}
            onChange={e => setSelectedTxn(e.target.value)}
            className="w-full px-3 py-2.5 text-xs border border-slate-300 rounded-xl bg-white font-mono"
          >
            {eligibleTxns.slice(0, 50).map(t => (
              <option key={t.id} value={t.id}>
                {t.id} • ₹{t.amount} • {t.remitterBank} ({t.status})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Issue Category</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 text-xs border border-slate-300 rounded-xl bg-white"
            >
              <option value="Debited but Not Credited">Debited but Not Credited</option>
              <option value="Reversal Delayed Beyond T+1">Reversal Delayed Beyond T+1</option>
              <option value="Pending Transaction Outcome">Pending Transaction Outcome</option>
              <option value="Duplicate Debit">Duplicate Debit</option>
              <option value="Status Clarity Request">Status Clarity Request</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Priority Level</label>
            <select
              value={priority}
              onChange={e => setPriority(e.target.value)}
              className="w-full px-3 py-2.5 text-xs border border-slate-300 rounded-xl bg-white"
            >
              <option value="High">High (Debited Funds Impacted)</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Issue Description (Never enter UPI PIN, OTP, or bank passwords)
          </label>
          <textarea
            rows={4}
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Describe the payment failure or reversal delay..."
            className="w-full px-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-blue-600"
          />
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-700 text-white text-xs font-semibold transition"
        >
          Submit Demonstration Complaint
        </button>
      </form>
    </div>
  );
}

function ComplaintTrackingScreen({
  complaints,
  escalationHoursThreshold,
  onEscalateComplaint,
  onNavigateCreate
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900">My Demonstration Complaints</h1>
            <DataProvenanceTag type="SYNTHETIC" />
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Track resolution status and escalate unresolved demo tickets exceeding {escalationHoursThreshold}h SLA.
          </p>
        </div>
        <button
          onClick={onNavigateCreate}
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-700 text-white text-xs font-semibold transition"
        >
          + New Demo Complaint
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {complaints.map(cmp => {
          const ageHours = Math.max(1, (Date.now() - new Date(cmp.createdAt)) / 3600000);
          const eligibleToEscalate =
            cmp.status !== 'Resolved' && cmp.status !== 'Escalated' && ageHours >= escalationHoursThreshold;

          return (
            <div
              key={cmp.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-900">{cmp.id}</span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="font-mono text-xs text-blue-700 font-semibold">{cmp.transactionId}</span>
                  <StatusBadge status={cmp.status} />
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {cmp.priority} Priority
                  </span>
                </div>
                <div className="text-sm font-bold text-slate-900">{cmp.category}</div>
                <p className="text-xs text-slate-600">{cmp.description}</p>
                {cmp.adminNote && (
                  <div className="text-[11px] text-indigo-800 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-lg inline-block">
                    <strong>Ops Note:</strong> {cmp.adminNote}
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:items-end gap-2 shrink-0">
                <span className="text-[11px] text-slate-400">Age: {ageHours.toFixed(0)}h elapsed</span>
                {eligibleToEscalate && (
                  <button
                    onClick={() => onEscalateComplaint(cmp.id)}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition"
                  >
                    Escalate Demo Ticket
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AdminComplaintQueueScreen({ complaints, onUpdateComplaintStatus }) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [noteDrafts, setNoteDrafts] = useState({});

  const filtered = complaints.filter(c => statusFilter === 'ALL' || c.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900">Payment Ops — Admin Complaint Queue</h1>
            <DataProvenanceTag type="SYNTHETIC" />
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Triage simulated user complaints, attach operational notes, and update resolution statuses in local storage.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs font-semibold border border-slate-300 rounded-xl bg-white"
        >
          <option value="ALL">All Queue Statuses ({complaints.length})</option>
          <option value="Open">Open</option>
          <option value="Under Review">Under Review</option>
          <option value="Escalated">Escalated</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase">
                <th className="py-3 px-4">Ticket / Txn</th>
                <th className="py-3 px-4">Category &amp; Summary</th>
                <th className="py-3 px-4">Current Status</th>
                <th className="py-3 px-4">Ops Resolution Note</th>
                <th className="py-3 px-4 text-right">Update Workflow</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(cmp => (
                <tr key={cmp.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <div className="font-mono font-bold text-slate-900">{cmp.id}</div>
                    <div className="font-mono text-[11px] text-blue-700">{cmp.transactionId}</div>
                  </td>
                  <td className="py-3 px-4 max-w-xs">
                    <div className="font-bold text-slate-900">{cmp.category}</div>
                    <div className="text-slate-600 line-clamp-2">{cmp.description}</div>
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={cmp.status} />
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="text"
                      placeholder={cmp.adminNote || 'Add ops note...'}
                      value={noteDrafts[cmp.id] ?? ''}
                      onChange={e => setNoteDrafts({ ...noteDrafts, [cmp.id]: e.target.value })}
                      className="w-48 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                    />
                  </td>
                  <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      onClick={() => onUpdateComplaintStatus(cmp.id, 'Under Review', noteDrafts[cmp.id])}
                      className="px-2.5 py-1 rounded-lg border border-slate-300 hover:bg-slate-100 font-semibold"
                    >
                      Review
                    </button>
                    <button
                      onClick={() => onUpdateComplaintStatus(cmp.id, 'Escalated', noteDrafts[cmp.id])}
                      className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 font-semibold"
                    >
                      Escalate
                    </button>
                    <button
                      onClick={() => onUpdateComplaintStatus(cmp.id, 'Resolved', noteDrafts[cmp.id])}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 font-semibold"
                    >
                      Resolve
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 9. SCREEN H: ANALYTICS & AUTOMATED INSIGHTS
// ============================================================================
function AnalyticsScreen({
  realNetworkKPIs,
  syntheticWorkflowKPIs,
  automatedRealInsights,
  importAuditMeta
}) {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analytics &amp; Automated Insights</h1>
        <p className="text-sm text-slate-500 mt-1">
          Mathematically verified observations derived from imported public payment data alongside isolated synthetic Ops metrics.
        </p>
      </div>

      {/* Automated Rule-Based Insights from Real Data */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">1. Data-Supported Ecosystem Insights</h2>
          <DataProvenanceTag type="REAL" verified={importAuditMeta.isCsvVerified} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {automatedRealInsights.map((ins, i) => (
            <div
              key={i}
              className={`p-4 rounded-xl border text-xs space-y-1 ${
                ins.type === 'positive'
                  ? 'bg-emerald-50/60 border-emerald-200'
                  : ins.type === 'warning'
                  ? 'bg-amber-50/60 border-amber-200'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="font-bold text-slate-900">{ins.title}</div>
              <p className="text-slate-600 leading-relaxed">{ins.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Average Ticket Size Trend Chart */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">2. Average UPI Transaction Value Trend (₹)</h2>
          <p className="text-xs text-slate-500">
            Computed per reporting period as (Settled Value in ₹ Cr × 10⁷) ÷ (Volume in Mn × 10⁶).
          </p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={realNetworkKPIs?.chartSeries || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="avgTicketINR"
                name="Avg Ticket (₹)"
                stroke="#0f172a"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Simulated Operations Performance Metrics */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">3. Simulated Complaint Operations Metrics</h2>
          <DataProvenanceTag type="SYNTHETIC" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <KPICard
            title="Demo Resolution Rate"
            value={`${syntheticWorkflowKPIs.resolutionRate.toFixed(1)}%`}
            badge="SIMULATED"
            accentColor="emerald"
          />
          <KPICard
            title="Avg Resolution Time"
            value={`${syntheticWorkflowKPIs.avgResolutionHours.toFixed(1)} hrs`}
            badge="SIMULATED"
            accentColor="blue"
          />
          <KPICard
            title="Demo Escalation Rate"
            value={`${syntheticWorkflowKPIs.escalationRate.toFixed(1)}%`}
            badge="SIMULATED"
            accentColor="amber"
          />
          <KPICard
            title="Max Pending Ageing"
            value={`${syntheticWorkflowKPIs.maxPendingAgeHours.toFixed(0)} hrs`}
            badge="SIMULATED"
            accentColor="rose"
          />
          <KPICard
            title="Repeat Complaint Rate"
            value={`${syntheticWorkflowKPIs.repeatComplaintRate.toFixed(1)}%`}
            badge="SIMULATED"
            accentColor="navy"
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 10. SCREEN I: CSV UPLOAD, SCHEMA MAPPING & VALIDATION STUDIO
// ============================================================================
function CsvUploadScreen({
  setPublicAggregateData,
  setSyntheticTransactions,
  setImportAuditMeta,
  publicAggregateData,
  syntheticTransactions
}) {
  const [importMode, setImportMode] = useState('AGGREGATE');
  const [fileName, setFileName] = useState('');
  const [rawHeaders, setRawHeaders] = useState([]);
  const [rawRows, setRawRows] = useState([]);
  const [columnMapping, setColumnMapping] = useState({});
  const [validationReport, setValidationReport] = useState(null);
  const [importSuccess, setImportSuccess] = useState('');

  const targetSchemas = {
    AGGREGATE: [
      { key: 'period', label: 'Reporting Period (YYYY-MM)', required: true },
      { key: 'label', label: 'Display Month Label', required: false },
      { key: 'totalVolumeMn', label: 'Total Volume (Mn)', required: true },
      { key: 'totalValueCr', label: 'Total Value (₹ Cr)', required: true },
      { key: 'banksLiveOnUpi', label: 'Banks Live on UPI', required: false },
      { key: 'approvedVolumeMn', label: 'Approved Volume (Mn) [Optional]', required: false },
      { key: 'techDeclineVolumeMn', label: 'Technical Decline Vol (Mn) [Optional]', required: false },
      { key: 'businessDeclineVolumeMn', label: 'Business Decline Vol (Mn) [Optional]', required: false },
      { key: 'source', label: 'Dataset Source Name', required: false }
    ],
    SYNTHETIC: [
      { key: 'id', label: 'Transaction Reference ID', required: true },
      { key: 'timestamp', label: 'Timestamp (ISO)', required: true },
      { key: 'amount', label: 'Amount (INR)', required: true },
      { key: 'remitterBank', label: 'Remitter Bank', required: true },
      { key: 'status', label: 'Transaction Status', required: true },
      { key: 'debitStatus', label: 'Debit Status', required: false },
      { key: 'reversalStatus', label: 'Reversal Status', required: false }
    ]
  };

  const parseCsvText = (text, name, mode) => {
    const lines = text
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(Boolean);
    if (lines.length < 2) return;

    const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    const rows = lines.slice(1).map(line => {
      const cells = line.split(',').map(c => c.trim().replace(/^"|"$/g, ''));
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = cells[idx] ?? '';
      });
      return obj;
    });

    setFileName(name);
    setRawHeaders(headers);
    setRawRows(rows);
    setImportSuccess('');

    // Auto-map matching column names
    const autoMap = {};
    targetSchemas[mode].forEach(field => {
      const match = headers.find(
        h => h.toLowerCase() === field.key.toLowerCase() || h.toLowerCase().includes(field.key.toLowerCase())
      );
      if (match) autoMap[field.key] = match;
    });
    setColumnMapping(autoMap);
    validateMappedData(rows, autoMap, mode);
  };

  const validateMappedData = (rows, mapping, mode) => {
    let missingValues = 0;
    let invalidRecords = 0;
    let duplicateRecords = 0;
    const seenKeys = new Set();

    rows.forEach(r => {
      const primaryKey = r[mapping[mode === 'AGGREGATE' ? 'period' : 'id']];
      if (!primaryKey) {
        missingValues++;
        invalidRecords++;
        return;
      }
      if (seenKeys.has(primaryKey)) {
        duplicateRecords++;
      } else {
        seenKeys.add(primaryKey);
      }

      const numField = mode === 'AGGREGATE' ? mapping.totalVolumeMn : mapping.amount;
      if (!numField || r[numField] === '' || isNaN(Number(r[numField]))) {
        invalidRecords++;
      }
    });

    setValidationReport({
      totalRows: rows.length,
      validRows: Math.max(0, rows.length - invalidRecords),
      duplicateRecords,
      missingValues,
      invalidRecords
    });
  };

  const handleFileUpload = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = evt => {
      parseCsvText(String(evt.target?.result || ''), file.name, importMode);
    };
    reader.readAsText(file);
  };

  const loadSampleCsv = () => {
    const sample = [
      'period,label,totalVolumeMn,totalValueCr,banksLiveOnUpi,source',
      '2025-01,Jan 2025,16996.00,2348037.12,647,NPCI UPI Product Statistics (Uploaded CSV)',
      '2025-02,Feb 2025,16106.19,2196481.69,653,NPCI UPI Product Statistics (Uploaded CSV)',
      '2025-03,Mar 2025,18301.51,2477221.61,661,NPCI UPI Product Statistics (Uploaded CSV)'
    ].join('\n');
    setImportMode('AGGREGATE');
    parseCsvText(sample, 'npci_upi_q4_fy25_verified.csv', 'AGGREGATE');
  };

  const confirmImport = () => {
    if (!rawRows.length || !validationReport) return;

    if (importMode === 'AGGREGATE') {
      const mapped = rawRows
        .filter(r => r[columnMapping.period] && !isNaN(Number(r[columnMapping.totalVolumeMn])))
        .map(r => ({
          period: r[columnMapping.period],
          label: r[columnMapping.label] || r[columnMapping.period],
          totalVolumeMn: Number(r[columnMapping.totalVolumeMn]),
          totalValueCr: Number(r[columnMapping.totalValueCr] || 0),
          banksLiveOnUpi: columnMapping.banksLiveOnUpi ? Number(r[columnMapping.banksLiveOnUpi]) : null,
          approvedVolumeMn: columnMapping.approvedVolumeMn ? Number(r[columnMapping.approvedVolumeMn]) : null,
          techDeclineVolumeMn: columnMapping.techDeclineVolumeMn ? Number(r[columnMapping.techDeclineVolumeMn]) : null,
          businessDeclineVolumeMn: columnMapping.businessDeclineVolumeMn
            ? Number(r[columnMapping.businessDeclineVolumeMn])
            : null,
          source: (columnMapping.source && r[columnMapping.source]) || `Uploaded CSV (${fileName})`,
          lastUpdated: new Date().toISOString().slice(0, 10)
        }));

      if (mapped.length > 0) {
        setPublicAggregateData(mapped);
        setImportAuditMeta({
          isCsvVerified: true,
          importedFileName: fileName,
          recordsImported: mapped.length,
          duplicateRecords: validationReport.duplicateRecords,
          missingValues: validationReport.missingValues,
          invalidRecords: validationReport.invalidRecords,
          lastSuccessfulImport: new Date().toISOString()
        });
        setImportSuccess(`Imported ${mapped.length} aggregate reporting periods and refreshed all dashboard KPIs.`);
      }
    } else {
      const mappedTxns = rawRows
        .filter(r => r[columnMapping.id] && !isNaN(Number(r[columnMapping.amount])))
        .map((r, idx) => ({
          id: r[columnMapping.id],
          rrn: `5099${String(100000 + idx)}`,
          timestamp: r[columnMapping.timestamp] || new Date().toISOString(),
          amount: Number(r[columnMapping.amount]),
          remitterBank: r[columnMapping.remitterBank] || 'Demo Bank',
          pspApp: 'Uploaded CSV',
          status: r[columnMapping.status] || 'Failed',
          failureCategory: 'Uploaded CSV Record',
          reasonCode: 'CSV-IMPORT',
          debitStatus: r[columnMapping.debitStatus] || 'Debited',
          reversalStatus: r[columnMapping.reversalStatus] || 'Pending Verification',
          isSynthetic: true
        }));

      if (mappedTxns.length > 0) {
        setSyntheticTransactions(mappedTxns);
        setImportSuccess(`Imported ${mappedTxns.length} synthetic demonstration transactions.`);
      }
    }
  };

  const exportCurrentCsv = () => {
    const rows = importMode === 'AGGREGATE' ? publicAggregateData : syntheticTransactions;
    if (!rows.length) return;
    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(','),
      ...rows.map(row => headers.map(h => JSON.stringify(row[h] ?? '')).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = importMode === 'AGGREGATE' ? 'finguard_public_aggregates.csv' : 'finguard_synthetic_txns.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">CSV Data Import &amp; Schema Mapping</h1>
          <p className="text-sm text-slate-500 mt-1">
            Upload external NPCI/RBI CSV files or demonstration logs with explicit schema mapping and row validation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadSampleCsv}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            Load Sample NPCI CSV
          </button>
          <button
            onClick={exportCurrentCsv}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Active CSV</span>
          </button>
        </div>
      </div>

      {importSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{importSuccess}</span>
        </div>
      )}

      {/* Upload Box */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-bold text-slate-700">Target Dataset Partition:</span>
          <button
            onClick={() => setImportMode('AGGREGATE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
              importMode === 'AGGREGATE'
                ? 'bg-blue-50 border-blue-600 text-blue-800'
                : 'border-slate-200 text-slate-600'
            }`}
          >
            Public Aggregate Statistics
          </button>
          <button
            onClick={() => setImportMode('SYNTHETIC')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
              importMode === 'SYNTHETIC'
                ? 'bg-amber-50 border-amber-600 text-amber-900'
                : 'border-slate-200 text-slate-600'
            }`}
          >
            Synthetic Demonstration Transactions
          </button>
        </div>

        <label className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition bg-slate-50/50">
          <FileSpreadsheet className="w-8 h-8 text-blue-600 mb-2" />
          <span className="text-xs font-bold text-slate-900">
            Click to select a .CSV file from your computer
          </span>
          <span className="text-[11px] text-slate-500 mt-1">
            Supports custom column headers via interactive schema mapping below
          </span>
          <input type="file" accept=".csv,text/csv" onChange={handleFileUpload} className="hidden" />
        </label>
      </div>

      {/* Schema Mapping & Validation Results */}
      {rawHeaders.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">Schema Mapping: {fileName}</h2>
              <p className="text-xs text-slate-500">
                Detected {rawHeaders.length} CSV columns across {rawRows.length} rows. Unmapped columns are never silently fabricated.
              </p>
            </div>
            <button
              onClick={confirmImport}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
            >
              Confirm &amp; Refresh Analytics
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {targetSchemas[importMode].map(field => (
              <div key={field.key} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {field.label} {field.required && <span className="text-rose-600">*</span>}
                </label>
                <select
                  value={columnMapping[field.key] || ''}
                  onChange={e => {
                    const updated = { ...columnMapping, [field.key]: e.target.value };
                    setColumnMapping(updated);
                    validateMappedData(rawRows, updated, importMode);
                  }}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="">-- Unmapped / Unavailable --</option>
                  {rawHeaders.map(h => (
                    <option key={h} value={h}>
                      CSV: {h}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {validationReport && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">Total Rows</div>
                <div className="text-base font-bold text-slate-900">{validationReport.totalRows}</div>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="text-[11px] text-emerald-700">Valid Rows</div>
                <div className="text-base font-bold text-emerald-900">{validationReport.validRows}</div>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                <div className="text-[11px] text-amber-700">Duplicates</div>
                <div className="text-base font-bold text-amber-900">{validationReport.duplicateRecords}</div>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                <div className="text-[11px] text-amber-700">Missing Values</div>
                <div className="text-base font-bold text-amber-900">{validationReport.missingValues}</div>
              </div>
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
                <div className="text-[11px] text-rose-700">Invalid Rows</div>
                <div className="text-base font-bold text-rose-900">{validationReport.invalidRecords}</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 11. SCREEN J: DATA SOURCES, METHODOLOGY & DEPLOYMENT REPOSITORY
// ============================================================================
function DataSourcesScreen({
  publicAggregateData,
  syntheticTransactions,
  syntheticComplaints,
  realNetworkKPIs,
  syntheticWorkflowKPIs,
  importAuditMeta
}) {
  const [copiedKey, setCopiedKey] = useState('');

  const copyText = (key, content) => {
    navigator.clipboard?.writeText(content);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const kpiMethodologyRows = [
    {
      name: 'Total UPI Transaction Volume',
      formula: 'Σ (monthly_volume_mn) across selected reporting periods',
      source: 'NPCI UPI Product Statistics',
      period: realNetworkKPIs?.periodRange || 'Unavailable',
      availability: 'Available in imported aggregate table',
      status: 'CALCULATED (Real Data)'
    },
    {
      name: 'Total Settled UPI Value',
      formula: 'Σ (monthly_value_cr) across selected reporting periods',
      source: 'NPCI UPI Product Statistics',
      period: realNetworkKPIs?.periodRange || 'Unavailable',
      availability: 'Available in imported aggregate table',
      status: 'CALCULATED (Real Data)'
    },
    {
      name: 'Average Transaction Value (INR)',
      formula: '(Total Settled Value in ₹ Cr × 10⁷) ÷ (Total Volume in Mn × 10⁶)',
      source: 'Derived from NPCI UPI Product Statistics',
      period: realNetworkKPIs?.periodRange || 'Unavailable',
      availability: 'Available (derived from volume & value)',
      status: 'CALCULATED (Real Data)'
    },
    {
      name: 'Participating Banks Live on UPI',
      formula: 'latest(banks_live_on_upi) in selected window',
      source: 'NPCI UPI Product Statistics',
      period: realNetworkKPIs?.periodRange || 'Unavailable',
      availability: realNetworkKPIs?.hasBanksLive ? 'Available' : 'Unavailable',
      status: realNetworkKPIs?.hasBanksLive ? 'CALCULATED (Real Data)' : 'UNAVAILABLE'
    },
    {
      name: 'Approval / Technical Decline / Business Decline Rates',
      formula: '(Decline or Approved Volume ÷ Total Volume) × 100',
      source: 'Requires internal switch / bank numerator CSV',
      period: realNetworkKPIs?.periodRange || 'Unavailable',
      availability: realNetworkKPIs?.hasApprovedCol
        ? 'Available via uploaded CSV'
        : 'Unavailable in public NPCI aggregate statistics',
      status: realNetworkKPIs?.hasApprovedCol ? 'CALCULATED (CSV)' : 'UNAVAILABLE'
    },
    {
      name: 'Demo Complaint Resolution Rate (North Star)',
      formula: '(Resolved Demo Complaints ÷ Total Demo Complaints) × 100',
      source: 'FinGuard Local Sandbox Storage',
      period: 'Current Demonstration Session',
      availability: `${syntheticComplaints.length} synthetic complaint records`,
      status: 'SIMULATED (Demo Data)'
    }
  ];

  const deploymentFiles = {
    'package.json': `{
  "name": "finguard-upi-resolution-platform",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "lucide-react": "^0.460.0",
    "papaparse": "^5.4.1",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "recharts": "^2.13.3"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.3",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.49",
    "tailwindcss": "^3.4.15",
    "vite": "^5.4.11"
  }
}`,
    'supabase_schema.sql': `-- FinGuard Optional Supabase Persistence Schema with Row Level Security
CREATE TABLE IF NOT EXISTS demo_complaints (
  id TEXT PRIMARY KEY,
  transaction_id TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Open', 'Under Review', 'Escalated', 'Resolved')),
  priority TEXT NOT NULL,
  admin_note TEXT,
  is_synthetic BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE demo_complaints ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read access to demo complaints"
  ON demo_complaints FOR SELECT USING (true);

CREATE POLICY "Allow insert of synthetic complaints"
  ON demo_complaints FOR INSERT WITH CHECK (is_synthetic = true);`
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Data Sources, Methodology &amp; Deployment Repository</h1>
        <p className="text-sm text-slate-500 mt-1">
          Complete audit trail of official NPCI/RBI reporting sources, regulatory references, KPI formulas, and CSV validation state.
        </p>
      </div>

      {/* 1. Official Source Documentation */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">1. Official Public Data Source Documentation</h2>
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
              importAuditMeta.isCsvVerified
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            {importAuditMeta.isCsvVerified
              ? 'VERIFIED (Session CSV Checked)'
              : 'UNVERIFIED REFERENCE SAMPLE (Upload CSV to Verify)'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SOURCE_DOCUMENTATION.map((src, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="font-bold text-slate-900">{src.reportName}</div>
              <div>
                <strong>Publisher:</strong> {src.publisher}
              </div>
              <div>
                <strong>Reporting Period:</strong> {src.reportingPeriod}
              </div>
              <div>
                <strong>Publication Cadence:</strong> {src.publicationDate}
              </div>
              <div>
                <strong>Imported File Name:</strong>{' '}
                <span className="font-mono">{importAuditMeta.importedFileName}</span>
              </div>
              <div className="pt-1">
                <a
                  href={src.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-700 font-semibold inline-flex items-center gap-1 hover:underline"
                >
                  <span>Official Publisher Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <p className="text-[11px] text-slate-600 pt-1 border-t border-slate-200">
                <strong>Known Limitation:</strong> {src.limitations}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Regulatory Reference (Separated from Transaction Datasets) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
        <h2 className="text-base font-bold text-slate-900">2. Regulatory Reference (Non-Statistical Policy Document)</h2>
        {REGULATORY_REFERENCES.map((reg, idx) => (
          <div key={idx} className="p-4 rounded-xl bg-blue-50/50 border border-blue-200 text-xs space-y-1.5">
            <div className="font-bold text-slate-900">{reg.title}</div>
            <div className="text-slate-700">
              <strong>Circular No.:</strong> {reg.circularNo} • <strong>Effective Date:</strong> {reg.effectiveDate}
            </div>
            <p className="text-slate-600">{reg.summary}</p>
            <a
              href={reg.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="text-blue-700 font-semibold inline-flex items-center gap-1 hover:underline"
            >
              <span>View RBI Circular Reference</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        ))}
      </div>

      {/* 3. KPI Methodology Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">3. KPI Calculation Methodology &amp; Availability Matrix</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase">
                <th className="py-2.5 px-3">KPI Name</th>
                <th className="py-2.5 px-3">Mathematical Formula</th>
                <th className="py-2.5 px-3">Exact Source</th>
                <th className="py-2.5 px-3">Reporting Period</th>
                <th className="py-2.5 px-3">Derivation Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {kpiMethodologyRows.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-bold text-slate-900">{row.name}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-700">{row.formula}</td>
                  <td className="py-2.5 px-3 text-slate-600">{row.source}</td>
                  <td className="py-2.5 px-3 text-slate-600">{row.period}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Data Validation Summary */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">4. Data Validation &amp; Partition Audit Summary</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-slate-500">CSV Records Imported</div>
            <div className="text-base font-bold text-slate-900 mt-1">{importAuditMeta.recordsImported}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-slate-500">Duplicate Records</div>
            <div className="text-base font-bold text-slate-900 mt-1">{importAuditMeta.duplicateRecords}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-slate-500">Missing Values</div>
            <div className="text-base font-bold text-slate-900 mt-1">{importAuditMeta.missingValues}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-slate-500">Invalid Records</div>
            <div className="text-base font-bold text-slate-900 mt-1">{importAuditMeta.invalidRecords}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-slate-500">Synthetic Txns</div>
            <div className="text-base font-bold text-amber-800 mt-1">{syntheticTransactions.length} (Demo)</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-slate-500">Last CSV Import</div>
            <div className="text-xs font-bold text-slate-900 mt-1">
              {importAuditMeta.lastSuccessfulImport
                ? new Date(importAuditMeta.lastSuccessfulImport).toLocaleDateString('en-IN')
                : 'Unavailable'}
            </div>
          </div>
        </div>
      </div>

      {/* 5. Deployment Artifacts */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">5. Deployment-Ready Configuration Artifacts</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {Object.entries(deploymentFiles).map(([fname, content]) => (
            <div key={fname} className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-2 bg-slate-900 text-white text-xs font-mono flex items-center justify-between">
                <span>{fname}</span>
                <button
                  onClick={() => copyText(fname, content)}
                  className="inline-flex items-center gap-1 text-[11px] bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded"
                >
                  {copiedKey === fname ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === fname ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="p-3 bg-slate-950 text-slate-300 text-[11px] overflow-x-auto max-h-48">
                {content}
              </pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 12. SCREEN K: SETTINGS & SANDBOX CONTROLS
// ============================================================================
function SettingsScreen({
  escalationHoursThreshold,
  setEscalationHoursThreshold,
  onResetDemoData,
  currentUser,
  setCurrentUser
}) {
  const [resetBanner, setResetBanner] = useState(false);

  const handleReset = () => {
    onResetDemoData();
    setResetBanner(true);
    setTimeout(() => setResetBanner(false), 3500);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Platform Settings &amp; Demo Controls</h1>
        <p className="text-sm text-slate-500 mt-1">
          Configure demonstration escalation rules, switch role personas, or reset local sandbox storage.
        </p>
      </div>

      {resetBanner && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Sandbox datasets, synthetic transactions, and complaint logs have been restored to factory defaults.</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <h2 className="text-base font-bold text-slate-900">1. Demonstration Role Switcher</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => setCurrentUser(DEMO_USERS.customer)}
            className={`p-4 rounded-xl border text-left transition ${
              currentUser.role === 'CUSTOMER'
                ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-600'
                : 'border-slate-200 hover:bg-slate-50'
            }`}
          >
            <div className="text-xs font-bold uppercase tracking-wider text-blue-700">Customer Persona</div>
            <div className="text-sm font-bold text-slate-900 mt-1">{DEMO_USERS.customer.name}</div>
            <div className="text-xs text-slate-500 mt-0.5">{DEMO_USERS.customer.handle}</div>
          </button>

          <button
            onClick={() => setCurrentUser(DEMO_USERS.admin)}
            className={`p-4 rounded-xl border text-left transition ${
              currentUser.role === 'ADMIN'
                ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-600'
                : 'border-slate-200 hover:bg-slate-50'
            }`}
          >
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-700">Payment Ops Admin</div>
            <div className="text-sm font-bold text-slate-900 mt-1">{DEMO_USERS.admin.name}</div>
            <div className="text-xs text-slate-500 mt-0.5">{DEMO_USERS.admin.handle}</div>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">2. Escalation SLA Rule Configuration</h2>
        <p className="text-xs text-slate-500">
          Minimum elapsed hours before an unresolved synthetic complaint becomes eligible for escalation in the demonstration workflow.
        </p>
        <div className="flex items-center gap-4">
          <input
            type="number"
            min="1"
            max="168"
            value={escalationHoursThreshold}
            onChange={e => setEscalationHoursThreshold(Math.max(1, Number(e.target.value)))}
            className="w-28 px-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg"
          />
          <span className="text-xs text-slate-600">hours from complaint submission</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-rose-200 p-6 shadow-sm space-y-3">
        <h2 className="text-base font-bold text-rose-900">3. Reset Local Demonstration State</h2>
        <p className="text-xs text-slate-600">
          Clears all locally modified synthetic transactions, newly created complaints, and imported CSV overrides in{' '}
          <code>localStorage</code>.
        </p>
        <button
          onClick={handleReset}
          className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-2 transition"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset Sandbox to Factory Defaults</span>
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// 13. MAIN APPLICATION SHELL & STATE ORCHESTRATOR
// ============================================================================
export default function App() {
  const [activeScreen, setActiveScreen] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(DEMO_USERS.customer);
  const [selectedPeriodFilter, setSelectedPeriodFilter] = useState('ALL');
  const [escalationHoursThreshold, setEscalationHoursThreshold] = useState(24);

  const [publicAggregateData, setPublicAggregateData] = useState(() => {
    try {
      const saved = localStorage.getItem('finguard_public_agg_v3');
      return saved ? JSON.parse(saved) : INITIAL_PUBLIC_AGGREGATE_DATA;
    } catch {
      return INITIAL_PUBLIC_AGGREGATE_DATA;
    }
  });

  const [syntheticTransactions, setSyntheticTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem('finguard_synth_txns_v3');
      return saved ? JSON.parse(saved) : INITIAL_SYNTHETIC_TRANSACTIONS;
    } catch {
      return INITIAL_SYNTHETIC_TRANSACTIONS;
    }
  });

  const [syntheticComplaints, setSyntheticComplaints] = useState(() => {
    try {
      const saved = localStorage.getItem('finguard_synth_complaints_v3');
      return saved ? JSON.parse(saved) : INITIAL_SYNTHETIC_COMPLAINTS;
    } catch {
      return INITIAL_SYNTHETIC_COMPLAINTS;
    }
  });

  const [importAuditMeta, setImportAuditMeta] = useState(() => {
    try {
      const saved = localStorage.getItem('finguard_import_audit_v3');
      return saved
        ? JSON.parse(saved)
        : {
            isCsvVerified: false,
            importedFileName: 'Unavailable (Using bundled reference sample)',
            recordsImported: 0,
            duplicateRecords: 0,
            missingValues: 0,
            invalidRecords: 0,
            lastSuccessfulImport: null
          };
    } catch {
      return {
        isCsvVerified: false,
        importedFileName: 'Unavailable (Using bundled reference sample)',
        recordsImported: 0,
        duplicateRecords: 0,
        missingValues: 0,
        invalidRecords: 0,
        lastSuccessfulImport: null
      };
    }
  });

  const [selectedTxnId, setSelectedTxnId] = useState(INITIAL_SYNTHETIC_TRANSACTIONS[0]?.id || '');
  const [preselectedComplaintTxnId, setPreselectedComplaintTxnId] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('finguard_public_agg_v3', JSON.stringify(publicAggregateData));
    } catch {}
  }, [publicAggregateData]);

  useEffect(() => {
    try {
      localStorage.setItem('finguard_synth_txns_v3', JSON.stringify(syntheticTransactions));
    } catch {}
  }, [syntheticTransactions]);

  useEffect(() => {
    try {
      localStorage.setItem('finguard_synth_complaints_v3', JSON.stringify(syntheticComplaints));
    } catch {}
  }, [syntheticComplaints]);

  useEffect(() => {
    try {
      localStorage.setItem('finguard_import_audit_v3', JSON.stringify(importAuditMeta));
    } catch {}
  }, [importAuditMeta]);

  const filteredPublicData = useMemo(() => {
    if (!publicAggregateData || publicAggregateData.length === 0) return [];
    if (selectedPeriodFilter === 'ALL') return publicAggregateData;
    if (selectedPeriodFilter === 'LAST_6') return publicAggregateData.slice(-6);
    if (selectedPeriodFilter === 'LAST_3') return publicAggregateData.slice(-3);
    return publicAggregateData.filter(d => d.period === selectedPeriodFilter);
  }, [publicAggregateData, selectedPeriodFilter]);

  const realNetworkKPIs = useMemo(() => {
    if (!filteredPublicData || filteredPublicData.length === 0) return null;

    const totalVolMn = filteredPublicData.reduce((acc, r) => acc + Number(r.totalVolumeMn || 0), 0);
    const totalValCr = filteredPublicData.reduce((acc, r) => acc + Number(r.totalValueCr || 0), 0);
    const avgTxnValueINR = totalVolMn > 0 ? (totalValCr * 10000000) / (totalVolMn * 1000000) : null;

    const latest = filteredPublicData[filteredPublicData.length - 1];
    const prev = filteredPublicData.length > 1 ? filteredPublicData[filteredPublicData.length - 2] : null;
    const first = filteredPublicData[0];

    const momVolDelta =
      prev && Number(prev.totalVolumeMn) > 0
        ? ((Number(latest.totalVolumeMn) - Number(prev.totalVolumeMn)) / Number(prev.totalVolumeMn)) * 100
        : null;

    const hasBanksLive = filteredPublicData.some(
      r => r.banksLiveOnUpi !== null && r.banksLiveOnUpi !== undefined && !isNaN(Number(r.banksLiveOnUpi))
    );
    const latestBanksLive =
      latest.banksLiveOnUpi !== null && latest.banksLiveOnUpi !== undefined ? Number(latest.banksLiveOnUpi) : null;
    const banksDelta =
      hasBanksLive && first.banksLiveOnUpi !== null && latestBanksLive !== null
        ? latestBanksLive - Number(first.banksLiveOnUpi)
        : null;

    const hasApprovedCol = filteredPublicData.some(
      r => r.approvedVolumeMn !== null && r.approvedVolumeMn !== undefined && !isNaN(Number(r.approvedVolumeMn))
    );

    const chartSeries = filteredPublicData.map(r => {
      const vol = Number(r.totalVolumeMn || 0);
      const val = Number(r.totalValueCr || 0);
      return {
        ...r,
        avgTicketINR: vol > 0 ? Math.round((val * 10000000) / (vol * 1000000)) : 0
      };
    });

    const periodRange =
      filteredPublicData.length === 1
        ? filteredPublicData[0].label
        : `${filteredPublicData[0].label} – ${latest.label}`;

    return {
      totalVolMn,
      totalValCr,
      avgTxnValueINR,
      momVolDelta,
      hasBanksLive,
      latestBanksLive,
      banksDelta,
      hasApprovedCol,
      chartSeries,
      periodRange,
      source: latest.source || 'NPCI UPI Product Statistics',
      lastUpdated: latest.lastUpdated || 'Unavailable'
    };
  }, [filteredPublicData]);

  const syntheticWorkflowKPIs = useMemo(() => {
    const totalTxns = syntheticTransactions.length;
    const failedOrPendingCount = syntheticTransactions.filter(
      t => t.status === 'Failed' || t.status === 'Pending' || t.status === 'Reversal Initiated'
    ).length;

    const totalComplaints = syntheticComplaints.length;
    const resolvedComplaints = syntheticComplaints.filter(c => c.status === 'Resolved').length;
    const escalatedCount = syntheticComplaints.filter(c => c.status === 'Escalated').length;
    const openComplaints = syntheticComplaints.filter(c => c.status !== 'Resolved').length;

    const resolutionRate = totalComplaints > 0 ? (resolvedComplaints / totalComplaints) * 100 : 0;
    const escalationRate = totalComplaints > 0 ? (escalatedCount / totalComplaints) * 100 : 0;

    const resolvedList = syntheticComplaints.filter(c => c.status === 'Resolved');
    const avgResolutionHours =
      resolvedList.length > 0
        ? resolvedList.reduce((acc, c) => {
            const diff = (new Date(c.updatedAt) - new Date(c.createdAt)) / 3600000;
            return acc + Math.max(0.5, diff);
          }, 0) / resolvedList.length
        : 0;

    const openList = syntheticComplaints.filter(c => c.status !== 'Resolved');
    const maxPendingAgeHours =
      openList.length > 0
        ? Math.max(...openList.map(c => Math.max(1, (Date.now() - new Date(c.createdAt)) / 3600000)))
        : 0;

    const txnComplaintCounts = {};
    syntheticComplaints.forEach(c => {
      txnComplaintCounts[c.transactionId] = (txnComplaintCounts[c.transactionId] || 0) + 1;
    });
    const repeatTxns = Object.values(txnComplaintCounts).filter(count => count > 1).length;
    const uniqueComplainedTxns = Object.keys(txnComplaintCounts).length;
    const repeatComplaintRate = uniqueComplainedTxns > 0 ? (repeatTxns / uniqueComplainedTxns) * 100 : 0;

    return {
      totalTxns,
      failedOrPendingCount,
      totalComplaints,
      resolvedComplaints,
      escalatedCount,
      openComplaints,
      resolutionRate,
      escalationRate,
      avgResolutionHours,
      maxPendingAgeHours,
      repeatComplaintRate
    };
  }, [syntheticTransactions, syntheticComplaints]);

  const automatedRealInsights = useMemo(() => {
    if (!filteredPublicData || filteredPublicData.length < 2) {
      return [
        {
          type: 'neutral',
          title: 'Single Reporting Period Selected',
          detail: 'Select at least 2 reporting periods to compute period-over-period ecosystem volume and value trends.'
        }
      ];
    }

    const first = filteredPublicData[0];
    const latest = filteredPublicData[filteredPublicData.length - 1];
    const volGrowth = ((Number(latest.totalVolumeMn) - Number(first.totalVolumeMn)) / Number(first.totalVolumeMn)) * 100;
    const valGrowth = ((Number(latest.totalValueCr) - Number(first.totalValueCr)) / Number(first.totalValueCr)) * 100;

    const list = [
      {
        type: volGrowth >= 0 ? 'positive' : 'warning',
        title: `Ecosystem Volume ${volGrowth >= 0 ? 'Expanded' : 'Contracted'} by ${Math.abs(volGrowth).toFixed(2)}%`,
        detail: `Monthly UPI transaction volume moved from ${Number(first.totalVolumeMn).toLocaleString('en-IN')} Mn (${first.label}) to ${Number(latest.totalVolumeMn).toLocaleString('en-IN')} Mn (${latest.label}).`
      },
      {
        type: 'neutral',
        title: `Transaction Value Changed by ${valGrowth >= 0 ? '+' : ''}${valGrowth.toFixed(2)}%`,
        detail: `Monthly settled value moved from ₹${Number(first.totalValueCr).toLocaleString('en-IN')} Cr (${first.label}) to ₹${Number(latest.totalValueCr).toLocaleString('en-IN')} Cr (${latest.label}).`
      }
    ];

    if (realNetworkKPIs?.hasBanksLive && realNetworkKPIs.banksDelta !== null) {
      list.push({
        type: 'positive',
        title: `Live UPI Member Banks ${realNetworkKPIs.banksDelta >= 0 ? 'Increased' : 'Changed'} by ${realNetworkKPIs.banksDelta}`,
        detail: `Participating banks live on UPI moved from ${first.banksLiveOnUpi} (${first.label}) to ${latest.banksLiveOnUpi} (${latest.label}).`
      });
    }

    if (!realNetworkKPIs?.hasApprovedCol) {
      list.push({
        type: 'warning',
        title: 'Decline & Reversal Trend Insights Unavailable',
        detail: 'Official NPCI UPI Product Statistics do not include technical decline, business decline, or auto-reversal counts. Upload an enriched CSV to unlock decline insights.'
      });
    }

    return list;
  }, [filteredPublicData, realNetworkKPIs]);

  const handleResetDemoData = () => {
    localStorage.removeItem('finguard_public_agg_v3');
    localStorage.removeItem('finguard_synth_txns_v3');
    localStorage.removeItem('finguard_synth_complaints_v3');
    localStorage.removeItem('finguard_import_audit_v3');
    setPublicAggregateData(INITIAL_PUBLIC_AGGREGATE_DATA);
    setSyntheticTransactions(INITIAL_SYNTHETIC_TRANSACTIONS);
    setSyntheticComplaints(INITIAL_SYNTHETIC_COMPLAINTS);
    setImportAuditMeta({
      isCsvVerified: false,
      importedFileName: 'Unavailable (Using bundled reference sample)',
      recordsImported: 0,
      duplicateRecords: 0,
      missingValues: 0,
      invalidRecords: 0,
      lastSuccessfulImport: null
    });
  };

  const navItems = [
    { id: 'landing', label: 'Product Case Study', icon: BookOpen },
    { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
    { id: 'explorer', label: 'Transaction Explorer', icon: Search },
    { id: 'resolution', label: 'Resolution Centre', icon: Activity },
    { id: 'complaint-create', label: 'Raise Complaint', icon: FilePlus2 },
    { id: 'complaint-track', label: 'My Complaints', icon: ClipboardList },
    { id: 'admin-queue', label: 'Admin Ops Queue', icon: ShieldAlert },
    { id: 'analytics', label: 'Analytics & Insights', icon: BarChart3 },
    { id: 'csv-upload', label: 'CSV Import & Schema', icon: UploadCloud },
    { id: 'data-sources', label: 'Data & Methodology', icon: Database },
    { id: 'settings', label: 'Settings & Reset', icon: Settings }
  ];

  const selectedTransaction =
    syntheticTransactions.find(t => t.id === selectedTxnId) || syntheticTransactions[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Top Compliance & Non-Affiliation Banner */}
      <div className="bg-slate-950 text-slate-300 text-[11px] px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5 text-blue-400 shrink-0" />
          <span>
            <strong>FinGuard Informational Companion:</strong> Independent PM &amp; Fintech portfolio platform. Not affiliated with NPCI, RBI, or any bank. Never enter UPI PINs, OTPs, or passwords.
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-slate-400">
            Active Role: <strong className="text-white">{currentUser.name}</strong> ({currentUser.role})
          </span>
        </div>
      </div>

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-white border-r border-slate-200 shrink-0">
          <div className="p-5 border-b border-slate-100 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold shadow-sm">
              FG
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-slate-900">FinGuard</div>
              <div className="text-[11px] text-slate-500">UPI Resolution Companion</div>
            </div>
          </div>

          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {navItems.map(item => {
              const Icon = item.icon;
              const active = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveScreen(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                    active
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-100">
            <button
              onClick={() =>
                setCurrentUser(
                  currentUser.role === 'CUSTOMER' ? DEMO_USERS.admin : DEMO_USERS.customer
                )
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center justify-between transition"
            >
              <span>Switch to {currentUser.role === 'CUSTOMER' ? 'Ops Admin' : 'Customer'}</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Mobile Header */}
          <header className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-20">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center text-xs font-bold">
                FG
              </div>
              <span className="font-bold text-slate-900 text-sm">FinGuard</span>
            </div>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg border border-slate-200 text-slate-700"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </header>

          {mobileMenuOpen && (
            <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-1">
              {navItems.map(item => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveScreen(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold ${
                      activeScreen === item.id
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            {activeScreen === 'landing' && (
              <LandingCaseStudyScreen navigateTo={setActiveScreen} />
            )}

            {activeScreen === 'dashboard' && (
              <ChartErrorBoundary>
                <DashboardScreen
                  realNetworkKPIs={realNetworkKPIs}
                  syntheticWorkflowKPIs={syntheticWorkflowKPIs}
                  publicAggregateData={publicAggregateData}
                  selectedPeriodFilter={selectedPeriodFilter}
                  setSelectedPeriodFilter={setSelectedPeriodFilter}
                  navigateTo={setActiveScreen}
                  importAuditMeta={importAuditMeta}
                />
              </ChartErrorBoundary>
            )}

            {activeScreen === 'explorer' && (
              <ExplorerScreen
                publicAggregateData={publicAggregateData}
                syntheticTransactions={syntheticTransactions}
                onSelectTransaction={txn => {
                  setSelectedTxnId(txn.id);
                  setActiveScreen('resolution');
                }}
                importAuditMeta={importAuditMeta}
              />
            )}

            {activeScreen === 'resolution' && (
              <ResolutionCentreScreen
                transaction={selectedTransaction}
                allTransactions={syntheticTransactions}
                onSelectTxnId={setSelectedTxnId}
                onSimulateNextStage={txnId => {
                  setSyntheticTransactions(prev =>
                    prev.map(t => {
                      if (t.id !== txnId) return t;
                      if (t.status === 'Pending') {
                        return {
                          ...t,
                          status: 'Failed',
                          debitStatus: 'Debited',
                          reversalStatus: 'Auto-Reversal Queued'
                        };
                      }
                      if (t.status === 'Failed' || t.status === 'Reversal Initiated') {
                        return {
                          ...t,
                          status: 'Reversal Completed',
                          reversalStatus: 'Credited to Source Account'
                        };
                      }
                      return t;
                    })
                  );
                }}
                onRaiseComplaint={txnId => {
                  setPreselectedComplaintTxnId(txnId);
                  setActiveScreen('complaint-create');
                }}
              />
            )}

            {activeScreen === 'complaint-create' && (
              <ComplaintCreateScreen
                transactions={syntheticTransactions}
                preselectedTxnId={preselectedComplaintTxnId}
                currentUser={currentUser}
                onCreateComplaint={newComplaint => {
                  setSyntheticComplaints(prev => [newComplaint, ...prev]);
                  setActiveScreen('complaint-track');
                }}
              />
            )}

            {activeScreen === 'complaint-track' && (
              <ComplaintTrackingScreen
                complaints={syntheticComplaints}
                escalationHoursThreshold={escalationHoursThreshold}
                onEscalateComplaint={complaintId => {
                  setSyntheticComplaints(prev =>
                    prev.map(c =>
                      c.id === complaintId
                        ? { ...c, status: 'Escalated', priority: 'High', updatedAt: new Date().toISOString() }
                        : c
                    )
                  );
                }}
                onNavigateCreate={() => setActiveScreen('complaint-create')}
              />
            )}

            {activeScreen === 'admin-queue' && (
              <AdminComplaintQueueScreen
                complaints={syntheticComplaints}
                onUpdateComplaintStatus={(complaintId, newStatus, note) => {
                  setSyntheticComplaints(prev =>
                    prev.map(c =>
                      c.id === complaintId
                        ? {
                            ...c,
                            status: newStatus,
                            adminNote: note || c.adminNote,
                            updatedAt: new Date().toISOString()
                          }
                        : c
                    )
                  );
                }}
              />
            )}

            {activeScreen === 'analytics' && (
              <ChartErrorBoundary>
                <AnalyticsScreen
                  realNetworkKPIs={realNetworkKPIs}
                  syntheticWorkflowKPIs={syntheticWorkflowKPIs}
                  automatedRealInsights={automatedRealInsights}
                  importAuditMeta={importAuditMeta}
                />
              </ChartErrorBoundary>
            )}

            {activeScreen === 'csv-upload' && (
              <CsvUploadScreen
                setPublicAggregateData={setPublicAggregateData}
                setSyntheticTransactions={setSyntheticTransactions}
                setImportAuditMeta={setImportAuditMeta}
                publicAggregateData={publicAggregateData}
                syntheticTransactions={syntheticTransactions}
              />
            )}

            {activeScreen === 'data-sources' && (
              <DataSourcesScreen
                publicAggregateData={publicAggregateData}
                syntheticTransactions={syntheticTransactions}
                syntheticComplaints={syntheticComplaints}
                realNetworkKPIs={realNetworkKPIs}
                syntheticWorkflowKPIs={syntheticWorkflowKPIs}
                importAuditMeta={importAuditMeta}
              />
            )}

            {activeScreen === 'settings' && (
              <SettingsScreen
                escalationHoursThreshold={escalationHoursThreshold}
                setEscalationHoursThreshold={setEscalationHoursThreshold}
                onResetDemoData={handleResetDemoData}
                currentUser={currentUser}
                setCurrentUser={setCurrentUser}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}