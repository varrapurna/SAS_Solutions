import { useState, useEffect } from 'react';
import { useTheme } from '@/context/ThemeContext';
import {
  ArrowRight,
  Moon,
  Sun,
  BarChart3,
  Brain,
  FileText,
  Database,
  Users,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Upload,
  Play,
  Menu,
  X,
  Zap,
  Shield,
  LineChart,
  PieChart,
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

// ─── Logo ────────────────────────────────────────────────────────────────────
function SasLogo({ size = 32 }: { size?: number }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" width={size} height={size} xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="10" fill="#6366F1" />
      <rect x="8" y="22" width="6" height="12" rx="1.5" fill="white" opacity="0.9" />
      <rect x="17" y="14" width="6" height="20" rx="1.5" fill="white" />
      <rect x="26" y="8" width="6" height="26" rx="1.5" fill="white" opacity="0.9" />
      <path d="M32 12L35 16" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

// ─── Dashboard Mockup SVG ─────────────────────────────────────────────────────
function DashboardMockup() {
  return (
    <svg viewBox="0 0 640 420" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto drop-shadow-2xl">
      <rect width="640" height="420" rx="16" fill="#1e293b" />
      {/* Title bar */}
      <rect width="640" height="36" rx="16" fill="#0f172a" />
      <rect y="20" width="640" height="16" fill="#0f172a" />
      <circle cx="18" cy="18" r="5" fill="#ef4444" opacity="0.7" />
      <circle cx="34" cy="18" r="5" fill="#f59e0b" opacity="0.7" />
      <circle cx="50" cy="18" r="5" fill="#22c55e" opacity="0.7" />
      {/* Sidebar */}
      <rect x="0" y="36" width="130" height="384" fill="#0f172a" />
      <rect x="10" y="56" width="110" height="28" rx="8" fill="#6366F1" opacity="0.2" />
      <rect x="20" y="64" width="60" height="10" rx="5" fill="#6366F1" />
      {[0,1,2,3,4].map(i => <rect key={i} x="20" y={104+i*36} width="80" height="10" rx="5" fill="#334155" opacity="0.6" />)}
      {/* KPI Cards */}
      {[0,1,2,3].map(i => (
        <g key={i}>
          <rect x={145+i*122} y="50" width="112" height="68" rx="10" fill="#0f172a" />
          <rect x={155+i*122} y="60" width="50" height="6" rx="3" fill="#334155" />
          <rect x={155+i*122} y="74" width="70" height="14" rx="4" fill={['#6366F1','#14b8a6','#f59e0b','#22c55e'][i]} opacity="0.8" />
          <rect x={155+i*122} y="96" width="40" height="6" rx="3" fill="#22c55e" opacity="0.6" />
        </g>
      ))}
      {/* Area Chart */}
      <rect x="145" y="130" width="300" height="150" rx="10" fill="#0f172a" />
      <rect x="155" y="140" width="100" height="8" rx="4" fill="#334155" />
      <path d="M155 250 Q180 220 210 230 Q240 240 270 210 Q300 180 330 195 Q360 210 390 185 Q420 160 440 170 L440 270 L155 270 Z" fill="#6366F1" opacity="0.12" />
      <path d="M155 250 Q180 220 210 230 Q240 240 270 210 Q300 180 330 195 Q360 210 390 185 Q420 160 440 170" stroke="#6366F1" strokeWidth="2" fill="none" />
      {[0,1,2,3].map(i => <line key={i} x1="155" y1={160+i*30} x2="440" y2={160+i*30} stroke="#334155" strokeWidth="0.5" opacity="0.5" />)}
      {/* Pie Chart */}
      <rect x="455" y="130" width="170" height="150" rx="10" fill="#0f172a" />
      <rect x="465" y="140" width="80" height="8" rx="4" fill="#334155" />
      <circle cx="530" cy="210" r="45" fill="none" stroke="#334155" strokeWidth="1" />
      <path d="M530 210 L530 165 A45 45 0 0 1 569 232 Z" fill="#6366F1" opacity="0.85" />
      <path d="M530 210 L569 232 A45 45 0 0 1 510 253 Z" fill="#14b8a6" opacity="0.85" />
      <path d="M530 210 L510 253 A45 45 0 0 1 491 188 Z" fill="#f59e0b" opacity="0.85" />
      <path d="M530 210 L491 188 A45 45 0 0 1 530 165 Z" fill="#ef4444" opacity="0.85" />
      {/* Bottom Table */}
      <rect x="145" y="292" width="480" height="118" rx="10" fill="#0f172a" />
      <rect x="155" y="302" width="100" height="8" rx="4" fill="#334155" />
      <rect x="155" y="318" width="460" height="20" rx="4" fill="#1e293b" />
      {['Product','Revenue','Orders','Region','Growth'].map((h,i) => (
        <rect key={h} x={160+i*92} y="324" width={h==='Product'?60:40} height="6" rx="3" fill="#6366F1" opacity="0.5" />
      ))}
      {[0,1,2].map(i => (
        <g key={i}>
          <rect x="155" y={346+i*20} width="460" height="18" rx="3" fill={i%2===0?'#1e293b':'transparent'} opacity="0.4" />
          {[0,1,2,3,4].map(j => <rect key={j} x={160+j*92} y={351+i*20} width={j===0?55:35} height="6" rx="3" fill="#475569" opacity={0.4+j*0.05} />)}
        </g>
      ))}
    </svg>
  );
}

// ─── Features ─────────────────────────────────────────────────────────────────
const features = [
  {
    icon: BarChart3,
    title: 'KPI Dashboard',
    desc: 'See your total revenue, orders, average order value, and unique customers at a glance — filterable by date range and dataset.',
    color: '#6366F1',
    bg: 'rgba(99,102,241,0.08)',
  },
  {
    icon: LineChart,
    title: 'Advanced Analytics',
    desc: 'Drill into revenue trends, daily sales, top products, customer segments, and regional performance across 5 detailed tabs.',
    color: '#14b8a6',
    bg: 'rgba(20,184,166,0.08)',
  },
  {
    icon: Brain,
    title: 'ML Classification',
    desc: 'Train Random Forest, XGBoost, Decision Tree, or Logistic Regression models on your data. See predictions, confidence scores, and feature importance.',
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.08)',
  },
  {
    icon: FileText,
    title: 'PDF Report Generation',
    desc: 'Generate professional reports from your data instantly. Download them as PDFs to share with your team or stakeholders.',
    color: '#ec4899',
    bg: 'rgba(236,72,153,0.08)',
  },
  {
    icon: Database,
    title: 'CSV Data Upload',
    desc: 'Drag and drop your sales CSV files. The system automatically parses, validates, and stores your data for analysis.',
    color: '#22c55e',
    bg: 'rgba(34,197,94,0.08)',
  },
  {
    icon: Users,
    title: 'User & Role Management',
    desc: 'Admin and user roles with separate permissions. Manage your team, monitor login history, and control access levels.',
    color: '#8b5cf6',
    bg: 'rgba(139,92,246,0.08)',
  },
];

// ─── Steps ────────────────────────────────────────────────────────────────────
const steps = [
  {
    icon: Upload,
    title: 'Upload a CSV File',
    desc: 'Go to Data Management, drag and drop your sales CSV. The platform reads your columns, validates the data, and stores it instantly.',
  },
  {
    icon: PieChart,
    title: 'Explore Your Analytics',
    desc: 'Open the Dashboard and Analytics pages. See your revenue trends, category breakdowns, top products, and customer segments automatically.',
  },
  {
    icon: Brain,
    title: 'Run ML Classification',
    desc: 'Create a model, click Train, then Run Classification. The ML engine scores every record and shows you which features drive your results.',
  },
];

// ─── What it IS ───────────────────────────────────────────────────────────────
const whatItIs = [
  'A full-stack sales analytics web application',
  'Built with React, Django, and scikit-learn / XGBoost',
  'Supports CSV data upload and automatic parsing',
  'Real-time KPI cards, revenue charts, and sales breakdowns',
  'ML model training and prediction with confidence scores',
  'Role-based access: Admin and User roles',
  'PDF report generation and download',
  'Dark mode and light mode support',
];

// ─── FAQ ──────────────────────────────────────────────────────────────────────
const faqs = [
  {
    q: 'What kind of data does this platform work with?',
    a: 'It works with sales CSV files. Your CSV should contain columns like order ID, date, product, category, quantity, price, and region. The platform automatically detects and parses these columns.',
  },
  {
    q: 'What ML models are available?',
    a: 'The platform includes Random Forest, XGBoost, Decision Tree, Logistic Regression, and K-Means Clustering. You can also connect Hugging Face models for text-based classification.',
  },
  {
    q: 'What does the Analytics section show?',
    a: 'Five tabs: Overview (KPIs), Sales Trends (revenue over time), Products (top products table), Customers (segment breakdown), and Regional (performance by region).',
  },
  {
    q: 'What reports can I generate?',
    a: 'You can generate PDF reports based on your uploaded dataset. Reports include key metrics, charts, and summaries that you can download and share.',
  },
  {
    q: 'Who can access what?',
    a: 'Admins can access everything including Data Management, User Management, and all analytics. Users can access the Dashboard, Analytics, ML Classification, Reports, and Settings.',
  },
];

// ─── Tech Stack ───────────────────────────────────────────────────────────────
const stack = [
  { label: 'Frontend', items: 'React 18 · TypeScript · Vite · Tailwind CSS' },
  { label: 'Charts', items: 'Recharts · SVG visualizations' },
  { label: 'Backend', items: 'Django 5 · Django REST Framework' },
  { label: 'Machine Learning', items: 'scikit-learn · XGBoost · pandas · numpy' },
  { label: 'Auth', items: 'Custom JWT tokens · Role-based access control' },
  { label: 'Database', items: 'SQLite (dev) · PostgreSQL ready' },
];

// ─── Main Component ───────────────────────────────────────────────────────────
export function LandingPage({ onGetStarted }: LandingPageProps) {
  const { theme, setTheme } = useTheme();
  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { href: '#features', label: 'Features' },
    { href: '#how-it-works', label: 'How it Works' },
    { href: '#tech', label: 'Tech Stack' },
    { href: '#faq', label: 'FAQ' },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#0a0f1e] text-[#1e293b] dark:text-[#e2e8f0] transition-colors duration-300" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* ── NAVBAR ── */}
      <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/95 dark:bg-[#0a0f1e]/95 backdrop-blur-md shadow-sm border-b border-gray-100 dark:border-[#1e293b]' : 'bg-transparent'
      }`}>
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between h-16">
          <div className="flex items-center gap-2.5">
            <SasLogo size={34} />
            <span className="text-xl font-bold text-[#1e293b] dark:text-white tracking-tight">SAS</span>
            <span className="hidden sm:block text-xs font-medium text-[#6366F1] bg-[#6366F1]/10 px-2 py-0.5 rounded-full">Analytics</span>
          </div>

          <div className="hidden md:flex items-center gap-7">
            {navLinks.map(link => (
              <a key={link.href} href={link.href} className="text-sm text-[#64748b] dark:text-[#94a3b8] hover:text-[#6366F1] dark:hover:text-[#6366F1] transition-colors font-medium">
                {link.label}
              </a>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <button onClick={() => setTheme(isDark ? 'light' : 'dark')} className="p-2 rounded-lg text-[#64748b] dark:text-[#94a3b8] hover:bg-gray-100 dark:hover:bg-[#1e293b] transition-colors">
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button onClick={onGetStarted} className="px-4 py-2 text-sm font-medium text-[#6366F1] hover:bg-[#6366F1]/8 rounded-lg transition-colors">Sign In</button>
            <button onClick={onGetStarted} className="px-5 py-2.5 text-sm font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded-lg transition-colors shadow-sm">Get Started</button>
          </div>

          <div className="md:hidden flex items-center gap-2">
            <button onClick={() => setTheme(isDark ? 'light' : 'dark')} className="p-2 rounded-lg text-[#64748b] dark:text-[#94a3b8]">
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-[#1e293b] dark:text-white">
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-white dark:bg-[#0a0f1e] border-b border-gray-100 dark:border-[#1e293b] px-6 py-4 space-y-4">
            {navLinks.map(link => (
              <a key={link.href} href={link.href} onClick={() => setMobileMenuOpen(false)} className="block text-sm font-medium text-[#64748b] dark:text-[#94a3b8] hover:text-[#6366F1]">
                {link.label}
              </a>
            ))}
            <div className="pt-2 border-t border-gray-100 dark:border-[#1e293b] flex flex-col gap-2">
              <button onClick={onGetStarted} className="w-full py-2.5 text-sm font-semibold text-white bg-[#6366F1] rounded-lg hover:bg-[#4F46E5] transition-colors">Get Started</button>
            </div>
          </div>
        )}
      </nav>

      {/* ── HERO ── */}
      <section className="pt-28 pb-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#6366F1]/5 via-transparent to-[#14b8a6]/5 dark:from-[#6366F1]/8 dark:to-transparent pointer-events-none" />
        <div className="absolute top-20 right-0 w-[500px] h-[500px] bg-[#6366F1]/6 dark:bg-[#6366F1]/8 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-6xl mx-auto relative">
          <div className="flex justify-center mb-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 text-[#6366F1] text-sm font-medium">
              <Zap className="w-3.5 h-3.5" />
              Sales Analytics Platform — Built with React & Django
            </div>
          </div>

          <h1 className="text-center text-4xl md:text-6xl lg:text-[68px] font-bold text-[#0f172a] dark:text-white leading-[1.1] tracking-tight mb-6">
            Analyze Your Sales Data
            <br />
            <span className="text-[#6366F1]">with AI & ML</span>
          </h1>

          <p className="text-center text-lg md:text-xl text-[#64748b] dark:text-[#94a3b8] max-w-2xl mx-auto mb-4 leading-relaxed">
            SAS is a full-stack web application that turns raw sales CSV files into interactive dashboards, ML predictions, and PDF reports — all in one place.
          </p>
          <p className="text-center text-sm text-[#94a3b8] mb-10">
            Upload your data · Visualize insights · Train ML models · Generate reports
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <button onClick={onGetStarted} className="flex items-center gap-2 px-7 py-3.5 bg-[#6366F1] text-white font-semibold rounded-xl hover:bg-[#4F46E5] transition-all duration-200 hover:shadow-[0_8px_24px_rgba(99,102,241,0.35)] hover:-translate-y-0.5 text-base">
              Open Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={onGetStarted} className="flex items-center gap-2 px-7 py-3.5 bg-white dark:bg-[#1e293b] text-[#1e293b] dark:text-white font-semibold rounded-xl border border-gray-200 dark:border-[#334155] hover:border-[#6366F1] dark:hover:border-[#6366F1] transition-all duration-200 hover:-translate-y-0.5 text-base shadow-sm">
              <Play className="w-4 h-4 text-[#6366F1]" />
              Sign In
            </button>
          </div>

          {/* Dashboard Mockup */}
          <div className="relative mx-auto max-w-4xl">
            <div className="rounded-2xl border border-gray-200 dark:border-[#1e293b] overflow-hidden shadow-[0_32px_80px_rgba(0,0,0,0.12)] dark:shadow-[0_32px_80px_rgba(0,0,0,0.5)]">
              <DashboardMockup />
            </div>
          </div>
        </div>
      </section>

      {/* ── WHAT THIS PLATFORM IS ── */}
      <section className="py-16 px-6 bg-[#F8FAFC] dark:bg-[#0f172a] border-y border-gray-100 dark:border-[#1e293b]">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-12 items-start">
            <div className="flex-1">
              <p className="text-sm font-semibold text-[#6366F1] uppercase tracking-widest mb-3">What is SAS?</p>
              <h2 className="text-3xl md:text-4xl font-bold text-[#0f172a] dark:text-white mb-4 tracking-tight leading-tight">
                A real sales analytics
                <br />application you can use now
              </h2>
              <p className="text-[#64748b] dark:text-[#94a3b8] leading-relaxed">
                SAS (Sales Analytics System) is a complete web application that you run locally or deploy to a server. It connects a React frontend to a Django REST backend with a built-in machine learning pipeline. Upload any sales CSV and immediately start analyzing your data.
              </p>
            </div>
            <div className="flex-1">
              <ul className="space-y-3">
                {whatItIs.map(item => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-[#6366F1] flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-[#475569] dark:text-[#94a3b8]">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-[#6366F1] uppercase tracking-widest mb-3">Features</p>
            <h2 className="text-3xl md:text-5xl font-bold text-[#0f172a] dark:text-white mb-4 tracking-tight">
              Everything built and working
            </h2>
            <p className="text-lg text-[#64748b] dark:text-[#94a3b8] max-w-xl mx-auto">
              All features below are fully implemented and functional in the current version.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(f => (
              <div key={f.title} className="group p-7 rounded-2xl border border-gray-100 dark:border-[#1e293b] bg-white dark:bg-[#0f172a] hover:border-[#6366F1]/30 dark:hover:border-[#6366F1]/30 hover:shadow-[0_8px_32px_rgba(99,102,241,0.08)] dark:hover:shadow-[0_8px_32px_rgba(99,102,241,0.12)] transition-all duration-300">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5" style={{ background: f.bg }}>
                  <f.icon className="w-6 h-6" style={{ color: f.color }} />
                </div>
                <h3 className="text-lg font-semibold text-[#0f172a] dark:text-white mb-2">{f.title}</h3>
                <p className="text-sm text-[#64748b] dark:text-[#94a3b8] leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="py-24 px-6 bg-[#F8FAFC] dark:bg-[#0f172a] border-y border-gray-100 dark:border-[#1e293b]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-[#6366F1] uppercase tracking-widest mb-3">How it Works</p>
            <h2 className="text-3xl md:text-5xl font-bold text-[#0f172a] dark:text-white mb-4 tracking-tight">
              Three steps to insights
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 relative">
            <div className="hidden md:block absolute top-14 left-[calc(16.67%+2rem)] right-[calc(16.67%+2rem)] h-0.5 bg-gradient-to-r from-[#6366F1]/30 via-[#6366F1]/60 to-[#6366F1]/30" />
            {steps.map((s, i) => (
              <div key={s.title} className="flex flex-col items-center text-center">
                <div className="relative mb-6">
                  <div className="w-20 h-20 rounded-2xl bg-[#6366F1]/10 border border-[#6366F1]/20 flex items-center justify-center">
                    <s.icon className="w-8 h-8 text-[#6366F1]" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#6366F1] text-white text-xs font-bold flex items-center justify-center">{i + 1}</div>
                </div>
                <h3 className="text-xl font-semibold text-[#0f172a] dark:text-white mb-3">{s.title}</h3>
                <p className="text-sm text-[#64748b] dark:text-[#94a3b8] leading-relaxed max-w-xs">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TECH STACK ── */}
      <section id="tech" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-[#6366F1] uppercase tracking-widest mb-3">Tech Stack</p>
            <h2 className="text-3xl md:text-5xl font-bold text-[#0f172a] dark:text-white mb-4 tracking-tight">
              Built with modern technologies
            </h2>
            <p className="text-lg text-[#64748b] dark:text-[#94a3b8]">
              Every technology used is production-grade and open source.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {stack.map(s => (
              <div key={s.label} className="p-6 rounded-2xl border border-gray-100 dark:border-[#1e293b] bg-white dark:bg-[#0f172a]">
                <p className="text-xs font-semibold text-[#6366F1] uppercase tracking-widest mb-2">{s.label}</p>
                <p className="text-sm text-[#475569] dark:text-[#94a3b8]">{s.items}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DEMO CREDENTIALS ── */}
      <section className="py-16 px-6 bg-[#F8FAFC] dark:bg-[#0f172a] border-y border-gray-100 dark:border-[#1e293b]">
        <div className="max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6366F1]/10 text-[#6366F1] text-xs font-semibold mb-4">
            <Shield className="w-3.5 h-3.5" />
            Demo Access
          </div>
          <h2 className="text-2xl font-bold text-[#0f172a] dark:text-white mb-3">Try it right now</h2>
          <p className="text-[#64748b] dark:text-[#94a3b8] mb-8">Use these credentials to log in and explore the full platform.</p>
          <div className="grid sm:grid-cols-2 gap-4 text-left">
            <div className="p-5 rounded-xl border border-[#6366F1]/20 bg-[#6366F1]/5">
              <p className="text-xs font-semibold text-[#6366F1] uppercase mb-3">Admin Account</p>
              <div className="space-y-1.5 font-mono text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-[#94a3b8]">Email:</span>
                  <span className="text-[#0f172a] dark:text-white">admin@example.com</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#94a3b8]">Pass:</span>
                  <span className="text-[#0f172a] dark:text-white">adminpassword</span>
                </div>
              </div>
              <p className="text-xs text-[#94a3b8] mt-3">Full access — all features including User Management and Data Management</p>
            </div>
            <div className="p-5 rounded-xl border border-gray-200 dark:border-[#334155] bg-white dark:bg-[#1e293b]">
              <p className="text-xs font-semibold text-[#94a3b8] uppercase mb-3">User Account</p>
              <div className="space-y-1.5 font-mono text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-[#94a3b8]">Email:</span>
                  <span className="text-[#0f172a] dark:text-white">purna@gmail.com</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#94a3b8]">Pass:</span>
                  <span className="text-[#0f172a] dark:text-white">1234</span>
                </div>
              </div>
              <p className="text-xs text-[#94a3b8] mt-3">Standard access — Dashboard, Analytics, ML, Reports, Settings</p>
            </div>
          </div>
          <button onClick={onGetStarted} className="mt-8 flex items-center gap-2 px-7 py-3.5 bg-[#6366F1] text-white font-semibold rounded-xl hover:bg-[#4F46E5] transition-all mx-auto text-base">
            Open the Platform
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="py-24 px-6">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-[#6366F1] uppercase tracking-widest mb-3">FAQ</p>
            <h2 className="text-3xl md:text-4xl font-bold text-[#0f172a] dark:text-white mb-4 tracking-tight">Common questions</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="rounded-xl border border-gray-100 dark:border-[#1e293b] bg-white dark:bg-[#1e293b] overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 dark:hover:bg-[#0f172a]/50 transition-colors">
                  <span className="text-sm font-semibold text-[#0f172a] dark:text-white pr-4">{faq.q}</span>
                  {openFaq === i ? <ChevronUp className="w-4 h-4 text-[#6366F1] flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-[#94a3b8] flex-shrink-0" />}
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-5">
                    <p className="text-sm text-[#64748b] dark:text-[#94a3b8] leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="py-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#6366F1] to-[#4F46E5]" />
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-white/10 rounded-full blur-[80px]" />
        <div className="max-w-2xl mx-auto text-center relative">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight">
            Ready to analyze your sales data?
          </h2>
          <p className="text-indigo-100 text-lg mb-10 leading-relaxed">
            Sign in with the demo credentials and start exploring your data immediately.
          </p>
          <button onClick={onGetStarted} className="flex items-center gap-2 px-8 py-4 bg-white text-[#6366F1] font-bold rounded-xl hover:bg-indigo-50 transition-all duration-200 hover:shadow-lg text-base mx-auto">
            Get Started Now
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-[#0f172a] border-t border-[#1e293b] pt-12 pb-8 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-start justify-between gap-8 mb-10">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <SasLogo size={32} />
                <span className="text-lg font-bold text-white">SAS Analytics</span>
              </div>
              <p className="text-sm text-[#94a3b8] max-w-xs leading-relaxed">
                A full-stack sales analytics platform built with React, Django, and machine learning. Upload your CSV, visualize your data, and get ML-powered insights.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-8">
              <div>
                <h4 className="text-white font-semibold mb-3 text-sm">Platform</h4>
                <ul className="space-y-2">
                  {['Dashboard', 'Analytics', 'ML Classification', 'Reports', 'Data Management'].map(item => (
                    <li key={item}>
                      <button onClick={onGetStarted} className="text-sm text-[#94a3b8] hover:text-[#6366F1] transition-colors">{item}</button>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-3 text-sm">Access</h4>
                <ul className="space-y-2">
                  {['Sign In', 'Admin Panel', 'User Settings', 'API Docs'].map(item => (
                    <li key={item}>
                      <button onClick={onGetStarted} className="text-sm text-[#94a3b8] hover:text-[#6366F1] transition-colors">{item}</button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <div className="pt-6 border-t border-[#1e293b] flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="text-sm text-[#64748b]">© {new Date().getFullYear()} SAS Analytics. Built with React & Django.</p>
            <p className="text-sm text-[#64748b]">React · TypeScript · Django · scikit-learn · XGBoost</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
