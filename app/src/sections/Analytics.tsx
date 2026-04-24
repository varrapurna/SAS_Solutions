import { useState, useEffect } from 'react';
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
  ResponsiveContainer,
  ComposedChart,
  Line,
  Legend
} from 'recharts';
import { 
  Calendar, 
  Download, 
  RefreshCw, 
  TrendingUp,
  MapPin,
  Package,
  Users,
  Activity
} from 'lucide-react';
import { toast } from 'sonner';
import { fetchApi } from '@/lib/api';

const COLORS = ['#6366F1', '#14b8a6', '#f59e0b', '#ef4444', '#2196F3'];

export function Analytics() {
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState(() =>
    sessionStorage.getItem('analyticsDateRange') || 'all'
  );
  const [isLoading, setIsLoading] = useState(false);
  
  // Data State
  const [datasets, setDatasets] = useState<any[]>([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>('');
  
  const [kpis, setKpis] = useState<any>(null);
  const [salesTrendData, setSalesTrendData] = useState<any[]>([]);
  const [dailySalesData, setDailySalesData] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [customerSegments, setCustomerSegments] = useState<any[]>([]);
  const [regionalData, setRegionalData] = useState<any[]>([]);

  // Fetch Datasets
  useEffect(() => {
    fetchApi('/datasets/').then(res => res.json()).then(data => {
        const ds = Array.isArray(data) ? data : (data.results || []);
        setDatasets(ds);
        const active = ds.find((d: any) => d.status === 'ready') || ds[0];
        if (active) setSelectedDatasetId(active.id);
    });
  }, []);

  const fetchAnalytics = async () => {
    if (!selectedDatasetId) return;
    setIsLoading(true);
    try {
        const [kpiRes, trendRes, dailyRes, prodRes, custRes, regRes] = await Promise.all([
            fetchApi(`/analytics/datasets/${selectedDatasetId}/kpis/?date_range=${dateRange}`),
            fetchApi(`/analytics/datasets/${selectedDatasetId}/revenue-trend/`),
            fetchApi(`/analytics/datasets/${selectedDatasetId}/daily-sales/`),
            fetchApi(`/analytics/datasets/${selectedDatasetId}/top-products/?limit=10`),
            fetchApi(`/analytics/datasets/${selectedDatasetId}/customer-segments/`),
            fetchApi(`/analytics/datasets/${selectedDatasetId}/sales-by-region/`)
        ]);

        if (kpiRes.ok) setKpis(await kpiRes.json());
        if (trendRes.ok) setSalesTrendData(await trendRes.json());
        if (dailyRes.ok) setDailySalesData(await dailyRes.json());
        if (prodRes.ok) setTopProducts(await prodRes.json());
        if (custRes.ok) setCustomerSegments(await custRes.json());
        if (regRes.ok) setRegionalData(await regRes.json());

    } catch (error) {
        toast.error("Failed to load analytics");
    } finally {
        setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [selectedDatasetId, dateRange]);

  const handleRefresh = () => {
    fetchAnalytics();
    toast.success('Analytics refreshed');
  };

  const handleExport = () => {
    let data: any[] = [];
    let headers: string[] = [];
    let filename = 'analytics';

    switch (activeTab) {
      case 'overview':
      case 'sales':
        data = salesTrendData;
        headers = ['date', 'revenue', 'orders', 'quantity'];
        filename = 'revenue-trend';
        break;
      case 'products':
        data = topProducts;
        headers = ['product', 'revenue', 'units_sold', 'orders', 'avg_price'];
        filename = 'top-products';
        break;
      case 'customers':
        data = customerSegments;
        headers = ['segment', 'customer_count', 'total_revenue', 'avg_order_value', 'total_orders'];
        filename = 'customer-segments';
        break;
      case 'regional':
        data = regionalData;
        headers = ['region', 'revenue', 'orders', 'avg_order_value'];
        filename = 'regional-performance';
        break;
    }

    if (!data.length) {
      toast.error('No data to export');
      return;
    }

    const csv = [
      headers.join(','),
      ...data.map(row => headers.map(h => row[h] ?? '').join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Data exported successfully');
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'sales', label: 'Sales Trends', icon: TrendingUp },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'regional', label: 'Regional', icon: MapPin },
  ];

  /* UI Helpers */
  const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
  const formatNumber = (val: number) => new Intl.NumberFormat('en-US', { notation: 'compact' }).format(val);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-sas-text">Analytics</h1>
          <p className="text-sas-text-secondary">Deep dive into your sales data and performance metrics.</p>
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
              onChange={(e) => {
                setDateRange(e.target.value);
                sessionStorage.setItem('analyticsDateRange', e.target.value);
              }}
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

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-sas-lavender/20 text-sas-lavender'
                : 'bg-sas-navy/50 text-sas-text-secondary hover:bg-sas-navy hover:text-sas-text'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Revenue', value: kpis?.total_revenue?.value || 0, isMoney: true },
              { label: 'Total Orders', value: kpis?.total_orders?.value || 0, isMoney: false },
              { label: 'Avg Order Value', value: kpis?.average_order_value?.value || 0, isMoney: true },
              { label: 'Total Qty', value: kpis?.total_quantity?.value || 0, isMoney: false },
            ].map((metric, i) => (
              <div key={i} className="glass-card p-5">
                <p className="text-sm text-sas-text-secondary mb-1">{metric.label}</p>
                <p className="text-2xl font-heading font-bold text-sas-text">
                    {metric.isMoney ? formatCurrency(metric.value) : formatNumber(metric.value)}
                </p>
              </div>
            ))}
          </div>

          {/* Charts Grid */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Sales Trend */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-heading font-semibold text-sas-text mb-4">Monthly Revenue Trend</h3>
              <div className="h-64 chart-bg p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={salesTrendData}>
                    <defs>
                      <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.15)" />
                    <XAxis dataKey="date" stroke="var(--sas-text-secondary)" fontSize={10} />
                    <YAxis stroke="var(--sas-text-secondary)" fontSize={10} tickFormatter={(v) => `$${v/1000}k`} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--sas-navy-light)', border: '1px solid var(--glass-border)', borderRadius: '12px' }}
                      itemStyle={{ color: 'var(--sas-text)' }}
                      labelStyle={{ color: 'var(--sas-text-secondary)' }}
                      formatter={(v: number) => [formatCurrency(v), 'Revenue']}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="#6366F1" fill="url(#salesGradient)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Customer Segments */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-heading font-semibold text-sas-text mb-4">Customer Segments</h3>
              <div className="h-64 chart-bg p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={customerSegments}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="total_revenue"
                      nameKey="segment"
                      label={({ segment, percent }) => `${segment} ${(percent * 100).toFixed(0)}%`}
                    >
                      {customerSegments.map((_, i) => (
                        <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--sas-navy-light)', border: '1px solid var(--glass-border)', borderRadius: '12px' }}
                      itemStyle={{ color: 'var(--sas-text)' }}
                      formatter={(v: number) => [formatCurrency(v), 'Revenue']}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sales Trends Tab */}
      {activeTab === 'sales' && (
        <div className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-heading font-semibold text-sas-text mb-4">Daily Sales & Orders</h3>
            <div className="h-96 chart-bg p-2">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={dailySalesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.15)" />
                  <XAxis dataKey="date" stroke="var(--sas-text-secondary)" fontSize={10} />
                  <YAxis yAxisId="left" stroke="var(--sas-text-secondary)" fontSize={10} tickFormatter={(v) => `$${v/1000}k`} />
                  <YAxis yAxisId="right" orientation="right" stroke="var(--sas-text-secondary)" fontSize={10} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--sas-navy-light)', border: '1px solid var(--glass-border)', borderRadius: '12px' }}
                    itemStyle={{ color: 'var(--sas-text)' }}
                    formatter={(v: number, n: string) => n === 'revenue' ? formatCurrency(v) : v}
                  />
                  <Legend />
                  <Bar yAxisId="right" dataKey="orders" fill="#14b8a6" name="Orders" />
                  <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="#6366F1" strokeWidth={2} name="Revenue" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-heading font-semibold text-sas-text mb-4">Top Performing Products</h3>
            <div className="h-96 chart-bg p-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProducts} layout="vertical"  style={{ background: 'transparent' }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.15)" />
                  <XAxis type="number" stroke="var(--sas-text-secondary)" fontSize={10} tickFormatter={(v) => `$${v/1000}k`} />
                  <YAxis dataKey="product" type="category" stroke="var(--sas-text-secondary)" fontSize={11} width={150} />
                  <Tooltip 
                  cursor={{ fill: 'rgba(106, 99, 241, 0.14)' }}
                  contentStyle={{ 
                    backgroundColor: 'var(--sas-navy-light)', 
                    border: '1px solid var(--glass-border)',
                    borderRadius: '12px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.15)'
                  }}
                  formatter={(v: number) => formatCurrency(v)}
              />

                  <Bar dataKey="revenue" fill="#6366F1" radius={[0, 4, 4, 0]} name="Revenue" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card overflow-hidden">
            <table className="w-full">
              <thead className="bg-sas-navy/50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-sas-text">Product</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-sas-text">Revenue</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-sas-text">Units Sold</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-sas-text">Orders</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-sas-text">Avg Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sas-lavender/10">
                {topProducts.map((product, i) => (
                  <tr key={i} className="hover:bg-sas-navy/30 transition-colors">
                    <td className="px-6 py-4 text-sas-text truncate max-w-xs">{product.product}</td>
                    <td className="px-6 py-4 text-right text-sas-text">{formatCurrency(product.revenue)}</td>
                    <td className="px-6 py-4 text-right text-sas-text">{product.units_sold}</td>
                    <td className="px-6 py-4 text-right text-sas-text">{product.orders}</td>
                    <td className="px-6 py-4 text-right text-sas-text">{formatCurrency(product.avg_price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customers Tab */}
      {activeTab === 'customers' && (
        <div className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="glass-card p-6">
              <h3 className="text-lg font-heading font-semibold text-sas-text mb-4">Customer Segments (Revenue)</h3>
              <div className="h-64 chart-bg p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={customerSegments}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="total_revenue"
                      nameKey="segment"
                      label
                    >
                      {customerSegments.map((_, i) => (
                        <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--sas-navy-light)', border: '1px solid var(--glass-border)', borderRadius: '12px' }}
                      itemStyle={{ color: 'var(--sas-text)' }}
                      formatter={(v: number) => formatCurrency(v)}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-card p-6">
              <h3 className="text-lg font-heading font-semibold text-sas-text mb-4">Segment Metrics</h3>
              <div className="space-y-4">
                {customerSegments.map((seg, i) => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-sas-navy/50">
                    <span className="text-sas-text-secondary">{seg.segment || 'Other'}</span>
                    <div className="text-right">
                      <span className="text-sas-text font-semibold block">{formatNumber(seg.customer_count)} Customers</span>
                      <span className="text-sas-teal text-sm">{formatCurrency(seg.avg_order_value)} Avg Order</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Regional Tab */}
      {activeTab === 'regional' && (
        <div className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-heading font-semibold text-sas-text mb-4">Regional Performance</h3>
            <div className="h-96 chart-bg p-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={regionalData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.15)" />
                  <XAxis dataKey="region" stroke="var(--sas-text-secondary)" fontSize={11} />
                  <YAxis yAxisId="left" stroke="var(--sas-text-secondary)" fontSize={10} tickFormatter={(v) => `$${v/1000}k`} />
                  <YAxis yAxisId="right" orientation="right" stroke="var(--sas-text-secondary)" fontSize={10} />
                 <Tooltip 
                  cursor={{ fill:  'rgba(106, 99, 241, 0.14)' }}
                  contentStyle={{ 
                    backgroundColor: 'var(--sas-navy-light)', 
                    border: '1px solid var(--glass-border)',
                    borderRadius: '12px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.15)'
                  }}
                  formatter={(v: number) => formatCurrency(v)}
                  />
                  <Legend />
                  <Bar yAxisId="left" dataKey="revenue" fill="#6366F1" name="Revenue" />
                  <Bar yAxisId="right" dataKey="orders" fill="#14b8a6" name="Orders" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card overflow-hidden">
            <table className="w-full">
              <thead className="bg-sas-navy/50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-sas-text">Region</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-sas-text">Revenue</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-sas-text">Orders</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-sas-text">Avg Order</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sas-lavender/10">
                {regionalData.map((region, i) => (
                  <tr key={i} className="hover:bg-sas-navy/30 transition-colors">
                    <td className="px-6 py-4 text-sas-text">{region.region}</td>
                    <td className="px-6 py-4 text-right text-sas-text">{formatCurrency(region.revenue)}</td>
                    <td className="px-6 py-4 text-right text-sas-text">{formatNumber(region.orders)}</td>
                    <td className="px-6 py-4 text-right text-sas-text">{formatCurrency(region.avg_order_value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
