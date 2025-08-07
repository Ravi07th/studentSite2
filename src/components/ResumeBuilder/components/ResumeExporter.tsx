import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Download, 
  FileText, 
  Settings, 
  CheckCircle, 
  AlertCircle,
  Printer,
  Share2,
  Mail,
  Eye,
  Zap,
  Palette,
  Type,
  Layout
} from 'lucide-react';
import { ResumeData } from '../ResumeBuilderApp';

interface ResumeExporterProps {
  resumeData: ResumeData;
  template: string;
}

interface ExportOptions {
  format: 'pdf' | 'docx' | 'txt';
  quality: 'standard' | 'high' | 'print';
  includeMetadata: boolean;
  watermark: boolean;
  pageSize: 'a4' | 'letter' | 'legal';
  margins: 'standard' | 'narrow' | 'wide';
  fontSize: 'small' | 'medium' | 'large';
}

const ResumeExporter: React.FC<ResumeExporterProps> = ({ resumeData, template }) => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    format: 'pdf',
    quality: 'high',
    includeMetadata: true,
    watermark: false,
    pageSize: 'a4',
    margins: 'standard',
    fontSize: 'medium'
  });

  const [exportHistory, setExportHistory] = useState([
    {
      id: '1',
      name: 'Resume_John_Doe.pdf',
      date: new Date(),
      format: 'pdf',
      size: '245 KB'
    },
    {
      id: '2',
      name: 'Resume_John_Doe_ATS.pdf',
      date: new Date(Date.now() - 86400000),
      format: 'pdf',
      size: '198 KB'
    }
  ]);

  const handleExport = async () => {
    setIsExporting(true);
    setExportProgress(0);

    // Simulate export process
    const exportInterval = setInterval(() => {
      setExportProgress(prev => {
        if (prev >= 100) {
          clearInterval(exportInterval);
          return 100;
        }
        return prev + 10;
      });
    }, 200);

    // Simulate export completion
    setTimeout(() => {
      const newExport = {
        id: Date.now().toString(),
        name: `Resume_${resumeData.personalInfo.name || 'User'}_${new Date().toISOString().split('T')[0]}.${exportOptions.format}`,
        date: new Date(),
        format: exportOptions.format,
        size: `${Math.floor(Math.random() * 200) + 150} KB`
      };

      setExportHistory(prev => [newExport, ...prev]);
      setIsExporting(false);
      setExportProgress(0);
    }, 2000);
  };

  const getFormatIcon = (format: string) => {
    switch (format) {
      case 'pdf': return <FileText className="w-4 h-4 text-red-600" />;
      case 'docx': return <FileText className="w-4 h-4 text-blue-600" />;
      case 'txt': return <FileText className="w-4 h-4 text-gray-600" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getQualityDescription = (quality: string) => {
    switch (quality) {
      case 'standard': return 'Good for online applications';
      case 'high': return 'Best for printing and professional use';
      case 'print': return 'Optimized for high-quality printing';
      default: return '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Download className="w-5 h-5" />
          Export Resume
        </h3>
        <Badge variant="secondary" className="flex items-center gap-1">
          <Zap className="w-3 h-3" />
          Advanced Export
        </Badge>
      </div>

      {/* Export Options */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Export Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Format Selection */}
          <div>
            <label className="text-sm font-medium mb-2 block">Export Format</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'pdf', label: 'PDF', description: 'Best for ATS' },
                { value: 'docx', label: 'Word', description: 'Editable format' },
                { value: 'txt', label: 'Text', description: 'Plain text' }
              ].map((format) => (
                <div
                  key={format.value}
                  className={`border rounded-lg p-3 cursor-pointer transition-all ${
                    exportOptions.format === format.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => setExportOptions(prev => ({ ...prev, format: format.value as any }))}
                >
                  <div className="flex items-center gap-2 mb-1">
                    {getFormatIcon(format.value)}
                    <span className="font-medium">{format.label}</span>
                  </div>
                  <p className="text-xs text-gray-600">{format.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quality Settings */}
          <div>
            <label className="text-sm font-medium mb-2 block">Quality</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'standard', label: 'Standard' },
                { value: 'high', label: 'High' },
                { value: 'print', label: 'Print' }
              ].map((quality) => (
                <div
                  key={quality.value}
                  className={`border rounded-lg p-3 cursor-pointer transition-all ${
                    exportOptions.quality === quality.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => setExportOptions(prev => ({ ...prev, quality: quality.value as any }))}
                >
                  <div className="font-medium">{quality.label}</div>
                  <p className="text-xs text-gray-600">{getQualityDescription(quality.value)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Page Settings */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Page Size</label>
              <select
                value={exportOptions.pageSize}
                onChange={(e) => setExportOptions(prev => ({ ...prev, pageSize: e.target.value as any }))}
                className="w-full p-2 border rounded-md"
              >
                <option value="a4">A4 (Standard)</option>
                <option value="letter">Letter (US)</option>
                <option value="legal">Legal</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Margins</label>
              <select
                value={exportOptions.margins}
                onChange={(e) => setExportOptions(prev => ({ ...prev, margins: e.target.value as any }))}
                className="w-full p-2 border rounded-md"
              >
                <option value="standard">Standard</option>
                <option value="narrow">Narrow</option>
                <option value="wide">Wide</option>
              </select>
            </div>
          </div>

          {/* Additional Options */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Additional Options</label>
            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={exportOptions.includeMetadata}
                  onChange={(e) => setExportOptions(prev => ({ ...prev, includeMetadata: e.target.checked }))}
                  className="rounded"
                />
                <span className="text-sm">Include metadata (recommended for ATS)</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={exportOptions.watermark}
                  onChange={(e) => setExportOptions(prev => ({ ...prev, watermark: e.target.checked }))}
                  className="rounded"
                />
                <span className="text-sm">Add watermark (for drafts)</span>
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Export Actions */}
      <Card>
        <CardContent className="p-4">
          <div className="space-y-3">
            <Button 
              onClick={handleExport}
              disabled={isExporting}
              className="w-full"
              size="lg"
            >
              <Download className="w-4 h-4 mr-2" />
              {isExporting ? 'Exporting...' : 'Export Resume'}
            </Button>

            {/* Export Progress */}
            {isExporting && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Generating {exportOptions.format.toUpperCase()}...</span>
                  <span>{exportProgress}%</span>
                </div>
                <Progress value={exportProgress} className="h-2" />
              </div>
            )}

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm">
                <Eye className="w-4 h-4 mr-2" />
                Preview
              </Button>
              <Button variant="outline" size="sm">
                <Printer className="w-4 h-4 mr-2" />
                Print
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Export History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Recent Exports
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {exportHistory.map((exportItem) => (
            <div key={exportItem.id} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                {getFormatIcon(exportItem.format)}
                <div>
                  <div className="font-medium text-sm">{exportItem.name}</div>
                  <div className="text-xs text-gray-600">
                    {exportItem.date.toLocaleDateString()} • {exportItem.size}
                  </div>
                </div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm">
                  <Download className="w-3 h-3" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Share2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Export Tips */}
      <Card>
        <CardContent className="p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Export Tips
          </h4>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              PDF format is best for ATS systems
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              High quality for professional printing
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Include metadata for better tracking
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              A4 size is standard for most applications
            </div>
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-yellow-600" />
              Avoid watermarks for job applications
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Advanced Features */}
      <Card>
        <CardContent className="p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Palette className="w-4 h-4" />
            Advanced Features
          </h4>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Multiple export formats (PDF, Word, Text)
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Quality optimization for different use cases
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Customizable page settings
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Export history tracking
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              ATS-optimized formatting
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ResumeExporter; 