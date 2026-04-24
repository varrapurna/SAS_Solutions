import { useState, useEffect } from 'react';
import {
  Brain,
  Play,
  RefreshCw,
  CheckCircle,
  Loader2,
  BarChart3,
  Plus,
  AlertCircle,
  Target,
  Users,
  TrendingUp,
  MapPin,
  Tag,
  Layers,
  ChevronRight,
  Info,
  Zap,
  X,
  ShieldAlert,
} from 'lucide-react';
import { toast } from 'sonner';
import { fetchApi } from '@/lib/api';

// ─── Use-Case Config ─────────────────────────────────────────────────────────
// What each model type does, in plain English
const MODEL_META: Record<string, {
  icon: React.ElementType;
  color: string;
  what: string;          // "What it predicts"
  output: string;        // e.g. "Product Category"
  bestFor: string[];
  forecastNote?: string; // optional forecast window info
}> = {
  random_forest: {
    icon: Layers,
    color: 'text-indigo-400',
    what: 'Classifies items by learning patterns across multiple data points',
    output: 'Category / Class label',
    bestFor: ['Auto-tag products', 'Inventory category planning', 'Data cleanup'],
  },
  xgboost: {
    icon: Zap,
    color: 'text-yellow-400',
    what: 'High-accuracy sales & category forecasting using boosted decision trees',
    output: 'Sales category or revenue bucket',
    bestFor: ['Quarterly stock decisions', 'Sales forecasting', 'Demand planning'],
    forecastNote: 'Best for 30–90 day predictions',
  },
  kmeans: {
    icon: Users,
    color: 'text-teal-400',
    what: 'Groups customers into segments based on purchasing behavior',
    output: 'Customer segment (High-Value / Regular / Occasional)',
    bestFor: ['Targeted campaigns', 'Loyalty tiers', 'Personalised pricing'],
  },
  decision_tree: {
    icon: Target,
    color: 'text-purple-400',
    what: 'Classifies using simple if-then rules — fast and explainable',
    output: 'Customer tier or segment',
    bestFor: ['Sales team prioritization', 'Account scoring', 'Rule-based decisions'],
  },
  logistic_regression: {
    icon: TrendingUp,
    color: 'text-green-400',
    what: 'Predicts the probability of an outcome such as churn or conversion',
    output: 'Probability score (0–100%)',
    bestFor: ['Churn risk scoring', 'Conversion likelihood', 'Lead qualification'],
  },
};

// Use-case options shown in the "Create Model" modal (user-friendly → algorithm)
const USE_CASE_OPTIONS = [
  {
    label: 'Group customers by buying behavior',
    sublabel: 'Segments customers into High-Value, Regular, Occasional',
    algorithm: 'kmeans',
    icon: Users,
  },
  {
    label: 'Predict product / sales category',
    sublabel: 'Auto-tags products and forecasts which category sells most',
    algorithm: 'random_forest',
    icon: Layers,
  },
  {
    label: 'Forecast quarterly sales performance',
    sublabel: 'Predicts revenue buckets for the next 30–90 days',
    algorithm: 'xgboost',
    icon: Zap,
  },
  {
    label: 'Classify customer tier (Enterprise / SMB / Individual)',
    sublabel: 'Helps sales teams prioritize and price correctly',
    algorithm: 'decision_tree',
    icon: Target,
  },
  {
    label: 'Score churn risk or conversion likelihood',
    sublabel: 'Assigns a probability score per customer',
    algorithm: 'logistic_regression',
    icon: TrendingUp,
  },
  {
    label: 'Predict top-performing region',
    sublabel: 'Finds which region will have highest sales given product & price',
    algorithm: 'random_forest',
    icon: MapPin,
  },
];

// ─────────────────────────────────────────────────────────────────────────────

