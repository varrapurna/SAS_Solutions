import type { 
  Dataset, 
  SalesData, 
  ClassificationResult, 
  CustomerSegment, 
  Anomaly, 
  ForecastData,
  KPI,
  User,
  Notification 
} from '@/types';

export const mockUsers: User[] = [
  {
    id: '1',
    username: 'admin',
    email: 'admin@sass.io',
    role: 'admin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
    createdAt: new Date('2024-01-01'),
    lastLogin: new Date(),
    isActive: true,
  },
  {
    id: '2',
    username: 'john.doe',
    email: 'john@sass.io',
    role: 'user',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=john',
    createdAt: new Date('2024-02-15'),
    lastLogin: new Date('2024-03-10'),
    isActive: true,
  },
  {
    id: '3',
    username: 'jane.smith',
    email: 'jane@sass.io',
    role: 'user',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jane',
    createdAt: new Date('2024-02-20'),
    lastLogin: new Date('2024-03-12'),
    isActive: true,
  },
  {
    id: '4',
    username: 'mike.wilson',
    email: 'mike@sass.io',
    role: 'user',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mike',
    createdAt: new Date('2024-03-01'),
    lastLogin: new Date('2024-03-11'),
    isActive: false,
  },
];

export const mockDatasets: Dataset[] = [
  {
    id: '1',
    filename: 'amazon_sales_2024.csv',
    uploadDate: new Date('2024-01-15'),
    uploadedBy: 'admin',
    rowCount: 15420,
    columnCount: 12,
    filePath: '/data/amazon_sales_2024.csv',
    status: 'ready',
  },
  {
    id: '2',
    filename: 'amazon_sales_2025_ytd.csv',
    uploadDate: new Date('2024-03-01'),
    uploadedBy: 'admin',
    rowCount: 8750,
    columnCount: 12,
    filePath: '/data/amazon_sales_2025_ytd.csv',
    status: 'ready',
  },
  {
    id: '3',
    filename: 'crm_export_q1.csv',
    uploadDate: new Date('2024-03-10'),
    uploadedBy: 'john.doe',
    rowCount: 5230,
    columnCount: 8,
    filePath: '/data/crm_export_q1.csv',
    status: 'processing',
  },
];

export const mockSalesData: SalesData[] = Array.from({ length: 50 }, (_, i) => ({
  id: `sale-${i}`,
  datasetId: '1',
  orderId: `ORD-${20240000 + i}`,
  date: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
  product: ['Laptop Pro', 'Wireless Mouse', 'USB-C Hub', 'Monitor 4K', 'Keyboard Mechanical'][Math.floor(Math.random() * 5)],
  category: ['Electronics', 'Accessories', 'Peripherals'][Math.floor(Math.random() * 3)],
  price: [1299, 49, 79, 599, 149][Math.floor(Math.random() * 5)],
  quantity: Math.floor(Math.random() * 5) + 1,
  totalAmount: 0,
  region: ['North America', 'Europe', 'Asia Pacific'][Math.floor(Math.random() * 3)],
  city: ['New York', 'London', 'Tokyo', 'San Francisco', 'Berlin'][Math.floor(Math.random() * 5)],
  country: ['USA', 'UK', 'Japan', 'USA', 'Germany'][Math.floor(Math.random() * 5)],
  paymentMethod: ['Credit Card', 'PayPal', 'Bank Transfer'][Math.floor(Math.random() * 3)],
  customerSegment: ['Enterprise', 'SMB', 'Individual'][Math.floor(Math.random() * 3)],
})).map(sale => ({
  ...sale,
  totalAmount: sale.price * sale.quantity,
}));

