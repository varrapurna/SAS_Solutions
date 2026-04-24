import { useState, useEffect } from 'react';
import { 
  User, 
  Bell, 
  Shield, 
  Palette, 
  Loader2,
  Save,
  Eye,
  EyeOff,
  Moon,
  Sun,
  Monitor
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { fetchApi } from '@/lib/api';

export function Settings() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Profile Form State
  const [profile, setProfile] = useState({
    firstName: user?.username?.split(' ')[0] || '', // Using username as fallback split for now
    lastName: user?.username?.split(' ')[1] || '',
    email: user?.email || '',
    phone: '',
    department: '',
  });

  // Password State
  const [security, setSecurity] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Notifications State (Mock)
  const [notifications, setNotifications] = useState({
    emailReports: true,
    securityAlerts: true,
    marketingEmails: false,
  });

  // Initialize profile from user context
  useEffect(() => {
    if (user) {
        setProfile(prev => ({
            ...prev,
            email: user.email,
            // We'd fetch more details here if we had a detailed 'me' endpoint, using placeholders for now
        }));
    }
  }, [user]);

  const handleProfileSave = async () => {
    setIsSaving(true);
    try {
        const res = await fetchApi('/auth/profile/', {
            method: 'PATCH',
            body: JSON.stringify({
                first_name: profile.firstName,
                last_name: profile.lastName,
                phone: profile.phone,
                department: profile.department,
            }),
        });
        if (res.ok) {
            toast.success("Profile updated successfully");
        } else {
            const err = await res.json();
            toast.error(err.error || "Failed to update profile");
        }
    } catch (error) {
        toast.error("Failed to update profile");
    } finally {
        setIsSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (!security.currentPassword || !security.newPassword) {
        toast.error("Please fill in required fields");
        return;
    }
    if (security.newPassword !== security.confirmPassword) {
        toast.error("New passwords do not match");
        return;
    }

    setIsSaving(true);
    try {
        const res = await fetchApi('/auth/change-password/', {
            method: 'POST',
            body: JSON.stringify({
                current_password: security.currentPassword,
                new_password: security.newPassword,
                confirm_password: security.confirmPassword,
            })
        });

        if (res.ok) {
            toast.success('Password changed successfully');
            setSecurity({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } else {
            const err = await res.json();
            toast.error(err.error || "Failed to change password");
        }
    } catch (error) {
        toast.error("Error changing password");
    } finally {
        setIsSaving(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'appearance', label: 'Appearance', icon: Palette },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-heading font-bold text-sas-text">Settings</h1>
        <p className="text-sas-text-secondary">Manage your account and application preferences.</p>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Sidebar Tabs */}
        <div className="lg:col-span-1">
          <div className="glass-card p-2 space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all ${
                  activeTab === tab.id
                    ? 'bg-sas-lavender/20 text-sas-lavender'
                    : 'text-sas-text-secondary hover:bg-sas-navy hover:text-sas-text'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          
          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="glass-card p-6 space-y-6">
              <div className="flex items-center gap-6 pb-6 border-b border-sas-lavender/10">
                <div className="relative">
                  <img 
                    src={user?.avatar} 
                    alt={user?.username}
                    className="w-24 h-24 rounded-full bg-sas-navy-light object-cover border-2 border-sas-navy-light"
                  />
                  <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-sas-lavender flex items-center justify-center text-sas-navy hover:bg-sas-lavender/80 transition-colors shadow-lg">
                    <User className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <h3 className="text-xl font-heading font-semibold text-sas-text">{user?.username}</h3>
                  <p className="text-sas-text-secondary">{user?.email}</p>
                  <div className="flex items-center gap-2 mt-2">
                     <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-sas-lavender/20 text-sas-lavender">
                        {user?.role ? user.role.toUpperCase() : 'USER'}
                     </span>
                     <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-sas-teal/20 text-sas-teal">
                        ACTIVE
                     </span>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-sas-text mb-2">First Name</label>
                  <input
                    type="text"
                    value={profile.firstName}
                    onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text focus:outline-none focus:border-sas-lavender/30"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-sas-text mb-2">Last Name</label>
                  <input
                    type="text"
                    value={profile.lastName}
                    onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text focus:outline-none focus:border-sas-lavender/30"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-sas-text mb-2">Phone Number</label>
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text focus:outline-none focus:border-sas-lavender/30"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-sas-text mb-2">Department</label>
                  <input
                    type="text"
                    value={profile.department}
                    onChange={(e) => setProfile({ ...profile, department: e.target.value })}
                    placeholder="Sales & Marketing"
                    className="w-full px-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text focus:outline-none focus:border-sas-lavender/30"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button 
                  onClick={handleProfileSave}
                  disabled={isSaving}
                  className="btn-primary flex items-center gap-2"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Changes
                </button>
              </div>
            </div>
          )}

          {/* NOTIFICATIONS TAB */}
          {activeTab === 'notifications' && (
            <div className="glass-card p-6 space-y-6">
               <h3 className="text-lg font-heading font-semibold text-sas-text">Email Preferences</h3>
               
               <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-sas-navy/30 border border-sas-lavender/5">
                      <div>
                          <p className="font-medium text-sas-text">Weekly Reports</p>
                          <p className="text-sm text-sas-text-secondary">Receive a summary of sales performance every Monday.</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={notifications.emailReports} onChange={() => setNotifications(prev => ({...prev, emailReports: !prev.emailReports}))} className="sr-only peer" />
                        <div className="w-11 h-6 bg-sas-navy-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sas-lavender"></div>
                      </label>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl bg-sas-navy/30 border border-sas-lavender/5">
                      <div>
                          <p className="font-medium text-sas-text">Security Alerts</p>
                          <p className="text-sm text-sas-text-secondary">Get notified about suspicious logins or password changes.</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={notifications.securityAlerts} onChange={() => setNotifications(prev => ({...prev, securityAlerts: !prev.securityAlerts}))} className="sr-only peer" />
                        <div className="w-11 h-6 bg-sas-navy-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sas-lavender"></div>
                      </label>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl bg-sas-navy/30 border border-sas-lavender/5">
                      <div>
                          <p className="font-medium text-sas-text">Marketing Updates</p>
                          <p className="text-sm text-sas-text-secondary">News about new features and product updates.</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={notifications.marketingEmails} onChange={() => setNotifications(prev => ({...prev, marketingEmails: !prev.marketingEmails}))} className="sr-only peer" />
                        <div className="w-11 h-6 bg-sas-navy-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sas-lavender"></div>
                      </label>
                  </div>
               </div>
               
               <div className="flex justify-end pt-4">
                  <button onClick={() => toast.success("Notification preferences saved")} className="btn-secondary">Save Preferences</button>
               </div>
            </div>
          )}

          {/* SECURITY TAB */}
          {activeTab === 'security' && (
            <div className="glass-card p-6 space-y-6">
                <h3 className="text-lg font-heading font-semibold text-sas-text">Change Password</h3>
                <div className="space-y-4 max-w-md">
                    <div>
                    <label className="block text-sm font-medium text-sas-text mb-2">Current Password</label>
                    <div className="relative">
                        <input
                        type={showPassword ? 'text' : 'password'}
                        value={security.currentPassword}
                        onChange={(e) => setSecurity({ ...security, currentPassword: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text focus:outline-none focus:border-sas-lavender/30"
                        />
                        <button onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-sas-text-secondary">
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>
                    </div>
                    
                    <div>
                    <label className="block text-sm font-medium text-sas-text mb-2">New Password</label>
                    <input
                        type="password"
                        value={security.newPassword}
                        onChange={(e) => setSecurity({ ...security, newPassword: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text focus:outline-none focus:border-sas-lavender/30"
                    />
                    </div>
                    <div>
                    <label className="block text-sm font-medium text-sas-text mb-2">Confirm Password</label>
                    <input
                        type="password"
                        value={security.confirmPassword}
                        onChange={(e) => setSecurity({ ...security, confirmPassword: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text focus:outline-none focus:border-sas-lavender/30"
                    />
                    </div>

                    <button 
                    onClick={handlePasswordChange}
                    disabled={isSaving}
                    className="btn-primary w-full flex items-center justify-center gap-2 mt-2"
                    >
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
                    Update Password
                    </button>
                </div>

                <div className="border-t border-sas-lavender/10 pt-6 mt-8">
                    <h3 className="text-lg font-heading font-semibold text-sas-text mb-4">Login History</h3>
                    <div className="space-y-3">
                        {/* Mock Login Data */}
                        {[
                            { device: 'Windows PC - Chrome', location: 'New York, USA', time: 'Just now', active: true },
                            { device: 'iPhone 13 - Safari', location: 'New York, USA', time: '2 hours ago', active: false },
                        ].map((login, i) => (
                            <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-sas-navy/30">
                                <div className="flex items-center gap-3">
                                    <Monitor className="w-4 h-4 text-sas-text-secondary" />
                                    <div>
                                        <p className="text-sm font-medium text-sas-text">{login.device}</p>
                                        <p className="text-xs text-sas-text-secondary">{login.location} • {login.time}</p>
                                    </div>
                                </div>
                                {login.active && <span className="text-xs text-sas-teal font-medium">Current Session</span>}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
          )}

          {/* APPEARANCE TAB */}
          {activeTab === 'appearance' && (
            <div className="glass-card p-6 space-y-6">
                <div>
                    <h3 className="text-lg font-heading font-semibold text-sas-text mb-4">Theme Preference</h3>
                    <p className="text-sas-text-secondary mb-6">Choose how the application looks for you.</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button 
                            onClick={() => setTheme('light')}
                            className={`p-4 rounded-xl border transition-all ${theme === 'light' ? 'bg-sas-lavender/10 border-sas-lavender ring-2 ring-sas-lavender/20' : 'bg-sas-navy/30 border-sas-lavender/10 hover:border-sas-lavender/50'}`}
                        >
                            <div className="flex flex-col items-center gap-3 py-4">
                                <Sun className="w-8 h-8 text-sas-text" />
                                <span className="font-medium text-sas-text">Light Mode</span>
                            </div>
                        </button>
                        
                        <button 
                            onClick={() => setTheme('dark')}
                            className={`p-4 rounded-xl border transition-all ${theme === 'dark' ? 'bg-sas-lavender/10 border-sas-lavender ring-2 ring-sas-lavender/20' : 'bg-sas-navy/30 border-sas-lavender/10 hover:border-sas-lavender/50'}`}
                        >
                            <div className="flex flex-col items-center gap-3 py-4">
                                <Moon className="w-8 h-8 text-sas-text" />
                                <span className="font-medium text-sas-text">Dark Mode</span>
                            </div>
                        </button>
                        
                        <button 
                            onClick={() => setTheme('system')}
                            className={`p-4 rounded-xl border transition-all ${theme === 'system' ? 'bg-sas-lavender/10 border-sas-lavender ring-2 ring-sas-lavender/20' : 'bg-sas-navy/30 border-sas-lavender/10 hover:border-sas-lavender/50'}`}
                        >
                            <div className="flex flex-col items-center gap-3 py-4">
                                <Monitor className="w-8 h-8 text-sas-text" />
                                <span className="font-medium text-sas-text">System</span>
                            </div>
                        </button>
                    </div>
                </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
