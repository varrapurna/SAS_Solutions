import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { LoginPage } from '@/sections/LoginPage';
import { LandingPage } from '@/sections/LandingPage';
import { DashboardLayout } from '@/sections/DashboardLayout';
import { Dashboard } from '@/sections/Dashboard';
import { Analytics } from '@/sections/Analytics';
import { MLClassification } from '@/sections/MLClassification';
import { Reports } from '@/sections/Reports';
import { DataManagement } from '@/sections/DataManagement';
import { UserManagement } from '@/sections/UserManagement';
import { Settings } from '@/sections/Settings';
import { Toaster } from '@/components/ui/sonner';

// Main App Content with routing logic
function AppContent() {
  const { isAuthenticated } = useAuth();
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [showLanding, setShowLanding] = useState(true);

  useEffect(() => {
    // Check if user has visited before
    const hasVisited = sessionStorage.getItem('hasVisited');
    if (hasVisited) {
      setShowLanding(false);
    }
  }, []);

  const handleGetStarted = () => {
    sessionStorage.setItem('hasVisited', 'true');
    setShowLanding(false);
  };

  // Show landing page for first-time visitors
  if (showLanding && !isAuthenticated) {
    return <LandingPage onGetStarted={handleGetStarted} />;
  }

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // Render the appropriate view based on currentView
  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard onNavigate={setCurrentView} />;
      case 'analytics':
        return <Analytics />;
      case 'classification':
        return <MLClassification />;
      case 'reports':
        return <Reports />;
      case 'data-management':
        return <DataManagement />;
      case 'user-management':
        return <UserManagement />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <DashboardLayout currentView={currentView} onViewChange={setCurrentView}>
      {renderView()}
    </DashboardLayout>
  );
}

// Error Boundary Component
import { Component, type ErrorInfo, type ReactNode } from 'react';

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean, error: Error | null }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4">
          <h1 className="text-3xl font-bold text-red-500 mb-4">Something went wrong</h1>
          <pre className="bg-gray-800 p-4 rounded overflow-auto max-w-2xl text-red-200">
            {this.state.error?.toString()}
          </pre>
          <button 
            onClick={() => window.location.reload()}
            className="mt-6 px-4 py-2 bg-blue-600 rounded hover:bg-blue-500"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

import { ThemeProvider } from '@/context/ThemeContext';

// Main App with Providers
function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark" storageKey="sas-ui-theme">
        <AuthProvider>
          <AppContent />
          <Toaster
            position="top-right"
            toastOptions={{
              className: 'bg-white dark:bg-[#1e293b] border-gray-100 dark:border-[#334155] text-[#263238] dark:text-[#e2e8f0]',
            }}
          />
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
