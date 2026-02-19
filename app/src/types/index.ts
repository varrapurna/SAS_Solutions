// User Types
export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  avatar?: string;
  createdAt: Date;
  lastLogin?: Date;
  isActive: boolean;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Dataset Types
export interface Dataset {
  id: string;
  filename: string;
  uploadDate: Date;
  uploadedBy: string;
  rowCount: number;
  columnCount: number;
  filePath: string;
  status: 'processing' | 'ready' | 'error';
}

export interface SalesData {
  id: string;
  datasetId: string;
  orderId: string;
  date: Date;
  product: string;
  category: string;
  price: number;
  quantity: number;
  totalAmount: number;
  region: string;
  city: string;
  country: string;
  paymentMethod: string;
  customerSegment: string;
}

// ML Classification Types
export type MLModelType = 'randomForest' | 'kmeans' | 'decisionTree' | 'logisticRegression' | 'xgboost';

export interface ClassificationResult {
  id: string;
  datasetId: string;
  modelName: string;
  modelType: MLModelType;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  results: ClassificationItem[];
  featureImportance: FeatureImportance[];
  confusionMatrix: number[][];
  createdAt: Date;
}

export interface ClassificationItem {
  id: string;
  label: string;
  confidence: number;
  features: Record<string, number | string>;
}

export interface FeatureImportance {
  feature: string;
  importance: number;
}

// Chart Types
export type ChartType = 'line' | 'bar' | 'pie' | 'area' | 'scatter' | 'heatmap' | 'gauge' | 'funnel' | 'treemap';

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    color?: string;
    backgroundColor?: string;
    borderColor?: string;
  }[];
}

// Filter Types
export interface DateRange {
  start: Date;
  end: Date;
}

export interface FilterState {
  dateRange: DateRange;
  categories: string[];
  regions: string[];
  priceRange: [number, number];
  customerSegments: string[];
}

// Report Types
export interface Report {
  id: string;
  userId: string;
  reportName: string;
  filters: FilterState;
  pdfPath?: string;
  createdAt: Date;
  status: 'generating' | 'ready' | 'error';
}

// Dashboard Types
export interface DashboardWidget {
  id: string;
  type: ChartType;
  title: string;
  data: ChartData;
  position: { x: number; y: number; w: number; h: number };
}

export interface DashboardLayout {
  id: string;
  name: string;
  widgets: DashboardWidget[];
  isDefault: boolean;
}

// Notification Types
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  createdAt: Date;
  read: boolean;
}

// Segment Types
export interface CustomerSegment {
  id: string;
  name: string;
  description: string;
  criteria: Record<string, any>;
  customerCount: number;
  avgValue: number;
}

// Anomaly Types
export interface Anomaly {
  id: string;
  type: string;
  severity: 'low' | 'medium' | 'high';
  description: string;
  detectedAt: Date;
  relatedData?: Record<string, any>;
}

// Forecast Types
export interface ForecastData {
  period: string;
  predicted: number;
  lowerBound: number;
  upperBound: number;
  actual?: number;
}

// KPI Types
export interface KPI {
  id: string;
  name: string;
  value: number;
  previousValue: number;
  change: number;
  changeType: 'increase' | 'decrease' | 'neutral';
  unit: string;
  format: 'number' | 'currency' | 'percentage';
}
