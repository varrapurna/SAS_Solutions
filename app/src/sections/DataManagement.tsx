import { useState } from 'react';
import { 
  Upload, 
  FileText, 
  Trash2, 
  Download, 
  Eye, 
  CheckCircle, 
  AlertCircle,
  Clock,
  Search,
  Database,
  Plus,
  X,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { fetchApi } from '@/lib/api';
import { useEffect } from 'react';

interface Dataset {
  id: string;
  filename: string;
  uploadDate: string;
  uploadedBy: string;
  rowCount: number;
  columnCount: number;
  status: 'ready' | 'processing' | 'error';
  size: string;
}

export function DataManagement() {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [_isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [previewDataset, setPreviewDataset] = useState<Dataset | null>(null);
  const [previewData, setPreviewData] = useState<{ columns: string[]; rows: any[][] } | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);


  const fetchDatasets = async () => {
    try {
        const res = await fetchApi('/datasets/');
        if (res.ok) {
            const data = await res.json();
            
            // Handle pagination (data.results) or direct array (data)
            const results = Array.isArray(data) ? data : (data.results || []);
            
            // Map backend response to frontend model
            setDatasets(results.map((d: any) => ({
                id: d.id,
                filename: d.filename,
                uploadDate: new Date(d.created_at).toISOString().split('T')[0],
                uploadedBy: 'You', // Backend might not send this yet, or use d.uploaded_by
                rowCount: d.row_count || 0,
                columnCount: d.column_count || 0,
                status: (d.status as 'ready' | 'processing' | 'error') || (d.is_active ? 'ready' : 'processing'),
                size: d.file_size ? `${(d.file_size / 1024 / 1024).toFixed(2)} MB` : '0 MB'
            })));
        }
    } catch (error) {
        toast.error("Failed to load datasets");
    } finally {
        setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDatasets();
  }, []);


  const filteredDatasets = datasets.filter(dataset => 
    dataset.filename.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleUpload(e.target.files[0]);
    }
  };

  const handleUpload = async (file: File) => {
    setIsUploading(true);
    toast.info(`Uploading ${file.name}...`);

    const formData = new FormData();
    formData.append('file', file);

    try {
        const res = await fetchApi('/datasets/', {
            method: 'POST',
            body: formData,
        });

        if (res.ok) {
            toast.success(`${file.name} uploaded successfully!`);
            setShowUploadModal(false);
            fetchDatasets(); // Refresh list
        } else {
            const err = await res.json();
            toast.error(err.error || "Upload failed");
        }
    } catch (error) {
        toast.error("Upload failed");
    } finally {
        setIsUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
        const res = await fetchApi(`/datasets/${id}/`, {
            method: 'DELETE',
        });
        if (res.ok) {
            setDatasets(datasets.filter(d => d.id !== id));
            toast.success('Dataset deleted');
        } else {
            toast.error("Failed to delete dataset");
        }
    } catch (error) {
        toast.error("Error deleting dataset");
    }
  };

  const handlePreview = async (dataset: Dataset) => {
    setPreviewDataset(dataset);
    setPreviewData(null);
    setIsLoadingPreview(true);
    try {
      const res = await fetchApi(`/datasets/${dataset.id}/preview/`);
      if (res.ok) {
        const data = await res.json();
        // API returns { columns: string[], rows: object[] } — convert rows to arrays
        if (data.columns && Array.isArray(data.rows)) {
          const rows = data.rows.map((rowObj: Record<string, any>) =>
            data.columns.map((col: string) => rowObj[col])
          );
          setPreviewData({ columns: data.columns, rows });
        } else if (Array.isArray(data) && data.length > 0) {
          const columns = Object.keys(data[0]);
          const rows = data.map((row: any) => columns.map((col) => row[col]));
          setPreviewData({ columns, rows });
        }
      } else {
        toast.error('Failed to load preview');
      }
    } catch {
      toast.error('Failed to load preview');
    } finally {
      setIsLoadingPreview(false);
    }
  };

  const handleDownload = async (dataset: Dataset) => {
    try {
      const res = await fetchApi(`/datasets/${dataset.id}/download/`);
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = dataset.filename;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        // Fallback: notify user
        toast.info(`Download unavailable for ${dataset.filename}`);
      }
    } catch {
      toast.error('Download failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-sas-text">Data Management</h1>
          <p className="text-sas-text-secondary">Upload, manage, and organize your datasets.</p>
        </div>
        
        <button 
          onClick={() => setShowUploadModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Upload className="w-4 h-4" />
          Upload Dataset
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Datasets', value: datasets.length.toString(), icon: Database },
          { label: 'Total Rows', value: datasets.reduce((acc, d) => acc + d.rowCount, 0).toLocaleString(), icon: FileText },
          { label: 'Processing', value: datasets.filter(d => d.status === 'processing').length.toString(), icon: Clock },
          { label: 'Storage Used', value: '45.2 MB', icon: Database },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-sas-lavender/20 flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-sas-lavender" />
              </div>
              <p className="text-sm text-sas-text-secondary">{stat.label}</p>
            </div>
            <p className="text-2xl font-heading font-bold text-sas-text">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-sas-text-secondary" />
          <input
            type="text"
            placeholder="Search datasets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text placeholder:text-sas-text-secondary/50 focus:outline-none focus:border-sas-lavender/30"
          />
        </div>
        
        <select className="px-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sm text-sas-text focus:outline-none">
          <option>All Status</option>
          <option>Ready</option>
          <option>Processing</option>
          <option>Error</option>
        </select>
      </div>

      {/* Datasets List */}
      <div className="glass-card overflow-hidden">
        <table className="w-full">
          <thead className="bg-sas-navy/50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-sas-text">Dataset</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-sas-text">Status</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-sas-text">Rows</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-sas-text">Columns</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-sas-text">Size</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-sas-text">Uploaded</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-sas-text">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sas-lavender/10">
            {filteredDatasets.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <Database className="w-10 h-10 text-sas-lavender/40" />
                    <p className="text-sas-text-secondary">
                      {searchQuery ? 'No datasets match your search.' : 'No datasets yet. Click "Upload Dataset" to get started.'}
                    </p>
                  </div>
                </td>
              </tr>
            )}
            {filteredDatasets.map((dataset) => (
              <tr key={dataset.id} className="hover:bg-sas-navy/30 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-sas-lavender/20 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-sas-lavender" />
                    </div>
                    <div>
                      <p className="text-sas-text font-medium">{dataset.filename}</p>
                      <p className="text-sm text-sas-text-secondary">by {dataset.uploadedBy}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm ${
                    dataset.status === 'ready' ? 'bg-sas-teal/20 text-sas-teal' :
                    dataset.status === 'processing' ? 'bg-yellow-500/20 text-yellow-500' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {dataset.status === 'ready' && <CheckCircle className="w-3.5 h-3.5" />}
                    {dataset.status === 'processing' && <Clock className="w-3.5 h-3.5" />}
                    {dataset.status === 'error' && <AlertCircle className="w-3.5 h-3.5" />}
                    {dataset.status.charAt(0).toUpperCase() + dataset.status.slice(1)}
                  </span>
                </td>
                <td className="px-6 py-4 text-sas-text">{dataset.rowCount.toLocaleString()}</td>
                <td className="px-6 py-4 text-sas-text">{dataset.columnCount}</td>
                <td className="px-6 py-4 text-sas-text-secondary">{dataset.size}</td>
                <td className="px-6 py-4 text-sas-text-secondary">{dataset.uploadDate}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => handlePreview(dataset)}
                      className="p-2 rounded-lg text-sas-text-secondary hover:bg-sas-navy hover:text-sas-text transition-colors"
                      title="Preview"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDownload(dataset)}
                      className="p-2 rounded-lg text-sas-text-secondary hover:bg-sas-navy hover:text-sas-text transition-colors"
                      title="Download"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(dataset.id)}
                      className="p-2 rounded-lg text-sas-text-secondary hover:bg-red-500/20 hover:text-red-400 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Preview Modal */}
      {previewDataset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setPreviewDataset(null)} />
          <div className="relative glass-card w-full max-w-5xl max-h-[80vh] flex flex-col">
            <div className="p-5 border-b border-sas-lavender/10 flex items-center justify-between flex-shrink-0">
              <div>
                <h2 className="text-lg font-heading font-semibold text-sas-text">{previewDataset.filename}</h2>
                <p className="text-sm text-sas-text-secondary">
                  {previewDataset.rowCount.toLocaleString()} rows · {previewDataset.columnCount} columns
                </p>
              </div>
              <button onClick={() => setPreviewDataset(null)} className="p-2 rounded-lg text-sas-text-secondary hover:bg-sas-navy transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-auto flex-1">
              {isLoadingPreview ? (
                <div className="flex items-center justify-center h-40">
                  <Loader2 className="w-8 h-8 text-sas-lavender animate-spin" />
                </div>
              ) : previewData ? (
                <table className="w-full text-sm">
                  <thead className="bg-sas-navy/70 sticky top-0">
                    <tr>
                      {previewData.columns.map((col) => (
                        <th key={col} className="px-4 py-3 text-left text-xs font-semibold text-sas-lavender whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sas-lavender/5">
                    {previewData.rows.slice(0, 50).map((row, i) => (
                      <tr key={i} className="hover:bg-sas-navy/30 transition-colors">
                        {row.map((cell, j) => (
                          <td key={j} className="px-4 py-2.5 text-sas-text-secondary whitespace-nowrap max-w-[200px] truncate">
                            {cell != null ? String(cell) : '—'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="flex items-center justify-center h-40 text-sas-text-secondary">
                  No preview data available
                </div>
              )}
            </div>
            {previewData && (
              <div className="p-3 border-t border-sas-lavender/10 flex-shrink-0">
                <p className="text-xs text-sas-text-secondary text-center">
                  Showing first {Math.min(50, previewData.rows.length)} of {previewData.rows.length} rows
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/50"
            onClick={() => setShowUploadModal(false)}
          />
          <div className="relative glass-card w-full max-w-lg">
            <div className="p-6 border-b border-sas-lavender/10 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-heading font-semibold text-sas-text">Upload Dataset</h2>
                <p className="text-sas-text-secondary">Drag and drop or browse files</p>
              </div>
              <button 
                onClick={() => setShowUploadModal(false)}
                className="p-2 rounded-lg text-sas-text-secondary hover:bg-sas-navy transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6">
              <div 
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
                  dragActive 
                    ? 'border-sas-lavender bg-sas-lavender/10' 
                    : 'border-sas-lavender/30 hover:border-sas-lavender/50'
                }`}
              >
                <div className="w-16 h-16 rounded-full bg-sas-lavender/20 flex items-center justify-center mx-auto mb-4">
                  {isUploading ? (
                    <Loader2 className="w-8 h-8 text-sas-lavender animate-spin" />
                  ) : (
                    <Upload className="w-8 h-8 text-sas-lavender" />
                  )}
                </div>
                <p className="text-sas-text font-medium mb-2">
                  {isUploading ? 'Uploading...' : 'Drop files here or click to browse'}
                </p>
                <p className="text-sm text-sas-text-secondary mb-4">
                  Supports CSV, Excel (.xlsx), and JSON files up to 100MB
                </p>
                <input
                  type="file"
                  accept=".csv,.xlsx,.json"
                  onChange={handleFileSelect}
                  disabled={isUploading}
                  className="hidden"
                  id="file-upload"
                />
                <label 
                  htmlFor="file-upload"
                  className={`btn-secondary inline-flex items-center gap-2 cursor-pointer ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
                >
                  <Plus className="w-4 h-4" />
                  Browse Files
                </label>
              </div>

              <div className="mt-6">
                <p className="text-sm text-sas-text-secondary mb-2">Expected columns:</p>
                <div className="flex flex-wrap gap-2">
                  {['order_id', 'date', 'product', 'category', 'price', 'quantity', 'region'].map((col) => (
                    <span key={col} className="px-2 py-1 rounded-lg bg-sas-navy/50 text-xs text-sas-text-secondary">
                      {col}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
