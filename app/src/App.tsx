import { lazy, Suspense, Component, type ErrorInfo, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { Toaster } from '@/components/ui/sonner';
import { Loader2 } from 'lucide-react';

// Eagerly load small/critical pages
import { LoginPage } from '@/sections/LoginPage';
import { LandingPage } from '@/sections/LandingPage';
import { DashboardLayout } from '@/sections/DashboardLayout';

// Lazy load all heavy dashboard pages
const Dashboard       = lazy(() => import('@/sections/Dashboard').then(m => ({ default: m.Dashboard })));
const Analytics       = lazy(() => import('@/sections/Analytics').then(m => ({ default: m.Analytics })));
const MLClassification = lazy(() => import('@/sections/MLClassification').then(m => ({ default: m.MLClassification })));
const Reports         = lazy(() => import('@/sections/Reports').then(m => ({ default: m.Reports })));
const DataManagement  = lazy(() => import('@/sections/DataManagement').then(m => ({ default: m.DataManagement })));
const UserManagement  = lazy(() => import('@/sections/UserManagement').then(m => ({ default: m.UserManagement })));
const Settings        = lazy(() => import('@/sections/Settings').then(m => ({ default: m.Settings })));

function FullPageLoader() {
  return (
    <div className="min-h-screen bg-sas-navy flex items-center justify-center">
      <Loader2 className="w-10 h-10 text-sas-lavender animate-spin" />
    </div>
  );
}

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-8 h-8 text-sas-lavender animate-spin" />
    </div>
  );
}

// ─── Error Boundary ───────────────────────────────────────────────────────────
class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught error:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4">
          <h1 className="text-3xl font-bold text-red-500 mb-4">Something went wrong</h1>
          <pre className="bg-gray-800 p-4 rounded overflow-auto max-w-2xl text-red-200 text-sm">
            {this.state.error?.toString()}
          </pre>
          <button onClick={() => window.location.reload()} className="mt-6 px-4 py-2 bg-blue-600 rounded hover:bg-blue-500">
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ─── Route Guards ─────────────────────────────────────────────────────────────
function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <FullPageLoader />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function PublicRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <FullPageLoader />;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

// ─── App Routes ───────────────────────────────────────────────────────────────
function AppRoutes() {
  const navigate = useNavigate();

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={
        <PublicRoute>
          <LandingPage onGetStarted={() => {
            sessionStorage.setItem('hasVisited', 'true');
            navigate('/login');
          }} />
        </PublicRoute>
      } />
      <Route path="/login" element={
        <PublicRoute><LoginPage /></PublicRoute>
      } />

      {/* Protected — all inside DashboardLayout */}
      <Route element={
        <ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route path="/dashboard"        element={<Suspense fallback={<PageLoader />}><Dashboard /></Suspense>} />
        <Route path="/analytics"        element={<Suspense fallback={<PageLoader />}><Analytics /></Suspense>} />
        <Route path="/classification"   element={<Suspense fallback={<PageLoader />}><MLClassification /></Suspense>} />
        <Route path="/reports"          element={<Suspense fallback={<PageLoader />}><Reports /></Suspense>} />
        <Route path="/data-management"  element={<Suspense fallback={<PageLoader />}><DataManagement /></Suspense>} />
        <Route path="/user-management"  element={<Suspense fallback={<PageLoader />}><UserManagement /></Suspense>} />
        <Route path="/settings"         element={<Suspense fallback={<PageLoader />}><Settings /></Suspense>} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────
function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark" storageKey="sas-ui-theme">
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
            <Toaster
              position="top-right"
              toastOptions={{
                className: 'bg-white dark:bg-[#1e293b] border-gray-100 dark:border-[#334155] text-[#263238] dark:text-[#e2e8f0]',
              }}
            />
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