export const mockClassificationResults: ClassificationResult[] = [
  {
    id: '1',
    datasetId: '1',
    modelName: 'Random Forest Classifier',
    modelType: 'randomForest',
    accuracy: 0.92,
    precision: 0.89,
    recall: 0.91,
    f1Score: 0.90,
    results: [
      { id: 'r1', label: 'High Intent', confidence: 0.92, features: { pageViews: 15, timeOnSite: 320 } },
      { id: 'r2', label: 'Nurture', confidence: 0.78, features: { pageViews: 8, timeOnSite: 180 } },
      { id: 'r3', label: 'At Risk', confidence: 0.64, features: { pageViews: 3, timeOnSite: 45 } },
      { id: 'r4', label: 'Closed-Lost Signal', confidence: 0.41, features: { pageViews: 1, timeOnSite: 12 } },
    ],
    featureImportance: [
      { feature: 'pageViews', importance: 0.35 },
      { feature: 'timeOnSite', importance: 0.28 },
      { feature: 'emailOpens', importance: 0.18 },
      { feature: 'demoRequested', importance: 0.12 },
      { feature: 'pricingViewed', importance: 0.07 },
    ],
    confusionMatrix: [
      [45, 3, 2],
      [4, 38, 5],
      [2, 4, 41],
    ],
    createdAt: new Date('2024-03-01'),
  },
  {
    id: '2',
    datasetId: '1',
    modelName: 'K-Means Clustering',
    modelType: 'kmeans',
    accuracy: 0.87,
    precision: 0.85,
    recall: 0.86,
    f1Score: 0.855,
    results: [
      { id: 'c1', label: 'VIP Customers', confidence: 0.95, features: { avgOrder: 2500, frequency: 12 } },
      { id: 'c2', label: 'Growth Potential', confidence: 0.82, features: { avgOrder: 800, frequency: 4 } },
      { id: 'c3', label: 'At Risk', confidence: 0.71, features: { avgOrder: 300, frequency: 1 } },
      { id: 'c4', label: 'New Customers', confidence: 0.88, features: { avgOrder: 150, frequency: 1 } },
    ],
    featureImportance: [
      { feature: 'avgOrderValue', importance: 0.42 },
      { feature: 'purchaseFrequency', importance: 0.31 },
      { feature: 'daysSinceLastOrder', importance: 0.18 },
      { feature: 'productCategories', importance: 0.09 },
    ],
    confusionMatrix: [
      [52, 2, 1],
      [3, 48, 4],
      [1, 3, 46],
    ],
    createdAt: new Date('2024-03-05'),
  },
];

export const mockCustomerSegments: CustomerSegment[] = [
  {
    id: '1',
    name: 'VIP',
    description: 'High-value customers with frequent purchases',
    criteria: { minLifetimeValue: 10000, minOrders: 10 },
    customerCount: 245,
    avgValue: 15200,
  },
  {
    id: '2',
    name: 'Growth',
    description: 'Growing customers with increasing order values',
    criteria: { minLifetimeValue: 2000, growthRate: 0.2 },
    customerCount: 892,
    avgValue: 4500,
  },
  {
    id: '3',
    name: 'At Risk',
    description: 'Customers showing signs of churn',
    criteria: { daysSinceLastOrder: 60, decliningTrend: true },
    customerCount: 156,
    avgValue: 1200,
  },
  {
    id: '4',
    name: 'New',
    description: 'Recently acquired customers',
    criteria: { daysSinceFirstOrder: 30 },
    customerCount: 423,
    avgValue: 350,
  },
];

export const mockAnomalies: Anomaly[] = [
  {
    id: '1',
    type: 'Refund Spike',
    severity: 'high',
    description: 'Unusual increase in refund requests (45% above normal)',
    detectedAt: new Date('2024-03-10'),
    relatedData: { category: 'Electronics', region: 'North America' },
  },
  {
    id: '2',
    type: 'Delay Pattern',
    severity: 'medium',
    description: 'Shipping delays detected in European region',
    detectedAt: new Date('2024-03-09'),
    relatedData: { region: 'Europe', avgDelay: 3.5 },
  },
  {
    id: '3',
    type: 'Usage Drop',
    severity: 'low',
    description: 'Platform engagement down 12% from last week',
    detectedAt: new Date('2024-03-08'),
    relatedData: { metric: 'dailyActiveUsers', change: -0.12 },
  },
];

