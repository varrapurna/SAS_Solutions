import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  DollarSign,
  Users,
  ShoppingCart,
  Activity,
  Calendar,
  Download,
  RefreshCw,
  FileText,
  AlertCircle
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { toast } from 'sonner';
import { fetchApi } from '@/lib/api';

const COLORS = ['#6366F1', '#14b8a6', '#f59e0b', '#ef4444', '#2196F3'];

export function Dashboard() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [dateRange, setDateRange] = useState('all');
  
  // Data State
  const [datasets, setDatasets] = useState<any[]>([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>('');
  
  const [kpis, setKpis] = useState<any>(null);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [funnelData, setFunnelData] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);

  // Fetch Datasets on Mount
  useEffect(() => {
    const loadDatasets = async () => {
        try {
            const res = await fetchApi('/datasets/');
            if (res.ok) {
                const data = await res.json();
                const ds = Array.isArray(data) ? data : (data.results || []);
                setDatasets(ds);
                // Prefer the first ready dataset, fallback to first dataset
                const active = ds.find((d: any) => d.status === 'ready') || ds[0];
                if (active) setSelectedDatasetId(active.id);
            }
        } catch (error) {
            console.error("Failed to load datasets", error);
        }
    };
    loadDatasets();
    
    // Also fetch activities
    const loadActivities = async () => {
        try {
            const res = await fetchApi('/auth/activities/');
            if (res.ok) {
                const data = await res.json();
                setActivities(data.results || data);
            }
        } catch (error) {
            console.error("Failed to load activities", error);
        }
    };
    loadActivities();
  }, []);

  // Fetch Analytics when Dataset changes
  const fetchAnalytics = async () => {
    if (!selectedDatasetId) return;
    
    setIsLoading(true);
    try {
        const [kpiRes, revRes, catRes, funRes] = await Promise.all([
            fetchApi(`/analytics/datasets/${selectedDatasetId}/kpis/?date_range=${dateRange}`),
            fetchApi(`/analytics/datasets/${selectedDatasetId}/revenue-trend/`),
            fetchApi(`/analytics/datasets/${selectedDatasetId}/sales-by-category/`),
            fetchApi(`/analytics/datasets/${selectedDatasetId}/sales-funnel/`)
        ]);

        if (kpiRes.ok) setKpis(await kpiRes.json());
        if (revRes.ok) setRevenueData(await revRes.json());
        if (catRes.ok) setCategoryData(await catRes.json());
        if (funRes.ok) setFunnelData(await funRes.json());

    } catch (error) {
        toast.error("Failed to load analytics data");
    } finally {
        setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [selectedDatasetId, dateRange]);

  const handleRefresh = () => {
    fetchAnalytics();
    toast.success('Dashboard refreshed');
  };

  const handleExport = () => {
    if (!kpis && !revenueData.length) {
      toast.error('No data to export');
      return;
    }
    const rows = [
      ['Metric', 'Value'],
      ['Total Revenue', kpis?.total_revenue?.value ?? 0],
      ['Total Orders', kpis?.total_orders?.value ?? 0],
      ['Avg Order Value', kpis?.average_order_value?.value ?? 0],
      ['Unique Customers', kpis?.unique_customers?.value ?? 0],
      [],
      ['Date', 'Revenue', 'Orders'],
      ...revenueData.map(r => [r.date, r.revenue, r.orders]),
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dashboard-${dateRange}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Dashboard data exported');
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value);
  };

  // Helper to map backend KPI keys to UI Config
  const getDisplayKPIs = () => {
      if (!kpis) return [];
      return [
          {
              id: 'revenue',
              name: 'Total Revenue',
              value: kpis.total_revenue?.value || 0,
              change: kpis.total_revenue?.change || 0,
              changeType: kpis.total_revenue?.change_type || 'neutral',
              icon: DollarSign,
              format: 'currency'
          },
          {
              id: 'orders',
              name: 'Total Orders',
              value: kpis.total_orders?.value || 0,
              change: kpis.total_orders?.change || 0,
              changeType: kpis.total_orders?.change_type || 'neutral',
              icon: ShoppingCart,
              format: 'number'
          },
          {
              id: 'aov',
              name: 'Avg Order Value',
              value: kpis.average_order_value?.value || 0,
              change: kpis.average_order_value?.change || 0,
              changeType: kpis.average_order_value?.change_type || 'neutral',
              icon: TrendingUp,
              format: 'currency'
          },
          {
              id: 'customers',
              name: 'Unique Customers',
              value: kpis.unique_customers?.value || 0,
              change: kpis.unique_customers?.change || 0,
              changeType: kpis.unique_customers?.change_type || 'neutral',
              icon: Users,
              format: 'number'
          }
      ];
  };

  const selectedDataset = datasets.find(d => d.id === selectedDatasetId);
  const isProcessing = selectedDataset && selectedDataset.status !== 'ready';

  // Auto-refresh every 5s while dataset is processing
  useEffect(() => {
    if (!isProcessing) return;
    const timer = setInterval(async () => {
      try {
        const res = await fetchApi('/datasets/');
        if (res.ok) {
          const data = await res.json();
          const ds = Array.isArray(data) ? data : (data.results || []);
          setDatasets(ds);
          const found = ds.find((d: any) => d.id === selectedDatasetId);
          if (found?.status === 'ready') fetchAnalytics();
        }
      } catch {}
    }, 5000);
    return () => clearInterval(timer);
  }, [isProcessing, selectedDatasetId]);

  if(!datasets.length) {
      return (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-sas-lavender/20 flex items-center justify-center">
                <FileText className="w-8 h-8 text-sas-lavender" />
            </div>
            <h2 className="text-2xl font-bold text-sas-text">No Datasets Found</h2>
            <p className="text-sas-text-secondary max-w-md">
                Upload your sales data in the Data Management section to see your analytics dashboard come to life.
            </p>
             
             <button 
               onClick={() => navigate('/data-management')}
               className="p-4 bg-sas-navy/50 rounded-xl border border-sas-lavender/10 text-sm text-sas-lavender hover:bg-sas-navy hover:text-white transition-colors cursor-pointer"
             >
                Navigate to <strong>Data Management</strong> to upload a CSV file.
             </button>
        </div>
      );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-sas-text">Dashboard</h1>
          <p className="text-sas-text-secondary">Welcome back! Here's what's happening with your sales.</p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Dataset Selector */}
          <div className="hidden sm:block">
            <select 
                value={selectedDatasetId}
                onChange={(e) => setSelectedDatasetId(e.target.value)}
                className="px-3 py-2 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sm text-sas-text focus:outline-none cursor-pointer max-w-[200px]"
            >
                {datasets.map(d => (
                    <option key={d.id} value={d.id}>{d.filename}</option>
                ))}
            </select>
          </div>

          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-sas-navy/50 border border-sas-lavender/10">
            <Calendar className="w-4 h-4 text-sas-text-secondary" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-transparent text-sm text-sas-text focus:outline-none cursor-pointer"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="ytd">Year to date</option>
              <option value="all">All Time</option>
            </select>
          </div>
          
          <button 
            onClick={handleRefresh}
            className={`p-2 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text-secondary hover:text-sas-text transition-colors ${isLoading ? 'animate-spin' : ''}`}
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          
          <button onClick={handleExport} className="btn-primary flex items-center gap-2 text-sm">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Processing Banner */}
      {isProcessing && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30 text-yellow-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">
            <strong>{selectedDataset?.filename}</strong> is still being processed. Analytics will appear automatically once ready — refreshing every 5 seconds.
          </p>
        </div>
      )}

      {/* No data for selected period */}
      {kpis && !isLoading && !isProcessing && dateRange !== 'all' &&
        getDisplayKPIs().every(k => k.value === 0) && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">
            No data found for <strong>{dateRange === 'ytd' ? 'Year to date' : dateRange === '7d' ? 'Last 7 days' : dateRange === '30d' ? 'Last 30 days' : 'Last 90 days'}</strong>.
            Your dataset may contain older records — try switching to <button onClick={() => setDateRange('all')} className="underline font-semibold hover:text-blue-300">All Time</button>.
          </p>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {getDisplayKPIs().map((kpi) => (
          <div key={kpi.id} className="glass-card p-5 hover:translate-y-[-2px] transition-transform">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                kpi.changeType === 'increase' ? 'bg-sas-teal/20' : 'bg-sas-lavender/20'
              }`}>
                <kpi.icon className={`w-5 h-5 ${kpi.changeType === 'increase' ? 'text-sas-teal' : 'text-sas-lavender'}`} />
              </div>
            </div>
            
            <p className="text-sm text-sas-text-secondary mb-1">{kpi.name}</p>
            <p className="text-2xl font-heading font-bold text-sas-text">
              {kpi.format === 'currency' ? formatCurrency(kpi.value) : formatNumber(kpi.value)}
            </p>
          </div>
        ))}
        {/* Fill empty if loading or error */}
        {!kpis && isLoading && [1,2,3,4].map(i => (
             <div key={i} className="glass-card p-5 h-32 animate-pulse bg-sas-navy/50"></div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-heading font-semibold text-sas-text">Revenue Overview</h3>
              <p className="text-sm text-sas-text-secondary">Revenue trend over time</p>
            </div>
          </div>
          
          <div className="h-72 chart-bg p-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.15)" />
                <XAxis dataKey="date" stroke="var(--sas-text-secondary)" fontSize={12} />
                <YAxis stroke="var(--sas-text-secondary)" fontSize={12} tickFormatter={(v) => `$${v/1000}k`} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--sas-navy-light)', 
                    border: '1px solid var(--glass-border)',
                    borderRadius: '12px'
                  }}
                  itemStyle={{ color: 'var(--sas-text)' }}
                  labelStyle={{ color: 'var(--sas-text-secondary)' }}
                  formatter={(v: number) => [formatCurrency(v), 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#6366F1" fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Distribution */}
        <div className="glass-card p-6">
          <div className="mb-6">
            <h3 className="text-lg font-heading font-semibold text-sas-text">Sales by Category</h3>
            <p className="text-sm text-sas-text-secondary">Distribution across categories</p>
          </div>
          
          <div className="h-56 chart-bg p-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="percentage"
                  nameKey="category"
                >
                  {categoryData.map((_, i) => (
                    <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ 
                    backgroundColor: 'var(--sas-navy-light)', 
                    border: '1px solid var(--glass-border)',
                    borderRadius: '12px'
                  }}
                  itemStyle={{ color: 'var(--sas-text)' }}
                  labelStyle={{ color: 'var(--sas-text-secondary)' }}
                  formatter={(v: number, n: string) => [`${v.toFixed(1)}%`, n]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="space-y-2 mt-4 max-h-40 overflow-y-auto">
            {categoryData.map((item, i) => (
              <div key={item.category} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-sm text-sas-text-secondary">{item.category}</span>
                </div>
                <span className="text-sm text-sas-text font-medium">{item.percentage?.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Sales Funnel */}
        <div className="glass-card p-6">
          <div className="mb-6">
            <h3 className="text-lg font-heading font-semibold text-sas-text">Sales Funnel</h3>
            <p className="text-sm text-sas-text-secondary">Conversion by customer segment</p>
          </div>
          
          <div className="h-64 chart-bg p-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} layout="vertical" style={{ background: 'transparent' }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" horizontal={false} />
                <XAxis type="number" stroke="var(--sas-text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis dataKey="stage" type="category" stroke="var(--sas-text-secondary)" fontSize={12} width={100} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(99,102,241,0.08)' }}
                  contentStyle={{ 
                    backgroundColor: 'var(--sas-navy-light)', 
                    border: '1px solid var(--glass-border)',
                    borderRadius: '12px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.15)'
                  }}
                  itemStyle={{ color: 'var(--sas-text)' }}
                  labelStyle={{ color: 'var(--sas-text-secondary)' }}
                />
                <Bar dataKey="count" fill="#6366F1" radius={[0, 6, 6, 0]} name="Customers" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-heading font-semibold text-sas-text">Recent Activity</h3>
              <p className="text-sm text-sas-text-secondary">Latest system events</p>
            </div>
          </div>
          
          <div className="space-y-4 max-h-64 overflow-y-auto">
            {activities.length > 0 ? activities.map((activity, i) => (
              <div key={activity.id || i} className="flex items-start gap-4 p-3 rounded-xl hover:bg-sas-navy/50 transition-colors cursor-pointer">
                <div className="w-10 h-10 rounded-xl bg-sas-navy flex items-center justify-center text-sas-teal">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sas-text font-medium">{activity.action}</p>
                  <p className="text-sm text-sas-text-secondary">
                      {activity.details} • {new Date(activity.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            )) : (
                <p className="text-sas-text-secondary text-center py-4">No recent activity</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
