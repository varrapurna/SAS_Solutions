import { ArrowRight, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

interface LandingPageProps {
  onGetStarted: () => void;
}

// SAS Logo component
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

// Hero Illustration - adapts to dark mode via CSS classes
function HeroIllustration() {
  return (
    <svg viewBox="0 0 500 400" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
      <ellipse cx="250" cy="350" rx="200" ry="30" className="fill-[#E8F5E9] dark:fill-[#1a2e1a]" />
      <rect x="140" y="60" width="220" height="160" rx="12" className="fill-[#263238] dark:fill-[#1e293b]" />
      <rect x="150" y="70" width="200" height="130" rx="6" fill="#6366F1" opacity="0.15" />
      <rect x="160" y="85" width="80" height="8" rx="4" fill="#6366F1" opacity="0.6" />
      <rect x="160" y="100" width="120" height="6" rx="3" fill="#6366F1" opacity="0.3" />
      <rect x="160" y="112" width="100" height="6" rx="3" fill="#6366F1" opacity="0.3" />
      <rect x="280" y="100" width="15" height="50" rx="3" fill="#6366F1" opacity="0.7" />
      <rect x="300" y="115" width="15" height="35" rx="3" fill="#6366F1" opacity="0.5" />
      <rect x="320" y="90" width="15" height="60" rx="3" fill="#6366F1" opacity="0.8" />
      <rect x="230" y="220" width="40" height="20" rx="2" className="fill-[#89939E] dark:fill-[#475569]" />
      <rect x="210" y="236" width="80" height="8" rx="4" className="fill-[#ABBED1] dark:fill-[#334155]" />
      <circle cx="100" cy="180" r="22" fill="#FFB74D" />
      <path d="M70 280 C70 240 80 220 100 220 C120 220 130 240 130 280" fill="#6366F1" />
      <rect x="82" y="250" width="36" height="6" rx="3" fill="#388E3B" />
      <path d="M125 240 L160 200" stroke="#FFB74D" strokeWidth="5" strokeLinecap="round" />
      <circle cx="400" cy="170" r="22" fill="#FFB74D" />
      <path d="M370 270 C370 230 380 210 400 210 C420 210 430 230 430 270" fill="#2196F3" />
      <rect x="375" y="230" width="30" height="40" rx="4" className="fill-[#263238] dark:fill-[#1e293b]" />
      <rect x="379" y="234" width="22" height="30" rx="2" fill="#6366F1" opacity="0.3" />
      <circle cx="80" cy="100" r="8" fill="#6366F1" opacity="0.3" />
      <circle cx="420" cy="90" r="6" fill="#2196F3" opacity="0.3" />
      <rect x="350" y="120" width="16" height="16" rx="3" fill="#FFC107" opacity="0.3" transform="rotate(15 358 128)" />
      <circle cx="440" cy="300" r="18" className="stroke-[#ABBED1] dark:stroke-[#475569]" strokeWidth="2" fill="none" />
      <circle cx="440" cy="300" r="8" className="stroke-[#ABBED1] dark:stroke-[#475569]" strokeWidth="2" fill="none" />
      <line x1="130" y1="190" x2="150" y2="150" className="stroke-[#ABBED1] dark:stroke-[#475569]" strokeWidth="1.5" strokeDasharray="4 4" />
      <line x1="370" y1="180" x2="350" y2="150" className="stroke-[#ABBED1] dark:stroke-[#475569]" strokeWidth="1.5" strokeDasharray="4 4" />
    </svg>
  );
}

function CommunityIcon({ type }: { type: 'membership' | 'association' | 'clubs' }) {
  if (type === 'membership') {
    return (
      <svg viewBox="0 0 60 60" fill="none" className="w-14 h-14">
        <circle cx="30" cy="30" r="28" className="fill-[#E8F5E9] dark:fill-[#1a2e1a]" />
        <circle cx="22" cy="24" r="6" stroke="#6366F1" strokeWidth="2" fill="none" />
        <circle cx="38" cy="24" r="6" stroke="#6366F1" strokeWidth="2" fill="none" />
        <path d="M12 42c0-6 4-10 10-10h4" stroke="#6366F1" strokeWidth="2" strokeLinecap="round" />
        <path d="M34 32h4c6 0 10 4 10 10" stroke="#6366F1" strokeWidth="2" strokeLinecap="round" />
        <circle cx="30" cy="36" r="3" fill="#6366F1" />
      </svg>
    );
  }
  if (type === 'association') {
    return (
      <svg viewBox="0 0 60 60" fill="none" className="w-14 h-14">
        <circle cx="30" cy="30" r="28" className="fill-[#E8F5E9] dark:fill-[#1a2e1a]" />
        <path d="M20 40V26l10-8 10 8v14H20z" stroke="#6366F1" strokeWidth="2" fill="none" />
        <rect x="26" y="32" width="8" height="8" stroke="#6366F1" strokeWidth="2" fill="none" />
        <path d="M15 26h30" stroke="#6366F1" strokeWidth="2" strokeLinecap="round" />
        <circle cx="30" cy="22" r="2" fill="#6366F1" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 60 60" fill="none" className="w-14 h-14">
      <circle cx="30" cy="30" r="28" className="fill-[#E8F5E9] dark:fill-[#1a2e1a]" />
      <circle cx="30" cy="20" r="6" stroke="#6366F1" strokeWidth="2" fill="none" />
      <circle cx="18" cy="32" r="5" stroke="#6366F1" strokeWidth="2" fill="none" />
      <circle cx="42" cy="32" r="5" stroke="#6366F1" strokeWidth="2" fill="none" />
      <path d="M20 46c0-4 4-8 10-8s10 4 10 8" stroke="#6366F1" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function SectionIllustration({ variant }: { variant: 'community' | 'footer' | 'marketing' }) {
  const bgClass = "fill-[#F5F7FA] dark:fill-[#1e293b]";
  const cardClass = "fill-white dark:fill-[#0f172a]";
  const borderClass = "stroke-[#E8F5E9] dark:stroke-[#1a2e1a]";
  const headingClass = "fill-[#263238] dark:fill-[#e2e8f0]";
  const subClass = "fill-[#ABBED1] dark:fill-[#475569]";

  if (variant === 'community') {
    return (
      <svg viewBox="0 0 500 350" fill="none" className="w-full h-auto">
        <rect x="40" y="30" width="420" height="260" rx="16" className={bgClass} />
        <rect x="60" y="50" width="180" height="120" rx="8" className={cardClass} stroke="none" />
        <rect x="60" y="50" width="180" height="120" rx="8" fill="none" className={borderClass} strokeWidth="2" />
        <rect x="70" y="65" width="60" height="6" rx="3" className={headingClass} />
        <rect x="70" y="78" width="140" height="4" rx="2" className={subClass} />
        <rect x="70" y="88" width="120" height="4" rx="2" className={subClass} />
        <rect x="70" y="110" width="80" height="28" rx="6" fill="#6366F1" />
        <text x="90" y="129" fill="white" fontSize="11" fontWeight="600">Read More</text>
        <rect x="260" y="50" width="180" height="120" rx="8" className={cardClass} stroke="none" />
        <rect x="260" y="50" width="180" height="120" rx="8" fill="none" className={borderClass} strokeWidth="2" />
        <circle cx="350" cy="95" r="30" className="fill-[#E8F5E9] dark:fill-[#1a2e1a]" />
        <path d="M340 95l7 7 13-14" stroke="#6366F1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="60" y="190" width="380" height="80" rx="8" className={cardClass} stroke="none" />
        <rect x="60" y="190" width="380" height="80" rx="8" fill="none" className={borderClass} strokeWidth="2" />
        <rect x="80" y="205" width="100" height="6" rx="3" className={headingClass} />
        <rect x="80" y="218" width="200" height="4" rx="2" className={subClass} />
        <rect x="80" y="228" width="160" height="4" rx="2" className={subClass} />
        <rect x="80" y="244" width="70" height="16" rx="4" fill="#6366F1" opacity="0.15" />
        <text x="92" y="256" fill="#6366F1" fontSize="9" fontWeight="500">Learn More</text>
      </svg>
    );
  }
  if (variant === 'footer') {
    return (
      <svg viewBox="0 0 500 350" fill="none" className="w-full h-auto">
        <rect x="30" y="30" width="440" height="290" rx="16" className={bgClass} />
        <rect x="50" y="50" width="400" height="250" rx="10" className={cardClass} stroke="none" />
        <rect x="50" y="50" width="400" height="250" rx="10" fill="none" className={borderClass} strokeWidth="2" />
        <rect x="50" y="50" width="400" height="30" rx="10" className={bgClass} />
        <circle cx="68" cy="65" r="5" fill="#E53835" />
        <circle cx="83" cy="65" r="5" fill="#F9C02D" />
        <circle cx="98" cy="65" r="5" fill="#2E7D31" />
        <rect x="70" y="95" width="160" height="8" rx="4" className={headingClass} />
        <rect x="70" y="112" width="240" height="5" rx="2.5" className={subClass} />
        <rect x="70" y="124" width="200" height="5" rx="2.5" className={subClass} />
        <rect x="70" y="145" width="360" height="80" rx="6" className="fill-[#E8F5E9] dark:fill-[#1a2e1a]" />
        <circle cx="250" cy="185" r="20" fill="#6366F1" opacity="0.3" />
        <path d="M244 185l4 4 8-8" stroke="#6366F1" strokeWidth="2" strokeLinecap="round" />
        <rect x="70" y="240" width="360" height="1" className={subClass} opacity="0.5" />
        <rect x="70" y="255" width="60" height="5" rx="2.5" className={subClass} />
        <rect x="150" y="255" width="60" height="5" rx="2.5" className={subClass} />
        <rect x="230" y="255" width="60" height="5" rx="2.5" className={subClass} />
        <rect x="370" y="252" width="50" height="12" rx="4" fill="#6366F1" />
      </svg>
    );
  }
  // marketing
  return (
    <svg viewBox="0 0 500 350" fill="none" className="w-full h-auto">
      <rect x="30" y="20" width="200" height="150" rx="12" className={bgClass} />
      <rect x="40" y="30" width="180" height="90" rx="8" className="fill-[#E8F5E9] dark:fill-[#1a2e1a]" />
      <circle cx="130" cy="75" r="25" fill="#6366F1" opacity="0.2" />
      <path d="M122 75l5 5 10-10" stroke="#6366F1" strokeWidth="2" strokeLinecap="round" />
      <rect x="40" y="130" width="80" height="5" rx="2.5" className={headingClass} />
      <rect x="40" y="142" width="120" height="4" rx="2" className={subClass} />

      <rect x="270" y="20" width="200" height="150" rx="12" className={bgClass} />
      <rect x="280" y="30" width="180" height="90" rx="8" className="fill-[#E8F5E9] dark:fill-[#1a2e1a]" />
      <rect x="300" y="55" width="30" height="40" rx="4" fill="#6366F1" opacity="0.5" />
      <rect x="340" y="45" width="30" height="50" rx="4" fill="#6366F1" opacity="0.7" />
      <rect x="380" y="60" width="30" height="35" rx="4" fill="#6366F1" opacity="0.4" />
      <rect x="280" y="130" width="80" height="5" rx="2.5" className={headingClass} />
      <rect x="280" y="142" width="120" height="4" rx="2" className={subClass} />

      <rect x="150" y="190" width="200" height="150" rx="12" className={bgClass} />
      <rect x="160" y="200" width="180" height="90" rx="8" className="fill-[#E8F5E9] dark:fill-[#1a2e1a]" />
      <circle cx="210" cy="245" r="15" fill="#6366F1" opacity="0.3" />
      <circle cx="250" cy="235" r="20" fill="#2196F3" opacity="0.2" />
      <circle cx="290" cy="250" r="12" fill="#FFC107" opacity="0.3" />
      <rect x="160" y="300" width="80" height="5" rx="2.5" className={headingClass} />
      <rect x="160" y="312" width="120" height="4" rx="2" className={subClass} />
    </svg>
  );
}

function ClientLogos() {
  const logos = [
    { name: 'Logo 1', width: 36 },
    { name: 'Logo 2', width: 40 },
    { name: 'Logo 3', width: 38 },
    { name: 'Logo 4', width: 34 },
    { name: 'Logo 5', width: 42 },
    { name: 'Logo 6', width: 36 },
    { name: 'Logo 7', width: 38 },
  ];

  return (
    <div className="flex items-center justify-center gap-10 flex-wrap">
      {logos.map((logo, i) => (
        <div key={i} className="flex items-center gap-2 opacity-50 hover:opacity-80 transition-opacity">
          <svg viewBox="0 0 40 40" fill="none" className="h-8" style={{ width: logo.width }}>
            <rect width="40" height="40" rx="8" className="fill-[#89939E] dark:fill-[#475569]" opacity="0.15" />
            <rect x="8" y="16" width="24" height="8" rx="4" className="fill-[#89939E] dark:fill-[#64748b]" opacity="0.4" />
          </svg>
        </div>
      ))}
    </div>
  );
}

export function LandingPage({ onGetStarted }: LandingPageProps) {
  const { theme, setTheme } = useTheme();
  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  return (
    <div className="bg-white dark:bg-[#0f172a] min-h-screen text-[#263238] dark:text-[#e2e8f0] transition-colors duration-300" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* ===== NAVBAR ===== */}
      <nav className="sticky top-0 z-50 bg-white/90 dark:bg-[#0f172a]/90 backdrop-blur-md border-b border-gray-100 dark:border-[#1e293b] transition-colors">
        <div className="max-w-[1140px] mx-auto px-6 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <SasLogo size={32} />
            <span className="text-xl font-bold text-[#263238] dark:text-white">
              SAS's
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#home" className="text-sm text-[#717171] dark:text-[#94a3b8] hover:text-[#6366F1] transition-colors">Home</a>
            <a href="#features" className="text-sm text-[#717171] dark:text-[#94a3b8] hover:text-[#6366F1] transition-colors">Features</a>
            <a href="#community" className="text-sm text-[#717171] dark:text-[#94a3b8] hover:text-[#6366F1] transition-colors">Community</a>
            <a href="#blog" className="text-sm text-[#717171] dark:text-[#94a3b8] hover:text-[#6366F1] transition-colors">Blog</a>
            <a href="#pricing" className="text-sm text-[#717171] dark:text-[#94a3b8] hover:text-[#6366F1] transition-colors">Pricing</a>
            {/* Theme toggle */}
            <button
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              className="p-2 rounded-lg text-[#717171] dark:text-[#94a3b8] hover:bg-gray-100 dark:hover:bg-[#1e293b] transition-colors"
              title="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={onGetStarted}
              className="px-5 py-2.5 bg-[#6366F1] text-white text-sm font-semibold rounded-md hover:bg-[#4F46E5] transition-colors"
            >
              Register Now &rarr;
            </button>
          </div>
          {/* Mobile buttons */}
          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              className="p-2 rounded-lg text-[#717171] dark:text-[#94a3b8]"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button className="text-[#263238] dark:text-white" onClick={onGetStarted}>
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* ===== HERO SECTION ===== */}
      <section id="home" className="bg-[#F5F7FA] dark:bg-[#0f172a] transition-colors">
        <div className="max-w-[1140px] mx-auto px-6 py-16 md:py-24 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-4xl md:text-[64px] font-semibold text-[#263238] dark:text-white leading-tight mb-4" style={{ lineHeight: '1.18' }}>
              Lessons and insights
              <br />
              <span className="text-[#6366F1]">from 8 years</span>
            </h1>
            <p className="text-[#717171] dark:text-[#94a3b8] text-base mb-8 max-w-md mx-auto md:mx-0">
              Where to grow your business as a photographer: site or social media?
            </p>
            <button
              onClick={onGetStarted}
              className="px-8 py-3.5 bg-[#6366F1] text-white font-semibold rounded-md hover:bg-[#4F46E5] transition-colors text-sm"
            >
              Register
            </button>
          </div>
          <div className="flex-1 max-w-lg">
            <HeroIllustration />
          </div>
        </div>
      </section>

      {/* ===== CLIENTS SECTION ===== */}
      <section className="py-12 bg-white dark:bg-[#0f172a] transition-colors">
        <div className="max-w-[1140px] mx-auto px-6 text-center">
          <h3 className="text-base font-semibold text-[#263238] dark:text-white mb-1">Our Clients</h3>
          <p className="text-sm text-[#717171] dark:text-[#94a3b8] mb-8">
            We have been working with some Fortune 500+ clients
          </p>
          <ClientLogos />
        </div>
      </section>

      {/* ===== COMMUNITY MANAGEMENT SECTION ===== */}
      <section id="community" className="py-16 bg-white dark:bg-[#0f172a] transition-colors">
        <div className="max-w-[1140px] mx-auto px-6 text-center">
          <h2 className="text-2xl md:text-4xl font-semibold text-[#263238] dark:text-white mb-2">
            Manage your entire community
            <br />
            in a single system
          </h2>
          <p className="text-sm text-[#717171] dark:text-[#94a3b8] mb-12">Who is SAS's suitable for?</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { type: 'membership' as const, title: 'Membership\nOrganisations', desc: 'Our membership management software provides full automation of membership renewals and payments' },
              { type: 'association' as const, title: 'National\nAssociations', desc: 'Our membership management software provides full automation of membership renewals and payments' },
              { type: 'clubs' as const, title: 'Clubs And\nGroups', desc: 'Our membership management software provides full automation of membership renewals and payments' },
            ].map((item, i) => (
              <div
                key={i}
                className="flex flex-col items-center p-8 rounded-lg shadow-[0_2px_4px_rgba(171,190,209,0.6)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.4)] bg-white dark:bg-[#1e293b] hover:shadow-[0_8px_16px_rgba(171,190,209,0.4)] dark:hover:shadow-[0_8px_20px_rgba(0,0,0,0.5)] transition-shadow"
              >
                <CommunityIcon type={item.type} />
                <h3 className="text-xl font-semibold text-[#263238] dark:text-white mt-4 mb-2 whitespace-pre-line">{item.title}</h3>
                <p className="text-sm text-[#717171] dark:text-[#94a3b8] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FLOWGRADE ARTICLE SECTION ===== */}
      <section className="py-16 bg-[#F5F7FA] dark:bg-[#1e293b]/50 transition-colors">
        <div className="max-w-[1140px] mx-auto px-6 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1">
            <SectionIllustration variant="community" />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl md:text-4xl font-semibold text-[#263238] dark:text-white mb-4 leading-tight">
              The unseen of spending three
              <br />
              years at Flowgrade
            </h2>
            <p className="text-sm text-[#717171] dark:text-[#94a3b8] mb-6 leading-relaxed">
              A comprehensive guide on how to build and grow your community effectively using modern tools and strategies. Learn the key insights from our experience.
            </p>
            <button className="px-6 py-3 bg-[#6366F1] text-white font-semibold rounded-md text-sm hover:bg-[#4F46E5] transition-colors">
              Read More
            </button>
          </div>
        </div>
      </section>

      {/* ===== STATS / HELPING LOCAL BUSINESS SECTION ===== */}
      <section className="py-16 bg-white dark:bg-[#0f172a] transition-colors">
        <div className="max-w-[1140px] mx-auto px-6 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1">
            <h2 className="text-2xl md:text-4xl font-semibold text-[#263238] dark:text-white mb-4 leading-tight">
              Helping a local
              <br />
              <span className="text-[#6366F1]">business reinvent itself</span>
            </h2>
            <p className="text-sm text-[#717171] dark:text-[#94a3b8] leading-relaxed">
              We reached here with our hard work and dedication
            </p>
          </div>
          <div className="flex-1">
            <div className="grid grid-cols-2 gap-6">
              {[
                { icon: '👥', value: '2,245,341', label: 'Members' },
                { icon: '🏢', value: '46,328', label: 'Clubs' },
                { icon: '📅', value: '828,867', label: 'Event Bookings' },
                { icon: '💳', value: '1,926,436', label: 'Payments' },
              ].map((stat, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-[#E8F5E9] dark:bg-[#1a2e1a] flex items-center justify-center text-xl">
                    {stat.icon}
                  </div>
                  <div>
                    <p className="text-xl font-bold text-[#263238] dark:text-white">{stat.value}</p>
                    <p className="text-sm text-[#717171] dark:text-[#94a3b8]">{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== SITE FOOTER DESIGN SECTION ===== */}
      <section id="features" className="py-16 bg-[#F5F7FA] dark:bg-[#1e293b]/50 transition-colors">
        <div className="max-w-[1140px] mx-auto px-6 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1">
            <SectionIllustration variant="footer" />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl md:text-4xl font-semibold text-[#263238] dark:text-white mb-4 leading-tight">
              How to design your site footer
              <br />
              like we did
            </h2>
            <p className="text-sm text-[#717171] dark:text-[#94a3b8] mb-6 leading-relaxed">
              Donec a eros justo. Fusce egestas tristique ultrices. Nam tempor, augue nec tincidunt molestie, massa nunc varius arcu, at scelerisque elit erat a magna. Donec quis erat at libero ultrices mollis.
            </p>
            <button className="px-6 py-3 bg-[#6366F1] text-white font-semibold rounded-md text-sm hover:bg-[#4F46E5] transition-colors flex items-center gap-2">
              Learn More
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ===== CARING IS NEW MARKETING SECTION ===== */}
      <section className="py-16 bg-white dark:bg-[#0f172a] transition-colors">
        <div className="max-w-[1140px] mx-auto px-6 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 order-2 md:order-1">
            <h2 className="text-2xl md:text-4xl font-semibold text-[#263238] dark:text-white mb-4 leading-tight">
              Caring is the new marketing
            </h2>
            <p className="text-sm text-[#717171] dark:text-[#94a3b8] mb-6 leading-relaxed">
              The SAS's blog is the best place to read about the latest membership insights, trends and more.
              See who&apos;s joining the community, read about how our community are increasing their membership income and program.
            </p>
            <button className="px-6 py-3 bg-[#6366F1] text-white font-semibold rounded-md text-sm hover:bg-[#4F46E5] transition-colors flex items-center gap-2">
              Learn More
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 order-1 md:order-2">
            <SectionIllustration variant="marketing" />
          </div>
        </div>
      </section>

      {/* ===== BLOG / ARTICLES SECTION ===== */}
      <section id="blog" className="py-16 bg-[#F5F7FA] dark:bg-[#1e293b]/50 transition-colors">
        <div className="max-w-[1140px] mx-auto px-6 text-center">
          <h2 className="text-2xl md:text-4xl font-semibold text-[#263238] dark:text-white mb-2">
            Pellentesque suscipit fringilla libero eu.
          </h2>
          <p className="text-sm text-[#717171] dark:text-[#94a3b8] mb-12 max-w-xl mx-auto">
            Stay updated with the latest news, tips, and insights from the community.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: 'Creating Streamlined Safeguarding Processes with OneRen', color: '#E8F5E9', darkColor: '#1a2e1a' },
              { title: 'What are your safeguarding responsibilities and how can you manage them?', color: '#FFF3E0', darkColor: '#2e2410' },
              { title: 'Revamping the Membership Model with Dynamic Pricing', color: '#E3F2FD', darkColor: '#0f1f2e' },
            ].map((article, i) => (
              <div
                key={i}
                className="rounded-lg overflow-hidden shadow-[0_2px_4px_rgba(171,190,209,0.6)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.4)] bg-white dark:bg-[#1e293b] hover:shadow-[0_8px_16px_rgba(171,190,209,0.4)] dark:hover:shadow-[0_8px_20px_rgba(0,0,0,0.5)] transition-shadow"
              >
                <div className="h-48 flex items-center justify-center" style={{ backgroundColor: isDark ? article.darkColor : article.color }}>
                  <svg viewBox="0 0 80 80" fill="none" className="w-16 h-16 opacity-30">
                    <rect width="80" height="80" rx="16" className="fill-[#89939E] dark:fill-[#475569]" />
                    <rect x="16" y="28" width="48" height="24" rx="6" className="fill-[#ABBED1] dark:fill-[#64748b]" />
                  </svg>
                </div>
                <div className="p-6 text-left">
                  <p className="text-sm font-semibold text-[#263238] dark:text-white mb-3 leading-relaxed">{article.title}</p>
                  <a href="#" className="text-sm text-[#6366F1] font-medium flex items-center gap-1 hover:gap-2 transition-all">
                    Read More
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="py-16 bg-[#263238] dark:bg-[#020617]">
        <div className="max-w-[1140px] mx-auto px-6 text-center">
          <h2 className="text-2xl md:text-4xl font-semibold text-white mb-6">
            Pellentesque suscipit fringilla
            <br />
            libero eu.
          </h2>
          <button
            onClick={onGetStarted}
            className="px-8 py-3.5 bg-[#6366F1] text-white font-semibold rounded-md hover:bg-[#4F46E5] transition-colors text-sm inline-flex items-center gap-2"
          >
            Get a Demo
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="bg-[#263238] dark:bg-[#020617] border-t border-white/10 pt-12 pb-8">
        <div className="max-w-[1140px] mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <SasLogo size={32} />
                <span className="text-lg font-bold text-white">SAS's</span>
              </div>
              <p className="text-sm text-[#F5F7FA]/70 mb-4 leading-relaxed">
                Copyright &copy; 2024 SAS's ltd.
                <br />
                All rights reserved
              </p>
              <div className="flex items-center gap-3">
                {['instagram', 'dribbble', 'twitter', 'youtube'].map((social) => (
                  <a key={social} href="#" className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#6366F1] transition-colors">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <circle cx="10" cy="10" r="4" />
                    </svg>
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4 text-sm">Company</h4>
              <ul className="space-y-2.5">
                {['About us', 'Blog', 'Contact us', 'Pricing', 'Testimonials'].map((item) => (
                  <li key={item}>
                    <a href="#" className="text-sm text-[#F5F7FA]/70 hover:text-[#6366F1] transition-colors">{item}</a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4 text-sm">Support</h4>
              <ul className="space-y-2.5">
                {['Help center', 'Terms of service', 'Legal', 'Privacy policy', 'Status'].map((item) => (
                  <li key={item}>
                    <a href="#" className="text-sm text-[#F5F7FA]/70 hover:text-[#6366F1] transition-colors">{item}</a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4 text-sm">Stay up to date</h4>
              <div className="flex items-center bg-white/10 rounded-md overflow-hidden">
                <input
                  type="email"
                  placeholder="Your email address"
                  className="flex-1 px-3 py-2.5 bg-transparent text-sm text-white placeholder:text-[#F5F7FA]/40 border-none outline-none"
                />
                <button className="px-3 py-2.5 bg-[#6366F1] hover:bg-[#4F46E5] transition-colors">
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
