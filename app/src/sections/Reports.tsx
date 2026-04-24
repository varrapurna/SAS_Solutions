import { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  Plus, 
  Search,
  CheckCircle,
  Clock,
  AlertCircle,
  Trash2,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { fetchApi } from '@/lib/api';

interface Report {
  id: string;
  name: string;
  type: string;
  status: 'ready' | 'generating' | 'error';
  created_at: string;
  size?: string;
  created_by?: any; // User object or ID
}

export function Reports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewReportModal, setShowNewReportModal] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  
  // Data for modal
  const [datasets, setDatasets] = useState<any[]>([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>('');
  const [templates, setTemplates] = useState<any[]>([]);

  const fetchReports = async () => {
    try {
        const res = await fetchApi('/reports/');
        if (res.ok) {
            const data = await res.json();
            setReports(Array.isArray(data) ? data : (data.results || []));
        }
    } catch (error) {
        toast.error("Failed to load reports");
    } finally {
        setIsLoading(false);
    }
  };

  const fetchTemplates = async () => {
      try {
          const res = await fetchApi('/reports/templates/');
          if (res.ok) {
              const data = await res.json();
              setTemplates(Array.isArray(data) ? data : (data.results || []));
          }
      } catch (e) { console.error(e); }
  };

  const fetchDatasets = async () => {
      try {
          const res = await fetchApi('/datasets/');
          if (res.ok) {
              const data = await res.json();
              const ds = Array.isArray(data) ? data : (data.results || []);
              setDatasets(ds);
              if (ds.length > 0) setSelectedDatasetId(ds[0].id);
          }
      } catch (e) { console.error(e); }
  };

  useEffect(() => {
    fetchReports();
    fetchTemplates();
    fetchDatasets();
  }, []);

  const filteredReports = reports.filter(report => 
    report.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    report.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleGenerateReport = async () => {
    if (!selectedTemplate || !selectedDatasetId) {
      toast.error('Please select a template and a dataset');
      return;
    }

    const template = templates.find(t => t.id === selectedTemplate);
    if (!template) { toast.error('Template not found'); return; }

    setGeneratingReport(true);
    toast.info('Generating report — this may take a few seconds…');

    try {
        const res = await fetchApi(`/reports/generate/${selectedDatasetId}/`, {
            method: 'POST',
            body: JSON.stringify({
                report_type: template.report_type,
                name: template.name + ' — ' + new Date().toLocaleDateString(),
            })
        });

        if (res.ok) {
            toast.success('Report ready!');
            setShowNewReportModal(false);
            setSelectedTemplate(null);
            fetchReports();
        } else {
            const err = await res.json().catch(() => ({}));
            toast.error(err.error || 'Failed to generate report');
        }
    } catch (error) {
        toast.error("Error generating report");
    } finally {
        setGeneratingReport(false);
    }
  };

  const handleDeleteReport = async (id: string) => {
    if(!confirm("Delete this report?")) return;
    try {
        const res = await fetchApi(`/reports/${id}/`, { method: 'DELETE' });
        if (res.ok) {
            setReports(reports.filter(r => r.id !== id));
            toast.success('Report deleted');
        }
    } catch (error) {
        toast.error("Error deleting report");
    }
  };

  const handleDownload = async (id: string, name: string) => {
    try {
        const res = await fetchApi(`/reports/${id}/download/`);
        if (res.ok) {
            // Initiate download (blob)
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = name; // You might want to get filename from headers
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            toast.success("Download started");
        } else {
            toast.error("Download failed");
        }
    } catch (e) {
        toast.error("Error downloading file");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-sas-text">Reports</h1>
          <p className="text-sas-text-secondary">Generate, view, and download analytics reports.</p>
        </div>
        
        <button 
          onClick={() => setShowNewReportModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Report
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-sas-text-secondary" />
          <input
            type="text"
            placeholder="Search reports..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text placeholder:text-sas-text-secondary/50 focus:outline-none focus:border-sas-lavender/30"
          />
        </div>
        {/* Helper filters omitted for brevity */}
      </div>

      {/* Reports List */}
      <div className="glass-card overflow-hidden">
        <table className="w-full">
          <thead className="bg-sas-navy/50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-sas-text">Report Name</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-sas-text">Type</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-sas-text">Status</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-sas-text">Created</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-sas-text">Size</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-sas-text">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sas-lavender/10">
            {isLoading ? (
                 <tr>
                    <td colSpan={6} className="text-center py-8 text-sas-text-secondary">Loading reports...</td>
                </tr>
            ) : filteredReports.length === 0 ? (
                 <tr>
                    <td colSpan={6} className="text-center py-8 text-sas-text-secondary">No reports found.</td>
                </tr>
            ) : filteredReports.map((report) => (
              <tr key={report.id} className="hover:bg-sas-navy/30 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-sas-lavender/20 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-sas-lavender" />
                    </div>
                    <div>
                      <p className="text-sas-text font-medium">{report.name}</p>
                      <p className="text-sm text-sas-text-secondary">by {report.created_by?.username || 'System'}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 rounded-full bg-sas-navy text-sas-text-secondary text-sm">
                    {report.type}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm ${
                    report.status === 'ready' ? 'bg-sas-teal/20 text-sas-teal' :
                    report.status === 'generating' ? 'bg-yellow-500/20 text-yellow-500' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {report.status === 'ready' && <CheckCircle className="w-3.5 h-3.5" />}
                    {report.status === 'generating' && <Clock className="w-3.5 h-3.5" />}
                    {report.status === 'error' && <AlertCircle className="w-3.5 h-3.5" />}
                    {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                  </span>
                </td>
                <td className="px-6 py-4 text-sas-text-secondary">{new Date(report.created_at).toLocaleDateString()}</td>
                <td className="px-6 py-4 text-sas-text-secondary">{report.size || '-'}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    {report.status === 'ready' && (
                      <button 
                        onClick={() => handleDownload(report.id, report.name)}
                        className="p-2 rounded-lg text-sas-text-secondary hover:bg-sas-navy hover:text-sas-text transition-colors"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    )}
                    <button 
                      onClick={() => handleDeleteReport(report.id)}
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

      {/* New Report Modal */}
      {showNewReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/50"
            onClick={() => setShowNewReportModal(false)}
          />
          <div className="relative glass-card w-full max-w-2xl max-h-[90vh] overflow-auto">
            <div className="p-6 border-b border-sas-lavender/10">
              <h2 className="text-xl font-heading font-semibold text-sas-text">Generate New Report</h2>
              <p className="text-sas-text-secondary">Select a template and dataset to get started</p>
            </div>
            
            <div className="p-6 space-y-6">
              
              {/* Dataset Selection */}
              <div>
                  <label className="block text-sm font-medium text-sas-text mb-2">Select Dataset</label>
                  <select 
                    value={selectedDatasetId}
                    onChange={(e) => setSelectedDatasetId(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text focus:outline-none focus:border-sas-lavender/30"
                >
                    {datasets.map(d => (
                        <option key={d.id} value={d.id}>{d.filename}</option>
                    ))}
                </select>
              </div>

              {/* Templates */}
              <div>
                <label className="block text-sm font-medium text-sas-text mb-2">Select Template</label>
                <div className="grid sm:grid-cols-2 gap-4">
                    {templates.length > 0 ? templates.map((template) => (
                    <button
                        key={template.id}
                        onClick={() => setSelectedTemplate(template.id)}
                        className={`p-4 rounded-xl border text-left transition-all ${
                        selectedTemplate === template.id
                            ? 'border-sas-lavender bg-sas-lavender/10'
                            : 'border-sas-lavender/10 bg-sas-navy/50 hover:border-sas-lavender/30'
                        }`}
                    >
                        <div className="flex items-start justify-between mb-2">
                            <FileText className={`w-5 h-5 ${selectedTemplate === template.id ? 'text-sas-lavender' : 'text-sas-text-secondary'}`} />
                            {selectedTemplate === template.id && (
                                <CheckCircle className="w-5 h-5 text-sas-lavender" />
                            )}
                        </div>
                        <h3 className="text-sas-text font-semibold mb-1">{template.name}</h3>
                        <p className="text-sm text-sas-text-secondary">{template.description}</p>
                    </button>
                    )) : (
                        <p className="text-sas-text-secondary">No templates found. (Using fallback if implemented)</p>
                    )}
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-sas-lavender/10 flex justify-end gap-3">
              <button 
                onClick={() => setShowNewReportModal(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button 
                onClick={handleGenerateReport}
                disabled={generatingReport || !selectedTemplate || !selectedDatasetId}
                className="btn-primary flex items-center gap-2"
              >
                {generatingReport ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4" />
                    Generate Report
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
