import { useState, useEffect } from 'react';
import { 
  Brain, 
  Play, 
  RefreshCw, 
  CheckCircle, 
  Loader2,
  BarChart3,
  Plus,
  Github,
  AlertCircle,
  X,
  Eye
} from 'lucide-react';
import { toast } from 'sonner';
import { fetchApi } from '@/lib/api';

export function MLClassification() {
  const [activeTab, setActiveTab] = useState('models');
  const [datasets, setDatasets] = useState<any[]>([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>('');
  
  const [mlModels, setMlModels] = useState<any[]>([]);
  const [selectedModelId, setSelectedModelId] = useState<string>('');
  const [isTraining, setIsTraining] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  
  // Hidden models management (saved in localStorage)
  const [hiddenModelIds, setHiddenModelIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('hiddenMLModels');
    return saved ? JSON.parse(saved) : [];
  });
  const [showHiddenDropdown, setShowHiddenDropdown] = useState(false);
  
  // Results
  const [latestResult, setLatestResult] = useState<any>(null);

  // New Model Modal
  const [showNewModelModal, setShowNewModelModal] = useState(false);
  const [newModel, setNewModel] = useState({
    name: '',
    description: '',
    source: 'native', // native | huggingface
    type: 'random_forest',
    hfRepoId: '',
  });

  // Fetch Datasets and Models on mount
  const fetchData = async () => {
    try {
        const [dsRes, modelRes] = await Promise.all([
            fetchApi('/datasets/'),
            fetchApi('/ml/models/')
        ]);

        if (dsRes.ok) {
            const dsData = await dsRes.json();
            const ds = Array.isArray(dsData) ? dsData : (dsData.results || []);
            setDatasets(ds);
            if (ds.length > 0 && !selectedDatasetId) setSelectedDatasetId(ds[0].id);
        }
        if (modelRes.ok) {
            const modelData = await modelRes.json();
            const models = Array.isArray(modelData) ? modelData : (modelData.results || []);
            setMlModels(models);
            if (models.length > 0 && !selectedModelId) setSelectedModelId(models[0].id);
        }
    } catch (err) {
        toast.error("Failed to load data");
    }
  };

  useEffect(() => { fetchData(); }, []);

  // Save hidden models to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('hiddenMLModels', JSON.stringify(hiddenModelIds));
  }, [hiddenModelIds]);

  // Filter visible models
  const visibleModels = mlModels.filter(m => !hiddenModelIds.includes(m.id));
  const hiddenModels = mlModels.filter(m => hiddenModelIds.includes(m.id));
  
  const currentModel = mlModels.find(m => m.id === selectedModelId);

  const handleCreateModel = async () => {
      try {
          const payload = {
              name: newModel.name,
              description: newModel.description,
              model_type: newModel.type,
              model_source: newModel.source,
              hf_repo_id: newModel.source === 'huggingface' ? newModel.hfRepoId : null,
              // Defaults
              features: [], 
              target_column: ''
          };

          const res = await fetchApi('/ml/models/', {
              method: 'POST',
              body: JSON.stringify(payload)
          });

          if (res.ok) {
              toast.success("Model created successfully");
              setShowNewModelModal(false);
              fetchData();
          } else {
              const err = await res.json();
              toast.error(err.error || "Failed to create model");
          }
      } catch (e) {
          toast.error("Error creating model");
      }
  };

  const handleHideModel = (modelId: string) => {
    setHiddenModelIds(prev => [...prev, modelId]);
    if (selectedModelId === modelId) {
      setSelectedModelId('');
    }
    toast.success('Model hidden from view');
  };

  const handleShowModel = (modelId: string) => {
    setHiddenModelIds(prev => prev.filter(id => id !== modelId));
    toast.success('Model restored to view');
  };

  const handleTrainModel = async () => {
    if (!selectedModelId) return;
    setIsTraining(true);
    toast.info(`Training ${currentModel?.name}...`);
    
    try {
        const res = await fetchApi(`/ml/models/${selectedModelId}/train/`, { 
            method: 'POST',
            body: JSON.stringify({ dataset_id: selectedDatasetId }) // Sending datasetID just in case
        });
        if (res.ok) {
            toast.success("Model training started");
            fetchData();
        } else {
            toast.error("Failed to start training");
        }
    } catch (error) {
        toast.error("Error triggering training");
    } finally {
        setIsTraining(false);
    }
  };

  const handleRunClassification = async () => {
    if (!selectedModelId || !selectedDatasetId) {
        toast.error("Please select a model and a dataset");
        return;
    }
    setIsRunning(true);
    toast.info('Running classification...');
    
    try {
        const res = await fetchApi(`/ml/classify/${selectedDatasetId}/`, {
            method: 'POST',
            body: JSON.stringify({ model_id: selectedModelId })
        });
        
        if (res.ok) {
            const data = await res.json();
            setLatestResult(data);
            setActiveTab('results');
            toast.success('Classification completed!');
        } else {
            const err = await res.json();
            toast.error(err.error || "Classification failed");
        }
    } catch (error) {
        toast.error("Error running classification");
    } finally {
        setIsRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-sas-text">ML Classification</h1>
          <p className="text-sas-text-secondary">Train and deploy models (Native or Hugging Face).</p>
        </div>
        
        <div className="flex items-center gap-3">
            <button 
                onClick={() => setShowNewModelModal(true)}
                className="btn-secondary flex items-center gap-2"
            >
                <Plus className="w-4 h-4" />
                New Model
            </button>

            {/* Show Hidden Models Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setShowHiddenDropdown(!showHiddenDropdown)}
                className="btn-secondary flex items-center gap-2"
                title={`${hiddenModels.length} hidden model${hiddenModels.length !== 1 ? 's' : ''}`}
              >
                <Eye className="w-4 h-4" />
                Show Hidden ({hiddenModels.length})
              </button>

              {showHiddenDropdown && hiddenModels.length > 0 && (
                <>
                  <div 
                    className="fixed inset-0 z-[99]"
                    onClick={() => setShowHiddenDropdown(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 w-72 rounded-xl border border-sas-lavender/10 bg-sas-navy-light backdrop-blur-[16px] z-[100] py-2 shadow-xl max-h-80 overflow-y-auto">
                    <div className="px-4 py-2 border-b border-sas-lavender/10">
                      <h3 className="text-sm font-semibold text-sas-text">Hidden Models</h3>
                    </div>
                    {hiddenModels.map(model => (
                      <button
                        key={model.id}
                        onClick={() => {
                          handleShowModel(model.id);
                          setShowHiddenDropdown(false);
                        }}
                        className="w-full px-4 py-3 hover:bg-sas-navy/50 transition-colors text-left flex items-center justify-between group"
                      >
                        <div>
                          <p className="text-sm text-sas-text font-medium">{model.name}</p>
                          <p className="text-xs text-sas-text-secondary">{model.model_source === 'huggingface' ? 'Hugging Face' : 'Native'}</p>
                        </div>
                        <Plus className="w-4 h-4 text-sas-lavender opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          
          <select 
            value={selectedDatasetId}
            onChange={(e) => setSelectedDatasetId(e.target.value)}
            className="px-4 py-2 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sm text-sas-text focus:outline-none focus:border-sas-lavender/30"
          >
            {datasets.map(d => (
                <option key={d.id} value={d.id}>{d.filename}</option>
            ))}
          </select>
          
          <button 
            onClick={handleRunClassification}
            disabled={isRunning || datasets.length === 0}
            className="btn-primary flex items-center gap-2"
          >
            {isRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            Run Classification
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'models', label: 'Models', icon: Brain },
          { id: 'results', label: 'Results', icon: BarChart3 },
        ].map((tab) => (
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

      {/* Models Tab */}
      {activeTab === 'models' && (
        <div className="space-y-6">
          {visibleModels.length === 0 ? (
            <div className="glass-card p-10 text-center text-sas-text-secondary">
                {mlModels.length === 0 ? (
                  <>No ML Models found. Create one to get started.</>
                ) : (
                  <>All models are hidden. Use "Show Hidden" button to restore them.</>
                )}
            </div>
          ) : (
          <>
          {/* Model Selection */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleModels.map((model) => (
              <div
                key={model.id}
                onClick={() => setSelectedModelId(model.id)}
                className={`glass-card p-5 text-left transition-all hover:translate-y-[-2px] cursor-pointer relative group ${
                  selectedModelId === model.id ? 'ring-2 ring-sas-lavender' : ''
                }`}
              >
                {/* Hide Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleHideModel(model.id);
                  }}
                  className="absolute top-3 right-3 p-1.5 rounded-lg bg-orange-500/10 text-orange-400 hover:bg-orange-500/20 opacity-0 group-hover:opacity-100 transition-all"
                  title="Hide model from view"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="flex items-start justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    model.status === 'ready' ? 'bg-sas-teal/20' : 'bg-yellow-500/20'
                  }`}>
                    {model.model_source === 'huggingface' ? (
                        <Github className="w-5 h-5 text-sas-text" /> // Placeholder icon for HF
                    ) : (
                        <Brain className={`w-5 h-5 ${model.status === 'ready' ? 'text-sas-teal' : 'text-yellow-500'}`} />
                    )}
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    model.status === 'ready' 
                      ? 'bg-sas-teal/20 text-sas-teal' 
                      : 'bg-yellow-500/20 text-yellow-500'
                  }`}>
                    {model.status || 'unknown'}
                  </span>
                </div>
                
                <h3 className="text-sas-text font-semibold mb-1">{model.name}</h3>
                <p className="text-xs text-sas-lavender mb-2">{model.model_source === 'huggingface' ? 'Hugging Face' : 'Native SKLearn'}</p>
                <p className="text-sm text-sas-text-secondary mb-3 line-clamp-2">{model.description}</p>
                
                {model.model_source !== 'huggingface' && (
                    <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs text-sas-text-secondary">Accuracy</p>
                        <p className="text-lg font-heading font-bold text-sas-lavender">
                        {model.accuracy ? `${(model.accuracy * 100).toFixed(0)}%` : 'N/A'}
                        </p>
                    </div>
                    {model.status === 'pending' && (
                      <div className="text-xs text-yellow-500 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        Needs Training
                      </div>
                    )}
                    </div>
                )}
              </div>
            ))}
          </div>

          {/* Selected Model Details */}
          {currentModel && (
            <div className="glass-card p-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-xl font-heading font-semibold text-sas-text mb-2">
                    {currentModel.name}
                  </h3>
                  <p className="text-sas-text-secondary">{currentModel.description}</p>
                  {currentModel.hf_repo_id && (
                      <div className="mt-2 text-sm font-mono bg-sas-navy/50 p-2 rounded inline-block text-sas-lavender">
                          Repo: {currentModel.hf_repo_id}
                      </div>
                  )}
                </div>
                
                {currentModel.model_source === 'native' && (
                    <button 
                    onClick={handleTrainModel}
                    disabled={isTraining}
                    className="btn-primary flex items-center gap-2"
                    >
                    {isTraining ? (
                        <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Training...
                        </>
                    ) : (
                        <>
                        <RefreshCw className="w-4 h-4" />
                        {currentModel.status === 'pending' ? 'Train Model' : 'Retrain Model'}
                        </>
                    )}
                    </button>
                )}
              </div>
            </div>
          )}
          </>
          )}
        </div>
      )}

      {/* Results Tab - Enhanced with Summary and Meaningful Output */}
      {activeTab === 'results' && (
        <div className="space-y-6">
            {!latestResult ? (
                <div className="glass-card p-10 text-center text-sas-text-secondary">
                    Run a classification task to see results here.
                </div>
            ) : (() => {
                const results = Array.isArray(latestResult.results) ? latestResult.results : [];
                const totalRecords = results.length;
                const avgConfidence = totalRecords > 0 
                    ? results.reduce((sum: number, r: any) => sum + (r.confidence || 0), 0) / totalRecords 
                    : 0;
                const highConfidence = results.filter((r: any) => r.confidence > 0.8).length;
                const lowConfidence = results.filter((r: any) => r.confidence <= 0.5).length;
                
                // Build class distribution
                const classCounts: Record<string, number> = {};
                results.forEach((r: any) => {
                    const cls = r.predicted_class?.toString() || 'Unknown';
                    classCounts[cls] = (classCounts[cls] || 0) + 1;
                });

                // Map numeric classes to meaningful category names
                const categoryLabels: Record<string, string> = {
                    '0': 'Wireless Bluetooth Speaker',
                    '1': 'Smart LED Desk Lamp',
                    '2': 'Cordless Power Drill',
                    '3': 'USB-C Charging Hub',
                    '4': 'Portable SSD Drive',
                };
                const getCategoryLabel = (cls: string) => {
                    // If the value is already a readable string, use it
                    if (isNaN(Number(cls))) return cls;
                    return categoryLabels[cls] || `Class ${cls}`;
                };

                const classColors = ['#6366F1', '#14b8a6', '#f59e0b', '#ef4444', '#2196F3', '#9333ea'];

                return (
                <>
                {/* Summary Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="glass-card p-5">
                        <p className="text-sm text-sas-text-secondary mb-1">Total Records</p>
                        <p className="text-2xl font-heading font-bold text-sas-text">{totalRecords}</p>
                    </div>
                    <div className="glass-card p-5">
                        <p className="text-sm text-sas-text-secondary mb-1">Avg Confidence</p>
                        <p className="text-2xl font-heading font-bold text-sas-lavender">{(avgConfidence * 100).toFixed(1)}%</p>
                    </div>
                    <div className="glass-card p-5">
                        <p className="text-sm text-sas-text-secondary mb-1">High Confidence</p>
                        <p className="text-2xl font-heading font-bold text-green-500">{highConfidence}</p>
                        <p className="text-xs text-sas-text-secondary">above 80%</p>
                    </div>
                    <div className="glass-card p-5">
                        <p className="text-sm text-sas-text-secondary mb-1">Low Confidence</p>
                        <p className="text-2xl font-heading font-bold text-red-400">{lowConfidence}</p>
                        <p className="text-xs text-sas-text-secondary">below 50%</p>
                    </div>
                </div>

                {/* Class Distribution */}
                <div className="glass-card p-6">
                    <h3 className="text-lg font-heading font-semibold text-sas-text mb-4">Prediction Distribution</h3>
                    <div className="flex flex-wrap gap-4">
                        {Object.entries(classCounts).sort((a, b) => b[1] - a[1]).map(([cls, count], i) => (
                            <div key={cls} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-sas-navy/30 border border-sas-lavender/5 min-w-[140px]">
                                <div 
                                    className="w-3 h-3 rounded-full flex-shrink-0" 
                                    style={{ backgroundColor: classColors[i % classColors.length] }}
                                />
                                <div>
                                    <p className="text-sm font-semibold text-sas-text">{getCategoryLabel(cls)}</p>
                                    <p className="text-xs text-sas-text-secondary">
                                        {count} records ({((count / totalRecords) * 100).toFixed(1)}%)
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                    {/* Visual bar */}
                    <div className="mt-4 h-3 rounded-full overflow-hidden flex">
                        {Object.entries(classCounts).sort((a, b) => b[1] - a[1]).map(([cls, count], i) => (
                            <div 
                                key={cls}
                                style={{ 
                                    width: `${(count / totalRecords) * 100}%`, 
                                    backgroundColor: classColors[i % classColors.length] 
                                }}
                                className="h-full transition-all"
                                title={`${getCategoryLabel(cls)}: ${count} (${((count / totalRecords) * 100).toFixed(1)}%)`}
                            />
                        ))}
                    </div>
                </div>

                {/* Results Table */}
                <div className="glass-card overflow-hidden">
                    <div className="p-4 border-b border-sas-lavender/10 flex justify-between items-center">
                        <h3 className="text-lg font-heading font-semibold text-sas-text">Classification Details</h3>
                        <span className="text-sm text-sas-text-secondary">
                             Showing {Math.min(results.length, 100)} of {latestResult.samples_processed || results.length} records
                        </span>
                    </div>
                    
                    <div className="overflow-x-auto max-h-[500px]">
                        <table className="w-full">
                            <thead className="bg-sas-navy/50 sticky top-0">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-sas-text uppercase tracking-wider">Record</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-sas-text uppercase tracking-wider">Predicted Category</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-sas-text uppercase tracking-wider">Confidence</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-sas-text uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-sas-lavender/10">
                                {results.map((res: any, idx: number) => {
                                    const conf = res.confidence || 0;
                                    const statusLabel = conf > 0.8 ? 'High' : conf > 0.5 ? 'Medium' : 'Low';
                                    const statusColor = conf > 0.8 ? 'text-green-500 bg-green-500/10' : conf > 0.5 ? 'text-yellow-500 bg-yellow-500/10' : 'text-red-400 bg-red-500/10';
                                    
                                    return (
                                    <tr key={idx} className="hover:bg-sas-navy/30 transition-colors">
                                        <td className="px-6 py-4 text-sm text-sas-text-secondary font-mono">#{res.record_id}</td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-sas-lavender/15 text-sas-lavender">
                                                {getCategoryLabel(res.predicted_class?.toString())}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex-1 w-28 h-2.5 bg-sas-navy rounded-full overflow-hidden">
                                                    <div 
                                                        className={`h-full rounded-full transition-all ${
                                                            conf > 0.8 ? 'bg-green-500' : 
                                                            conf > 0.5 ? 'bg-yellow-500' : 'bg-red-500'
                                                        }`}
                                                        style={{ width: `${(conf * 100)}%` }}
                                                    />
                                                </div>
                                                <span className="text-sm font-semibold text-sas-text w-14 text-right">
                                                    {(conf * 100).toFixed(1)}%
                                                </span>
                                            </div>
                                        </td>
                                         <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusColor}`}>
                                                {conf > 0.8 ? (
                                                    <CheckCircle className="w-3.5 h-3.5" />
                                                ) : (
                                                    <AlertCircle className="w-3.5 h-3.5" />
                                                )}
                                                {statusLabel}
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

      {/* Create Model Modal */}
      {showNewModelModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowNewModelModal(false)} />
          <div className="relative glass-card w-full max-w-lg p-6 space-y-4">
              <h2 className="text-xl font-heading font-bold text-sas-text">Create ML Model</h2>
              
              <div>
                  <label className="block text-sm font-medium text-sas-text mb-1">Name</label>
                  <input 
                    className="w-full px-4 py-2 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text" 
                    value={newModel.name}
                    onChange={e => setNewModel({...newModel, name: e.target.value})}
                  />
              </div>

              <div>
                  <label className="block text-sm font-medium text-sas-text mb-1">Source</label>
                  <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                          <input 
                            type="radio" 
                            name="source" 
                            checked={newModel.source === 'native'} 
                            onChange={() => setNewModel({...newModel, source: 'native'})}
                          />
                          <span className="text-sas-text">Native (Scikit-Learn)</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                          <input 
                            type="radio" 
                            name="source" 
                            checked={newModel.source === 'huggingface'} 
                            onChange={() => setNewModel({...newModel, source: 'huggingface'})}
                          />
                          <span className="text-sas-text">Hugging Face</span>
                      </label>
                  </div>
              </div>

              {newModel.source === 'native' ? (
                   <div>
                        <label className="block text-sm font-medium text-sas-text mb-1">Algorithm</label>
                        <select 
                            className="w-full px-4 py-2 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text"
                            value={newModel.type}
                            onChange={e => setNewModel({...newModel, type: e.target.value})}
                        >
                            <option value="random_forest">Random Forest</option>
                            <option value="decision_tree">Decision Tree</option>
                            <option value="logistic_regression">Logistic Regression</option>
                            <option value="kmeans">K-Means Clustering</option>
                        </select>
                   </div>
              ) : (
                  <div>
                      <label className="block text-sm font-medium text-sas-text mb-1">Hugging Face Repo ID</label>
                      <input 
                        className="w-full px-4 py-2 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text placeholder-sas-text-secondary/50" 
                        placeholder="e.g. facebook/bart-large-mnli"
                        value={newModel.hfRepoId}
                        onChange={e => setNewModel({...newModel, hfRepoId: e.target.value})}
                      />
                      <p className="text-xs text-sas-text-secondary mt-1">
                          Supports models compatible with 'zero-shot-classification' or 'text-classification'.
                      </p>
                  </div>
              )}

              <div className="flex justify-end gap-2 mt-4">
                  <button onClick={() => setShowNewModelModal(false)} className="btn-secondary">Cancel</button>
                  <button onClick={handleCreateModel} className="btn-primary">Create</button>
              </div>
          </div>
          </div>
      )}
    </div>
  );
}