export const mockForecastData: ForecastData[] = [
  { period: 'Jan 2024', predicted: 125000, lowerBound: 115000, upperBound: 135000, actual: 128000 },
  { period: 'Feb 2024', predicted: 132000, lowerBound: 122000, upperBound: 142000, actual: 135000 },
  { period: 'Mar 2024', predicted: 145000, lowerBound: 133000, upperBound: 157000, actual: 142000 },
  { period: 'Apr 2024', predicted: 158000, lowerBound: 144000, upperBound: 172000 },
  { period: 'May 2024', predicted: 165000, lowerBound: 150000, upperBound: 180000 },
  { period: 'Jun 2024', predicted: 172000, lowerBound: 156000, upperBound: 188000 },
];

export const mockKPIs: KPI[] = [
  {
    id: '1',
    name: 'Total Revenue',
    value: 1240000,
    previousValue: 1080000,
    change: 14.8,
    changeType: 'increase',
    unit: 'USD',
    format: 'currency',
  },
  {
    id: '2',
    name: 'Average Order Value',
    value: 245,
    previousValue: 230,
    change: 6.5,
    changeType: 'increase',
    unit: 'USD',
    format: 'currency',
  },
  {
    id: '3',
    name: 'Conversion Rate',
    value: 3.2,
    previousValue: 2.8,
    change: 14.3,
    changeType: 'increase',
    unit: '%',
    format: 'percentage',
  },
  {
    id: '4',
    name: 'Customer Churn',
    value: 2.1,
    previousValue: 2.8,
    change: -25,
    changeType: 'decrease',
    unit: '%',
    format: 'percentage',
  },
];

export const mockNotifications: Notification[] = [
  {
    id: '1',
    type: 'success',
    title: 'Report Generated',
    message: 'Your Q1 Sales Report has been successfully generated.',
    createdAt: new Date('2024-03-12T10:30:00'),
    read: false,
  },
  {
    id: '2',
    type: 'info',
    title: 'New Dataset Uploaded',
    message: 'crm_export_q1.csv has been uploaded and is being processed.',
    createdAt: new Date('2024-03-11T15:45:00'),
    read: true,
  },
  {
    id: '3',
    type: 'warning',
    title: 'Anomaly Detected',
    message: 'Refund spike detected in Electronics category.',
    createdAt: new Date('2024-03-10T09:20:00'),
    read: false,
  },
];

// Chart data for visualizations
export const monthlyRevenueData = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  datasets: [
    {
      label: '2024',
      data: [95000, 102000, 118000, 125000, 132000, 145000, 138000, 142000, 155000, 162000, 175000, 188000],
      color: '#6366F1',
    },
    {
      label: '2023',
      data: [85000, 88000, 92000, 98000, 105000, 110000, 108000, 115000, 122000, 128000, 135000, 142000],
      color: '#14b8a6',
    },
  ],
};

export const categoryDistributionData = {
  labels: ['Electronics', 'Accessories', 'Peripherals', 'Software', 'Services'],
  datasets: [
    {
      label: 'Sales by Category',
      data: [45, 20, 18, 12, 5],
      color: '#6366F1',
    },
  ],
};

export const regionPerformanceData = {
  labels: ['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Middle East'],
  datasets: [
    {
      label: 'Revenue',
      data: [520000, 380000, 240000, 68000, 52000],
      color: '#6366F1',
    },
  ],
};

export const salesFunnelData = [
  { name: 'Visitors', value: 10000, fill: '#6366F1' },
  { name: 'Leads', value: 4500, fill: '#A99BE0' },
  { name: 'Qualified', value: 2200, fill: '#938DC7' },
  { name: 'Opportunities', value: 1200, fill: '#7D7FAE' },
  { name: 'Customers', value: 480, fill: '#14b8a6' },
];
