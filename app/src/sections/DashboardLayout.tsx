import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { 
  LayoutDashboard, 
  BarChart3, 
  Brain, 
  FileText, 
  Database, 
  Users, 
  Settings, 
  Bell, 
  Search,
  Menu,
  X,
  ChevronDown,
  LogOut
} from 'lucide-react';
import type { UserRole } from '@/types';

interface DashboardLayoutProps {
  children: React.ReactNode;
  currentView: string;
  onViewChange: (view: string) => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  roles: UserRole[];
  badge?: number;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'user'] },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, roles: ['admin', 'user'] },
  { id: 'classification', label: 'ML Classification', icon: Brain, roles: ['admin', 'user'] },
  { id: 'reports', label: 'Reports', icon: FileText, roles: ['admin', 'user'], badge: 2 },
  { id: 'data-management', label: 'Data Management', icon: Database, roles: ['admin'] },
  { id: 'user-management', label: 'User Management', icon: Users, roles: ['admin'] },
  { id: 'settings', label: 'Settings', icon: Settings, roles: ['admin', 'user'] },
];

export function DashboardLayout({ children, currentView, onViewChange }: DashboardLayoutProps) {
  const { user, logout, hasRole } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const filteredNavItems = navItems.filter(item => hasRole(item.roles));

  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Report Generated', message: 'Q1 Sales Report is ready', time: '5 min ago', unread: true },
    { id: 2, title: 'New Dataset', message: 'crm_export_q1.csv uploaded', time: '1 hour ago', unread: true },
    { id: 3, title: 'Anomaly Detected', message: 'Refund spike in Electronics', time: '2 hours ago', unread: false },
  ]);

  const dismissNotification = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="min-h-screen bg-sas-navy flex">
      {/* Sidebar - Desktop */}
      <aside 
        className={`hidden lg:flex flex-col bg-sas-navy-light border-r border-sas-lavender/10 transition-all duration-300 ${
          sidebarOpen ? 'w-64' : 'w-20'
        }`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-sas-lavender/10">
          <div className="flex items-center gap-3">
            <img src="/sas-logo.png" alt="SAS's" className="w-10 h-10" />
            {sidebarOpen && (
              <span className="text-xl font-heading font-bold text-sas-text">SAS's</span>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {filteredNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${
                currentView === item.id
                  ? 'bg-sas-lavender/20 text-sas-lavender'
                  : 'text-sas-text-secondary hover:bg-sas-navy hover:text-sas-text'
              }`}
            >
              <item.icon className={`w-5 h-5 flex-shrink-0 ${currentView === item.id ? 'text-sas-lavender' : 'text-sas-text-secondary group-hover:text-sas-text'}`} />
              {sidebarOpen && (
                <>
                  <span className="flex-1 text-left text-sm font-medium">{item.label}</span>
                  {item.badge && (
                    <span className="px-2 py-0.5 text-xs bg-sas-lavender text-sas-navy rounded-full font-semibold">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </button>
          ))}
        </nav>

        {/* Sidebar Toggle */}
        <div className="p-4 border-t border-sas-lavender/10">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center justify-center p-2 rounded-xl text-sas-text-secondary hover:bg-sas-navy hover:text-sas-text transition-colors"
          >
            <Menu className={`w-5 h-5 transition-transform ${sidebarOpen ? '' : 'rotate-180'}`} />
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-sas-navy-light border-r border-sas-lavender/10 transform transition-transform duration-300 lg:hidden ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-sas-lavender/10">
          <div className="flex items-center gap-3">
            <img src="/sas-logo.png" alt="SAS's" className="w-10 h-10" />
            <span className="text-xl font-heading font-bold text-sas-text">SAS's</span>
          </div>
          <button 
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 text-sas-text-secondary hover:text-sas-text"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="py-4 px-3 space-y-1">
          {filteredNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onViewChange(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 ${
                currentView === item.id
                  ? 'bg-sas-lavender/20 text-sas-lavender'
                  : 'text-sas-text-secondary hover:bg-sas-navy hover:text-sas-text'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="flex-1 text-left text-sm font-medium">{item.label}</span>
              {item.badge && (
                <span className="px-2 py-0.5 text-xs bg-sas-lavender text-sas-navy rounded-full font-semibold">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 bg-sas-navy-light/50 backdrop-blur-sm border-b border-sas-lavender/10 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
          {/* Left - Mobile Menu + Search */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-sas-text-secondary hover:text-sas-text"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            <div className="hidden md:flex items-center gap-3 px-4 py-2 rounded-xl bg-sas-navy/50 border border-sas-lavender/10">
              <Search className="w-4 h-4 text-sas-text-secondary" />
              <input
                type="text"
                placeholder="Search..."
                className="bg-transparent text-sm text-sas-text placeholder:text-sas-text-secondary/50 focus:outline-none w-48"
              />
            </div>
          </div>

          {/* Right - Notifications + Profile */}
          <div className="flex items-center gap-2">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative p-2 rounded-xl text-sas-text-secondary hover:bg-sas-navy hover:text-sas-text transition-colors"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-sas-lavender rounded-full" />
              </button>

              {notificationsOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-[99] bg-black/20"
                    onClick={() => setNotificationsOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 w-80 rounded-[22px] border border-sas-lavender/[0.18] bg-sas-navy-light backdrop-blur-[16px] z-[100] py-2 shadow-xl">
                    <div className="px-4 py-2 border-b border-sas-lavender/10">
                      <h3 className="text-sm font-semibold text-sas-text">Notifications</h3>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-sas-text-secondary text-sm">
                          No new notifications
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div 
                            key={notif.id}
                            className="px-4 py-3 hover:bg-sas-navy/50 cursor-pointer transition-colors relative group"
                          >
                            <div className="flex items-start gap-3 justify-between">
                              <div className="flex items-start gap-3">
                                <div className={`w-2 h-2 rounded-full mt-1.5 ${notif.unread ? 'bg-sas-lavender' : 'bg-sas-text-secondary/30'}`} />
                                <div>
                                  <p className="text-sm text-sas-text font-medium">{notif.title}</p>
                                  <p className="text-xs text-sas-text-secondary">{notif.message}</p>
                                  <p className="text-xs text-sas-text-secondary/50 mt-1">{notif.time}</p>
                                </div>
                              </div>
                              <button 
                                onClick={(e) => dismissNotification(e, notif.id)}
                                className="text-sas-text-secondary hover:text-red-400 p-1 rounded-full hover:bg-white/5 opacity-0 group-hover:opacity-100 transition-all"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="px-4 py-2 border-t border-sas-lavender/10">
                      <button className="text-xs text-sas-lavender hover:underline">
                        View all notifications
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Profile */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-3 p-2 rounded-xl hover:bg-sas-navy transition-colors"
              >
                <img 
                  src={user?.avatar} 
                  alt={user?.username}
                  className="w-8 h-8 rounded-full bg-sas-navy-light"
                />
                <div className="hidden md:block text-left">
                  <p className="text-sm text-sas-text font-medium">{user?.username}</p>
                  <p className="text-xs text-sas-text-secondary capitalize">{user?.role}</p>
                </div>
                <ChevronDown className="w-4 h-4 text-sas-text-secondary" />
              </button>

              {profileOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-[99] bg-black/20"
                    onClick={() => setProfileOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-[22px] border border-sas-lavender/[0.18] bg-sas-navy-light backdrop-blur-[16px] z-[100] py-2 shadow-xl">
                    <div className="px-4 py-3 border-b border-sas-lavender/10">
                      <p className="text-sm text-sas-text font-medium">{user?.username}</p>
                      <p className="text-xs text-sas-text-secondary">{user?.email}</p>
                    </div>
                    <button 
                      onClick={() => {
                        setProfileOpen(false);
                        onViewChange('settings');
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-sas-text-secondary hover:bg-sas-navy/50 hover:text-sas-text transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                      Settings
                    </button>
                    <button 
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
