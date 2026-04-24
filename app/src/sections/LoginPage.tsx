import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  Loader2,
  Moon,
  Sun
} from 'lucide-react';
import { toast } from 'sonner';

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

function LoginIllustration() {
  return (
    <svg viewBox="0 0 400 320" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto max-w-sm">
      {/* Ground shadow */}
      <ellipse cx="200" cy="290" rx="160" ry="20" fill="white" opacity="0.04" />

      {/* Monitor */}
      <rect x="110" y="50" width="180" height="130" rx="10" fill="white" opacity="0.08" />
      <rect x="120" y="58" width="160" height="105" rx="6" fill="#6366F1" opacity="0.12" />

      {/* Dashboard elements inside monitor */}
      <rect x="132" y="72" width="70" height="6" rx="3" fill="#6366F1" opacity="0.5" />
      <rect x="132" y="84" width="100" height="4" rx="2" fill="white" opacity="0.15" />
      <rect x="132" y="94" width="80" height="4" rx="2" fill="white" opacity="0.1" />

      {/* Bar chart */}
      <rect x="230" y="90" width="12" height="40" rx="3" fill="#6366F1" opacity="0.6" />
      <rect x="248" y="105" width="12" height="25" rx="3" fill="#6366F1" opacity="0.4" />
      <rect x="266" y="80" width="12" height="50" rx="3" fill="#6366F1" opacity="0.7" />

      {/* Pie chart */}
      <circle cx="160" cy="135" r="18" fill="#6366F1" opacity="0.2" />
      <path d="M160 117 A18 18 0 0 1 178 135 L160 135 Z" fill="#6366F1" opacity="0.5" />

      {/* Monitor stand */}
      <rect x="185" y="180" width="30" height="16" rx="2" fill="white" opacity="0.06" />
      <rect x="170" y="193" width="60" height="6" rx="3" fill="white" opacity="0.08" />

      {/* Person left */}
      <circle cx="75" cy="150" r="18" fill="#FFB74D" />
      <path d="M50 230 C50 195 58 178 75 178 C92 178 100 195 100 230" fill="#6366F1" opacity="0.8" />
      <rect x="60" y="200" width="30" height="5" rx="2.5" fill="#388E3B" />
      {/* Pointing arm */}
      <path d="M95 195 L125 155" stroke="#FFB74D" strokeWidth="4" strokeLinecap="round" />

      {/* Person right */}
      <circle cx="325" cy="145" r="18" fill="#FFB74D" />
      <path d="M300 225 C300 190 308 173 325 173 C342 173 350 190 350 225" fill="#2196F3" opacity="0.7" />
      {/* Tablet in hand */}
      <rect x="308" y="195" width="24" height="32" rx="3" fill="white" opacity="0.1" />
      <rect x="311" y="199" width="18" height="24" rx="2" fill="#6366F1" opacity="0.2" />

      {/* Floating elements */}
      <circle cx="55" cy="80" r="6" fill="#6366F1" opacity="0.25" />
      <circle cx="350" cy="70" r="5" fill="#2196F3" opacity="0.25" />
      <rect x="300" y="100" width="14" height="14" rx="3" fill="#FFC107" opacity="0.2" transform="rotate(15 307 107)" />
      <circle cx="40" cy="200" r="3" fill="white" opacity="0.15" />
      <circle cx="365" cy="250" r="4" fill="white" opacity="0.1" />

      {/* Connection lines */}
      <line x1="100" y1="160" x2="118" y2="130" stroke="white" strokeWidth="1" strokeDasharray="4 4" opacity="0.15" />
      <line x1="300" y1="155" x2="282" y2="130" stroke="white" strokeWidth="1" strokeDasharray="4 4" opacity="0.15" />

      {/* Checkmark badge */}
      <circle cx="200" cy="35" r="14" fill="#6366F1" opacity="0.3" />
      <path d="M194 35l4 4 8-8" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
    </svg>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const { theme, setTheme } = useTheme();
  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error('Please enter both email and password');
      return;
    }

    setIsLoading(true);

    try {
      const success = await login(email, password);

      if (success) {
        toast.success('Welcome back!');
      } else {
        toast.error('Invalid credentials. Try admin@example.com / adminpassword');
      }
    } catch (error) {
      toast.error('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-[#F5F7FA] dark:bg-[#0f172a] transition-colors duration-300" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Theme toggle - floating */}
      <button
        onClick={() => setTheme(isDark ? 'light' : 'dark')}
        className="absolute top-4 right-4 z-50 p-2.5 rounded-lg bg-white/80 dark:bg-[#1e293b]/80 backdrop-blur-sm text-[#717171] dark:text-[#94a3b8] hover:bg-gray-100 dark:hover:bg-[#1e293b] transition-colors shadow-sm border border-gray-200 dark:border-[#334155]"
        title="Toggle theme"
      >
        {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#263238] via-[#2c3e42] to-[#1a2a2e] dark:from-[#020617] dark:via-[#0a1628] dark:to-[#071020]" />

        {/* Subtle pattern overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
          backgroundSize: '32px 32px'
        }} />

        {/* Glowing orb effects */}
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-[#6366F1]/10 rounded-full blur-[100px]" />
        <div className="absolute -bottom-32 -left-20 w-64 h-64 bg-[#6366F1]/8 rounded-full blur-[80px]" />

        {/* Decorative shapes */}
        <div className="absolute top-20 right-20 w-32 h-32 rounded-full border border-[#6366F1]/15 animate-[spin_30s_linear_infinite]" />
        <div className="absolute top-24 right-24 w-24 h-24 rounded-full border border-[#6366F1]/10" />
        <div className="absolute bottom-32 left-16 w-20 h-20 rounded-2xl border border-[#6366F1]/15 rotate-45" />
        <div className="absolute bottom-36 left-20 w-12 h-12 rounded-xl border border-[#6366F1]/10 rotate-45" />
        <div className="absolute top-1/2 right-12 w-3 h-3 rounded-full bg-[#6366F1]/30" />
        <div className="absolute top-1/3 left-1/3 w-2 h-2 rounded-full bg-[#6366F1]/40" />
        <div className="absolute bottom-1/4 right-1/3 w-2 h-2 rounded-full bg-[#6366F1]/20" />

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <SasLogo size={40} />
            <span className="text-2xl font-bold text-white">SAS's</span>
          </div>

          {/* Center content - Illustration + Text */}
          <div className="flex flex-col items-center text-center -mt-8">
            <LoginIllustration />
            <h1 className="text-3xl font-bold text-white mt-6 mb-3 leading-tight">
              Turn sales data into
              <br />
              <span className="text-[#6366F1]">actionable insights</span>
            </h1>
            <p className="text-base text-[#ABBED1] max-w-sm leading-relaxed">
              AI-powered analytics that help B2B teams close more deals and forecast with confidence.
            </p>
          </div>

          {/* Stats bar */}
          <div className="flex items-center justify-center gap-8 bg-white/[0.04] backdrop-blur-sm rounded-xl p-5 border border-white/[0.06]">
            <div className="text-center">
              <p className="text-2xl font-bold text-white">500+</p>
              <p className="text-xs text-[#ABBED1] mt-0.5">Businesses</p>
            </div>
            <div className="w-px h-10 bg-white/10" />
            <div className="text-center">
              <p className="text-2xl font-bold text-white">95%</p>
              <p className="text-xs text-[#ABBED1] mt-0.5">ML Accuracy</p>
            </div>
            <div className="w-px h-10 bg-white/10" />
            <div className="text-center">
              <p className="text-2xl font-bold text-white">99.9%</p>
              <p className="text-xs text-[#ABBED1] mt-0.5">Uptime</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 relative z-10">
        {/* Subtle background pattern for right side */}
        <div className="absolute inset-0 opacity-[0.02] dark:opacity-[0.01]" style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, #263238 1px, transparent 0)',
          backgroundSize: '24px 24px'
        }} />

        <div className="w-full max-w-md relative">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <SasLogo size={40} />
            <span className="text-xl font-bold text-[#263238] dark:text-white">SAS's</span>
          </div>

          <div className="relative rounded-2xl p-8 bg-white dark:bg-[#1e293b] shadow-[0_4px_24px_rgba(171,190,209,0.25)] dark:shadow-[0_4px_30px_rgba(0,0,0,0.5)] border border-gray-100 dark:border-[#334155] transition-colors">
            {/* Card top accent line with gradient */}
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#6366F1] via-[#818CF8] to-[#6366F1] rounded-t-2xl" />

            <div className="text-center mb-8">
              <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-[#EEF2FF] dark:bg-[#1e2040] flex items-center justify-center">
                <Lock className="w-5 h-5 text-[#6366F1]" />
              </div>
              <h2 className="text-2xl font-bold text-[#263238] dark:text-white mb-2">
                Welcome back
              </h2>
              <p className="text-[#717171] dark:text-[#94a3b8] text-sm">
                Sign in to access your dashboard
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-[#4D4D4D] dark:text-[#cbd5e1] mb-2">
                  Email address
                </label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#ABBED1] dark:text-[#475569] group-focus-within:text-[#6366F1] transition-colors" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full pl-12 pr-4 py-3 rounded-lg border border-gray-200 dark:border-[#334155] bg-[#F5F7FA] dark:bg-[#0f172a] text-[#263238] dark:text-white placeholder:text-[#ABBED1] dark:placeholder:text-[#475569] focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/20 transition-all text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#4D4D4D] dark:text-[#cbd5e1] mb-2">
                  Password
                </label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#ABBED1] dark:text-[#475569] group-focus-within:text-[#6366F1] transition-colors" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-12 pr-12 py-3 rounded-lg border border-gray-200 dark:border-[#334155] bg-[#F5F7FA] dark:bg-[#0f172a] text-[#263238] dark:text-white placeholder:text-[#ABBED1] dark:placeholder:text-[#475569] focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/20 transition-all text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#ABBED1] dark:text-[#475569] hover:text-[#6366F1] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300 dark:border-[#475569] text-[#6366F1] focus:ring-[#6366F1]/50 accent-[#6366F1]" />
                  <span className="text-sm text-[#717171] dark:text-[#94a3b8]">Remember me</span>
                </label>
                <a href="#" className="text-sm text-[#6366F1] hover:text-[#4F46E5] transition-colors font-medium">
                  Forgot password?
                </a>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-lg font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] transition-all duration-200 hover:shadow-[0_4px_12px_rgba(99,102,241,0.4)] active:scale-[0.98] disabled:opacity-60 disabled:hover:shadow-none text-sm"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-5 p-4 rounded-lg border border-[#6366F1]/15 bg-[#EEF2FF]/40 dark:bg-[#6366F1]/5">
              <p className="text-sm text-[#4D4D4D] dark:text-[#94a3b8] text-center">
                <strong className="text-[#263238] dark:text-white">Demo credentials:</strong><br />
                Admin: admin@example.com / adminpassword<br />
                User: purna@gmail.com / 1234
              </p>
            </div>
          </div>

          <p className="text-center text-sm text-[#717171] dark:text-[#94a3b8] mt-6">
            Don't have an account?{' '}
            <a href="#" className="text-[#6366F1] hover:text-[#4F46E5] transition-colors font-medium">
              Contact sales
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