export function MLClassification() {
  const [activeTab, setActiveTab] = useState('models');
  const [datasets, setDatasets] = useState<any[]>([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>('');

  const [mlModels, setMlModels] = useState<any[]>([]);
  const [selectedModelId, setSelectedModelId] = useState<string>('');
  const [isTraining, setIsTraining] = useState(false);
  const [isRunning, setIsRunning] = useState(false);

  const [latestResult, setLatestResult] = useState<any>(null);
  const [showNewModelModal, setShowNewModelModal] = useState(false);

  // Segments
  const [segments, setSegments] = useState<any[]>([]);
  const [isSegmenting, setIsSegmenting] = useState(false);

  // Anomalies
  const [anomalies, setAnomalies] = useState<any[]>([]);
  const [isDetecting, setIsDetecting] = useState(false);
  const [selectedUseCase, setSelectedUseCase] = useState(0);
  const [newModel, setNewModel] = useState({ name: '', description: '' });

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchData = async () => {
    try {
      const [dsRes, modelRes] = await Promise.all([
        fetchApi('/datasets/'),
        fetchApi('/ml/models/'),
      ]);
      if (dsRes.ok) {
        const d = await dsRes.json();
        const ds = Array.isArray(d) ? d : d.results || [];
        setDatasets(ds);
        if (ds.length && !selectedDatasetId) setSelectedDatasetId(ds[0].id);
      }
      if (modelRes.ok) {
        const m = await modelRes.json();
        const models = Array.isArray(m) ? m : m.results || [];
        setMlModels(models);
        if (models.length && !selectedModelId) setSelectedModelId(models[0].id);
      }
    } catch {
      toast.error('Failed to load data');
    }
  };

  useEffect(() => { fetchData(); }, []);

  const currentModel = mlModels.find(m => m.id === selectedModelId);
  const meta = currentModel ? (MODEL_META[currentModel.model_type] || MODEL_META.random_forest) : null;

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleCreateModel = async () => {
    const useCase = USE_CASE_OPTIONS[selectedUseCase];
    if (!newModel.name.trim()) { toast.error('Please enter a model name'); return; }
    try {
      const res = await fetchApi('/ml/models/', {
        method: 'POST',
        body: JSON.stringify({
          name: newModel.name,
          description: newModel.description || useCase.sublabel,
          model_type: useCase.algorithm,
          model_source: 'native',
          features: [],
          target_column: '',
        }),
      });
      if (res.ok) {
        toast.success('Model created');
        setShowNewModelModal(false);
        setNewModel({ name: '', description: '' });
        fetchData();
      } else {
        const err = await res.json();
        toast.error(err.error || 'Failed to create model');
      }
    } catch { toast.error('Error creating model'); }
  };

  const handleTrainModel = async () => {
    if (!selectedModelId || !selectedDatasetId) return;
    setIsTraining(true);
    try {
      const res = await fetchApi(`/ml/models/${selectedModelId}/train/`, {
        method: 'POST',
        body: JSON.stringify({ dataset_id: selectedDatasetId }),
      });
      if (res.ok) { toast.success('Model training started'); fetchData(); }
      else toast.error('Failed to start training');
    } catch { toast.error('Error triggering training'); }
    finally { setIsTraining(false); }
  };

  const handleRunSegments = async () => {
    if (!selectedDatasetId) { toast.error('Select a dataset first'); return; }
    setIsSegmenting(true);
    toast.info('Running customer segmentation…');
    try {
      const res = await fetchApi(`/ml/segments/${selectedDatasetId}/create/`, {
        method: 'POST',
        body: JSON.stringify({ n_clusters: 4, features: ['price', 'quantity', 'total_amount'] }),
      });
      if (res.ok) {
        const data = await res.json();
        setSegments(data.segments || []);
        setActiveTab('segments');
        toast.success('Segmentation complete!');
      } else {
        const err = await res.json();
        toast.error(err.error || 'Segmentation failed');
      }
    } catch { toast.error('Error running segmentation'); }
    finally { setIsSegmenting(false); }
  };

  const handleDetectAnomalies = async () => {
    if (!selectedDatasetId) { toast.error('Select a dataset first'); return; }
    setIsDetecting(true);
    toast.info('Detecting anomalies…');
    try {
      const res = await fetchApi(`/ml/anomalies/${selectedDatasetId}/detect/`, {
        method: 'POST',
        body: JSON.stringify({ column: 'total_amount', method: 'iqr', threshold: 1.5 }),
      });
      if (res.ok) {
        const data = await res.json();
        setAnomalies(data.anomalies || []);
        setActiveTab('anomalies');
        toast.success(`Found ${data.anomalies?.length || 0} anomalies`);
      } else {
        const err = await res.json();
        toast.error(err.error || 'Detection failed');
      }
    } catch { toast.error('Error detecting anomalies'); }
    finally { setIsDetecting(false); }
  };

  const handleRun = async () => {
    if (!selectedModelId || !selectedDatasetId) {
      toast.error('Select a model and dataset first');
      return;
    }
    setIsRunning(true);
    toast.info('Running model…');
    try {
      const res = await fetchApi(`/ml/classify/${selectedDatasetId}/`, {
        method: 'POST',
        body: JSON.stringify({ model_id: selectedModelId }),
      });
      if (res.ok) {
        const data = await res.json();
        setLatestResult(data);
        setActiveTab('results');
        toast.success('Done! See Results tab.');
      } else {
        const err = await res.json();
        toast.error(err.error || 'Run failed');
      }
    } catch { toast.error('Error running model'); }
    finally { setIsRunning(false); }
  };

  // ── Helpers ────────────────────────────────────────────────────────────────
  const classColors = ['#6366F1', '#14b8a6', '#f59e0b', '#ef4444', '#2196F3', '#9333ea'];

  // ══════════════════════════════════════════════════════════════════════════
  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-sas-text">ML Models</h1>
          <p className="text-sas-text-secondary">Run AI predictions on your sales data — no coding needed.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowNewModelModal(true)} className="btn-secondary flex items-center gap-2">
            <Plus className="w-4 h-4" /> New Model
          </button>
          <select
            value={selectedDatasetId}
            onChange={e => setSelectedDatasetId(e.target.value)}
            className="px-4 py-2 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sm text-sas-text focus:outline-none max-w-[200px]"
          >
            {datasets.map(d => <option key={d.id} value={d.id}>{d.filename}</option>)}
          </select>
          <button
            onClick={handleRun}
            disabled={isRunning || !datasets.length || !selectedModelId}
            className="btn-primary flex items-center gap-2"
          >
            {isRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            {isRunning ? 'Running…' : 'Run Model'}
          </button>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'models',    label: 'Models',            icon: Brain },
          { id: 'results',   label: 'Results',           icon: BarChart3 },
          { id: 'segments',  label: 'Customer Segments', icon: Users },
          { id: 'anomalies', label: 'Anomaly Detection', icon: ShieldAlert },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-sas-lavender/20 text-sas-lavender'
                : 'bg-sas-navy/50 text-sas-text-secondary hover:text-sas-text'
            }`}
          >
            <tab.icon className="w-4 h-4" />{tab.label}
          </button>
        ))}
      </div>

      {/* ════════════════════ MODELS TAB ════════════════════ */}
      {activeTab === 'models' && (
        <div className="space-y-6">

          {/* Model Cards Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mlModels.map(model => {
              const m = MODEL_META[model.model_type] || MODEL_META.random_forest;
              const Icon = m.icon;
              const isSelected = model.id === selectedModelId;
              return (
                <div
                  key={model.id}
                  onClick={() => setSelectedModelId(model.id)}
                  className={`glass-card p-5 cursor-pointer transition-all hover:translate-y-[-2px] relative flex flex-col gap-3 ${
                    isSelected ? 'ring-2 ring-sas-lavender' : ''
                  }`}
                >
                  {/* Top row */}
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 rounded-xl bg-sas-navy flex items-center justify-center">
                      <Icon className={`w-5 h-5 ${m.color}`} />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                        model.status === 'ready'
                          ? 'bg-teal-500/15 text-teal-400'
                          : model.status === 'training'
                          ? 'bg-yellow-500/15 text-yellow-400'
                          : 'bg-red-500/15 text-red-400'
                      }`}>
                        {model.status === 'ready' ? 'Ready' : model.status === 'training' ? 'Training…' : model.status}
                      </span>
                      {isSelected && <ChevronRight className="w-4 h-4 text-sas-lavender" />}
                    </div>
                  </div>

                  {/* Name */}
                  <div>
                    <h3 className="font-semibold text-sas-text">{model.name}</h3>
                    <p className="text-xs text-sas-text-secondary mt-0.5 line-clamp-2">{model.description}</p>
                  </div>

                  {/* What it outputs */}
                  <div className="flex items-center gap-1.5 text-xs text-sas-lavender bg-sas-lavender/10 px-2.5 py-1.5 rounded-lg w-fit">
                    <Tag className="w-3 h-3" />
                    <span>Predicts: <strong>{m.output}</strong></span>
                  </div>

                  {/* Best for pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {m.bestFor.map(tag => (
                      <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-sas-navy text-sas-text-secondary border border-sas-lavender/10">
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Accuracy */}
                  {model.accuracy > 0 && (
                    <div className="flex items-center justify-between pt-1 border-t border-sas-lavender/10">
                      <span className="text-xs text-sas-text-secondary">Accuracy</span>
                      <span className={`text-sm font-bold ${
                        model.accuracy >= 0.9 ? 'text-teal-400' :
                        model.accuracy >= 0.7 ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {(model.accuracy * 100).toFixed(0)}%
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Selected Model Detail Panel */}
          {currentModel && meta && (
            <div className="glass-card p-6 space-y-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-sas-navy flex items-center justify-center">
                    <meta.icon className={`w-6 h-6 ${meta.color}`} />
                  </div>
                  <div>
                    <h3 className="text-xl font-heading font-semibold text-sas-text">{currentModel.name}</h3>
                    <p className="text-sm text-sas-text-secondary">{currentModel.description}</p>
                  </div>
                </div>
                <button
                  onClick={handleTrainModel}
                  disabled={isTraining}
                  className="btn-primary flex items-center gap-2 shrink-0"
                >
                  {isTraining
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Training…</>
                    : <><RefreshCw className="w-4 h-4" /> {currentModel.status === 'pending' ? 'Train Now' : 'Retrain'}</>}
                </button>
              </div>

              {/* Info cards row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-sas-navy/50 space-y-1">
                  <p className="text-xs text-sas-text-secondary">What it predicts</p>
                  <p className="text-sm font-semibold text-sas-text">{meta.output}</p>
                </div>
                <div className="p-3 rounded-xl bg-sas-navy/50 space-y-1">
                  <p className="text-xs text-sas-text-secondary">Algorithm</p>
                  <p className="text-sm font-semibold text-sas-text capitalize">{currentModel.model_type.replace('_', ' ')}</p>
                </div>
                <div className="p-3 rounded-xl bg-sas-navy/50 space-y-1">
                  <p className="text-xs text-sas-text-secondary">Accuracy</p>
                  <p className={`text-sm font-bold ${
                    currentModel.accuracy >= 0.9 ? 'text-teal-400' :
                    currentModel.accuracy >= 0.7 ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {currentModel.accuracy ? `${(currentModel.accuracy * 100).toFixed(1)}%` : 'Not trained'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-sas-navy/50 space-y-1">
                  <p className="text-xs text-sas-text-secondary">F1 Score</p>
                  <p className="text-sm font-semibold text-sas-text">
                    {currentModel.f1_score ? `${(currentModel.f1_score * 100).toFixed(1)}%` : '—'}
                  </p>
                </div>
              </div>

              {/* How to use */}
              <div className="flex items-start gap-2.5 p-4 rounded-xl bg-sas-lavender/5 border border-sas-lavender/10">
                <Info className="w-4 h-4 text-sas-lavender mt-0.5 shrink-0" />
                <div className="text-sm text-sas-text-secondary">
                  <span className="font-semibold text-sas-text">How to use: </span>
                  {meta.what}.{meta.forecastNote ? ` ${meta.forecastNote}.` : ''}
                  {' '}Best for: <span className="text-sas-lavender">{meta.bestFor.join(', ')}</span>.
                </div>
              </div>

              {/* Run button */}
              <button
                onClick={handleRun}
                disabled={isRunning || !selectedDatasetId}
                className="btn-primary w-full flex items-center justify-center gap-2 py-3"
              >
                {isRunning
                  ? <><Loader2 className="w-5 h-5 animate-spin" /> Running…</>
                  : <><Play className="w-5 h-5" /> Run {currentModel.name} on selected dataset</>}
              </button>
            </div>
          )}

          {mlModels.length === 0 && (
            <div className="glass-card p-12 text-center text-sas-text-secondary">
              <Brain className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No ML models yet.</p>
              <p className="text-sm mt-1">Click <strong>New Model</strong> to create your first AI model.</p>
            </div>
          )}
        </div>
      )}

      {/* ════════════════════ RESULTS TAB ════════════════════ */}
      {activeTab === 'results' && (
        <div className="space-y-6">
          {!latestResult ? (
            <div className="glass-card p-12 text-center text-sas-text-secondary">
              <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No results yet.</p>
              <p className="text-sm mt-1">Select a model and click <strong>Run Model</strong> to see predictions here.</p>
            </div>
          ) : (() => {
            const results = Array.isArray(latestResult.results) ? latestResult.results : [];
            const total = results.length;
            const avgConf = total > 0
              ? results.reduce((s: number, r: any) => s + (r.confidence || 0), 0) / total
              : 0;
            const high = results.filter((r: any) => r.confidence > 0.8).length;
            const low  = results.filter((r: any) => r.confidence <= 0.5).length;

            const classCounts: Record<string, number> = {};
            results.forEach((r: any) => {
              const cls = r.predicted_class?.toString() || 'Unknown';
              classCounts[cls] = (classCounts[cls] || 0) + 1;
            });

            return (
              <>
                {/* Summary KPIs */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Records Analysed', value: total.toLocaleString(), color: 'text-sas-text' },
                    { label: 'Avg Confidence', value: `${(avgConf * 100).toFixed(1)}%`, color: 'text-sas-lavender' },
                    { label: 'High Confidence', value: high.toLocaleString(), sub: '> 80%', color: 'text-teal-400' },
                    { label: 'Low Confidence', value: low.toLocaleString(), sub: '≤ 50%', color: 'text-red-400' },
                  ].map(k => (
                    <div key={k.label} className="glass-card p-5">
                      <p className="text-sm text-sas-text-secondary mb-1">{k.label}</p>
                      <p className={`text-2xl font-heading font-bold ${k.color}`}>{k.value}</p>
                      {k.sub && <p className="text-xs text-sas-text-secondary">{k.sub}</p>}
                    </div>
                  ))}
                </div>

                {/* Model metrics */}
                {latestResult.accuracy != null && (
                  <div className="glass-card p-6">
                    <h3 className="text-lg font-heading font-semibold text-sas-text mb-4">Model Performance</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        { label: 'Accuracy',  value: latestResult.accuracy,  color: '#6366F1' },
                        { label: 'Precision', value: latestResult.precision, color: '#14b8a6' },
                        { label: 'Recall',    value: latestResult.recall,    color: '#f59e0b' },
                        { label: 'F1 Score',  value: latestResult.f1_score,  color: '#22c55e' },
                      ].filter(m => m.value != null).map(metric => (
                        <div key={metric.label} className="text-center p-4 rounded-xl bg-sas-navy/30">
                          <div className="relative w-16 h-16 mx-auto mb-2">
                            <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90">
                              <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
                              <circle cx="18" cy="18" r="15.9" fill="none"
                                stroke={metric.color} strokeWidth="3"
                                strokeDasharray={`${metric.value * 100} 100`}
                                strokeLinecap="round" />
                            </svg>
                            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-sas-text">
                              {(metric.value * 100).toFixed(0)}%
                            </span>
                          </div>
                          <p className="text-xs text-sas-text-secondary">{metric.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Feature Importance */}
                {latestResult.feature_importance && Object.keys(latestResult.feature_importance).length > 0 && (() => {
                  const fi = latestResult.feature_importance as Record<string, number>;
                  const sorted = Object.entries(fi).sort((a, b) => b[1] - a[1]).slice(0, 8);
                  const max = sorted[0]?.[1] || 1;
                  return (
                    <div className="glass-card p-6">
                      <h3 className="text-lg font-heading font-semibold text-sas-text mb-1">What drives these predictions?</h3>
                      <p className="text-sm text-sas-text-secondary mb-4">The higher the bar, the more influence that data point has on the result.</p>
                      <div className="space-y-3">
                        {sorted.map(([feat, score], i) => (
                          <div key={feat}>
                            <div className="flex justify-between mb-1">
                              <span className="text-sm font-medium text-sas-text capitalize">{feat.replace(/_/g, ' ')}</span>
                              <span className="text-sm text-sas-text-secondary">{(score * 100).toFixed(1)}%</span>
                            </div>
                            <div className="h-2.5 rounded-full bg-sas-navy overflow-hidden">
                              <div className="h-full rounded-full transition-all duration-500"
                                style={{ width: `${(score / max) * 100}%`, background: `hsl(${240 - i * 22}, 70%, 62%)` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* Prediction Distribution */}
                <div className="glass-card p-6">
                  <h3 className="text-lg font-heading font-semibold text-sas-text mb-4">Prediction Breakdown</h3>
                  <div className="flex flex-wrap gap-3 mb-4">
                    {Object.entries(classCounts).sort((a, b) => b[1] - a[1]).map(([cls, count], i) => (
                      <div key={cls} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/5 min-w-[150px]">
                        <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: classColors[i % classColors.length] }} />
                        <div>
                          <p className="text-sm font-semibold text-sas-text">{cls}</p>
                          <p className="text-xs text-sas-text-secondary">{count} records · {((count / total) * 100).toFixed(1)}%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* Stacked bar */}
                  <div className="h-3 rounded-full overflow-hidden flex">
                    {Object.entries(classCounts).sort((a, b) => b[1] - a[1]).map(([cls, count], i) => (
                      <div key={cls}
                        style={{ width: `${(count / total) * 100}%`, backgroundColor: classColors[i % classColors.length] }}
                        className="h-full" title={`${cls}: ${count}`} />
                    ))}
                  </div>
                </div>

                {/* Confusion Matrix */}
                {latestResult.confusion_matrix?.length > 0 && latestResult.classes && (() => {
                  const matrix = latestResult.confusion_matrix as number[][];
                  const classes = latestResult.classes as string[];
                  const maxCell = Math.max(...matrix.flat());
                  return (
                    <div className="glass-card p-6">
                      <h3 className="text-lg font-heading font-semibold text-sas-text mb-1">Confusion Matrix</h3>
                      <p className="text-sm text-sas-text-secondary mb-4">
                        Diagonal (purple) = correctly predicted. Red cells = mistakes.
                      </p>
                      <div className="overflow-x-auto">
                        <table className="text-sm">
                          <thead>
                            <tr>
                              <th className="pr-3 pb-2 text-xs text-sas-text-secondary text-right">Actual ↓ / Predicted →</th>
                              {classes.map(cls => <th key={cls} className="px-2 pb-2 text-center text-xs font-semibold text-sas-lavender">{cls}</th>)}
                            </tr>
                          </thead>
                          <tbody>
                            {matrix.map((row, i) => (
                              <tr key={i}>
                                <td className="pr-3 py-1 text-right text-xs font-semibold text-sas-lavender">{classes[i]}</td>
                                {row.map((cell, j) => {
                                  const isCorrect = i === j;
                                  const intensity = maxCell > 0 ? cell / maxCell : 0;
                                  return (
                                    <td key={j} className="px-1 py-1">
                                      <div className="w-12 h-12 rounded-lg flex items-center justify-center text-sm font-bold"
                                        style={{
                                          backgroundColor: isCorrect
                                            ? `rgba(99,102,241,${0.2 + intensity * 0.7})`
                                            : `rgba(239,68,68,${intensity * 0.4})`,
                                          color: isCorrect ? '#6366F1' : intensity > 0.3 ? '#ef4444' : 'var(--sas-text-secondary)',
                                        }}>
                                        {cell}
                                      </div>
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })()}

                {/* Results Table */}
                <div className="glass-card overflow-hidden">
                  <div className="p-4 border-b border-sas-lavender/10 flex justify-between items-center">
                    <h3 className="text-lg font-heading font-semibold text-sas-text">Row-by-Row Predictions</h3>
                    <span className="text-sm text-sas-text-secondary">
                      Showing {Math.min(results.length, 100)} of {latestResult.samples_processed || results.length}
                    </span>
                  </div>
                  <div className="overflow-x-auto max-h-[480px]">
                    <table className="w-full">
                      <thead className="bg-sas-navy/50 sticky top-0">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-sas-text uppercase tracking-wider">Record</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-sas-text uppercase tracking-wider">Predicted Result</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-sas-text uppercase tracking-wider">Confidence</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-sas-text uppercase tracking-wider">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-sas-lavender/10">
                        {results.map((r: any, idx: number) => {
                          const conf = r.confidence || 0;
                          const isHigh = conf > 0.8;
                          const isMed  = conf > 0.5;
                          return (
                            <tr key={idx} className="hover:bg-sas-navy/30 transition-colors">
                              <td className="px-6 py-4 text-sm text-sas-text-secondary font-mono">#{r.record_id}</td>
                              <td className="px-6 py-4">
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-sas-lavender/15 text-sas-lavender">
                                  {r.predicted_class}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-28 h-2.5 bg-sas-navy rounded-full overflow-hidden">
                                    <div className={`h-full rounded-full ${isHigh ? 'bg-teal-400' : isMed ? 'bg-yellow-400' : 'bg-red-400'}`}
                                      style={{ width: `${conf * 100}%` }} />
                                  </div>
                                  <span className="text-sm font-semibold text-sas-text w-12 text-right">{(conf * 100).toFixed(1)}%</span>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                                  isHigh ? 'text-teal-400 bg-teal-500/10' :
                                  isMed  ? 'text-yellow-400 bg-yellow-500/10' :
                                           'text-red-400 bg-red-500/10'
                                }`}>
                                  {isHigh ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                                  {isHigh ? 'High' : isMed ? 'Medium' : 'Low'}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* ════════════════════ SEGMENTS TAB ════════════════════ */}
      {activeTab === 'segments' && (
        <div className="space-y-6">
          <div className="glass-card p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-heading font-semibold text-sas-text">Customer Group Analyzer</h3>
                <p className="text-sm text-sas-text-secondary mt-1">
                  Automatically groups customers into 4 segments — High Value, Regular, Occasional, and At-Risk — based on purchase amount and quantity.
                </p>
              </div>
              <button
                onClick={handleRunSegments}
                disabled={isSegmenting || !selectedDatasetId}
                className="btn-primary flex items-center gap-2 shrink-0"
              >
                {isSegmenting ? <><Loader2 className="w-4 h-4 animate-spin" />Running…</> : <><Users className="w-4 h-4" />Run Segmentation</>}
              </button>
            </div>

            {segments.length === 0 ? (
              <div className="text-center py-10 text-sas-text-secondary">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium">No segments yet.</p>
                <p className="text-sm mt-1">Click <strong>Run Segmentation</strong> to group your customers.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                {segments.map((seg: any, i: number) => {
                  const colors = ['#6366F1', '#14b8a6', '#f59e0b', '#ef4444'];
                  return (
                    <div key={seg.id || i} className="p-4 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors[i % colors.length] }} />
                        <span className="text-sm font-semibold text-sas-text">{seg.name}</span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-sas-text-secondary">Customers</span>
                          <span className="text-sas-text font-medium">{seg.customer_count?.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-sas-text-secondary">Avg Order</span>
                          <span className="text-sas-text font-medium">${Number(seg.avg_order_value).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-sas-text-secondary">Total Revenue</span>
                          <span className="text-sas-lavender font-semibold">${Number(seg.total_revenue).toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ════════════════════ ANOMALIES TAB ════════════════════ */}
      {activeTab === 'anomalies' && (
        <div className="space-y-6">
          <div className="glass-card p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-heading font-semibold text-sas-text">Anomaly Detection</h3>
                <p className="text-sm text-sas-text-secondary mt-1">
                  Scans your revenue data for unusual spikes or drops using IQR statistical analysis. Useful for spotting pricing errors, refund spikes, or data entry mistakes.
                </p>
              </div>
              <button
                onClick={handleDetectAnomalies}
                disabled={isDetecting || !selectedDatasetId}
                className="btn-primary flex items-center gap-2 shrink-0"
              >
                {isDetecting ? <><Loader2 className="w-4 h-4 animate-spin" />Scanning…</> : <><ShieldAlert className="w-4 h-4" />Detect Anomalies</>}
              </button>
            </div>

            {anomalies.length === 0 ? (
              <div className="text-center py-10 text-sas-text-secondary">
                <ShieldAlert className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium">No anomalies found yet.</p>
                <p className="text-sm mt-1">Click <strong>Detect Anomalies</strong> to scan your dataset.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="glass-card p-4">
                    <p className="text-xs text-sas-text-secondary">Total Found</p>
                    <p className="text-2xl font-bold text-red-400">{anomalies.length}</p>
                  </div>
                  <div className="glass-card p-4">
                    <p className="text-xs text-sas-text-secondary">High Severity</p>
                    <p className="text-2xl font-bold text-red-400">{anomalies.filter((a:any) => a.severity === 'high').length}</p>
                  </div>
                  <div className="glass-card p-4">
                    <p className="text-xs text-sas-text-secondary">Medium Severity</p>
                    <p className="text-2xl font-bold text-yellow-400">{anomalies.filter((a:any) => a.severity === 'medium').length}</p>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-sas-navy/50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-sas-text">Type</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-sas-text">Severity</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-sas-text">Detected Value</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-sas-text">Expected Value</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-sas-text">Deviation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sas-lavender/10">
                      {anomalies.map((a: any, i: number) => (
                        <tr key={a.id || i} className="hover:bg-sas-navy/30 transition-colors">
                          <td className="px-4 py-3 text-sas-text">{a.anomaly_type}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              a.severity === 'high' ? 'bg-red-500/15 text-red-400' : 'bg-yellow-500/15 text-yellow-400'
                            }`}>{a.severity}</span>
                          </td>
                          <td className="px-4 py-3 text-right text-sas-text font-mono">${Number(a.detected_value).toFixed(2)}</td>
                          <td className="px-4 py-3 text-right text-sas-text-secondary font-mono">${Number(a.expected_value).toFixed(2)}</td>
                          <td className={`px-4 py-3 text-right font-semibold ${Number(a.deviation_percentage) > 0 ? 'text-red-400' : 'text-teal-400'}`}>
                            {Number(a.deviation_percentage) > 0 ? '+' : ''}{Number(a.deviation_percentage).toFixed(1)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ════════════════════ CREATE MODEL MODAL ════════════════════ */}
      {showNewModelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setShowNewModelModal(false)} />
          <div className="relative glass-card w-full max-w-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">

            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-heading font-bold text-sas-text">Create a New AI Model</h2>
                <p className="text-sm text-sas-text-secondary mt-0.5">Choose what you want to predict — we handle the rest.</p>
              </div>
              <button onClick={() => setShowNewModelModal(false)} className="p-2 rounded-xl hover:bg-sas-navy text-sas-text-secondary">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Step 1 — What to predict */}
            <div>
              <p className="text-sm font-semibold text-sas-text mb-3">Step 1 — What do you want to predict?</p>
              <div className="space-y-2">
                {USE_CASE_OPTIONS.map((uc, i) => {
                  const Icon = uc.icon;
                  const isSelected = selectedUseCase === i;
                  return (
                    <button
                      key={i}
                      onClick={() => setSelectedUseCase(i)}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-all ${
                        isSelected
                          ? 'border-sas-lavender bg-sas-lavender/10'
                          : 'border-sas-lavender/10 bg-sas-navy/30 hover:border-sas-lavender/30'
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${isSelected ? 'bg-sas-lavender/20' : 'bg-sas-navy'}`}>
                        <Icon className={`w-4 h-4 ${isSelected ? 'text-sas-lavender' : 'text-sas-text-secondary'}`} />
                      </div>
                      <div>
                        <p className={`text-sm font-semibold ${isSelected ? 'text-sas-lavender' : 'text-sas-text'}`}>{uc.label}</p>
                        <p className="text-xs text-sas-text-secondary">{uc.sublabel}</p>
                      </div>
                      {isSelected && <CheckCircle className="w-4 h-4 text-sas-lavender ml-auto shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2 — Name it */}
            <div>
              <p className="text-sm font-semibold text-sas-text mb-2">Step 2 — Give it a name</p>
              <input
                className="w-full px-4 py-2.5 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text placeholder-sas-text-secondary/50 focus:outline-none focus:border-sas-lavender/30"
                placeholder={`e.g. Q2 ${USE_CASE_OPTIONS[selectedUseCase].label.split(' ').slice(0, 3).join(' ')}`}
                value={newModel.name}
                onChange={e => setNewModel({ ...newModel, name: e.target.value })}
              />
            </div>

            {/* Algorithm badge (info only) */}
            <div className="flex items-center gap-2 text-xs text-sas-text-secondary bg-sas-navy/50 px-3 py-2 rounded-lg">
              <Brain className="w-3.5 h-3.5 text-sas-lavender" />
              Algorithm selected automatically: <span className="font-semibold text-sas-lavender capitalize">{USE_CASE_OPTIONS[selectedUseCase].algorithm.replace('_', ' ')}</span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setShowNewModelModal(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleCreateModel} className="btn-primary">Create Model</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
