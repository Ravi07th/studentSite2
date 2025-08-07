import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  FileText, 
  Download, 
  Eye, 
  Settings, 
  Sparkles,
  CheckCircle,
  AlertCircle,
  Upload,
  Search
} from 'lucide-react';

import ResumeEditor from './components/ResumeEditor';
import ResumePreview from './components/ResumePreview';
import TemplateSelector from './components/TemplateSelector';
import ATSAnalyzer from './components/ATSAnalyzer';
import AIAssistant from './components/AIAssistant';
import AIAssistantEnhanced from './components/AIAssistantEnhanced';
import ResumeAnalytics from './components/ResumeAnalytics';
import ResumeUploader from './components/ResumeUploaderDebug';
import JobMatcher from './components/JobMatcher';
import JobMatcherEnhanced from './components/JobMatcherEnhanced';
import ResumeExporter from './components/ResumeExporter';
import APITest from './components/APITest';

export interface ResumeData {
  personalInfo: {
    name: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    portfolio: string;
  };
  summary: string;
  experience: Array<{
    id: string;
    company: string;
    position: string;
    startDate: string;
    endDate: string;
    current: boolean;
    description: string[];
  }>;
  education: Array<{
    id: string;
    institution: string;
    degree: string;
    field: string;
    startDate: string;
    endDate: string;
    gpa: string;
  }>;
  skills: Array<{
    category: string;
    skills: string[];
  }>;
  projects: Array<{
    id: string;
    title: string;
    description: string;
    technologies: string[];
    link: string;
  }>;
  certifications: Array<{
    id: string;
    name: string;
    issuer: string;
    date: string;
    link: string;
  }>;
}

const ResumeBuilderApp: React.FC = () => {
  const [activeTab, setActiveTab] = useState('editor');
  const [selectedTemplate, setSelectedTemplate] = useState('modern');
  const [resumeData, setResumeData] = useState<ResumeData>({
    personalInfo: {
      name: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      portfolio: ''
    },
    summary: '',
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: []
  });

  const [atsScore, setAtsScore] = useState(85);
  const [completionPercentage, setCompletionPercentage] = useState(45);
  const [uploadAnalysis, setUploadAnalysis] = useState<any>(null);

  const handleResumeDataChange = (newData: Partial<ResumeData>) => {
    setResumeData(prev => ({ ...prev, ...newData }));
  };

  const handleResumeUpload = (extractedData: Partial<ResumeData>) => {
    setResumeData(prev => ({ ...prev, ...extractedData }));
  };

  const handleUploadAnalysis = (analysis: any) => {
    setUploadAnalysis(analysis);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">AI Resume Builder</h1>
              <p className="text-gray-600 mt-1">Create ATS-optimized resumes with AI assistance</p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant={atsScore >= 80 ? "default" : "secondary"} className="flex items-center gap-1">
                <CheckCircle className="w-4 h-4" />
                ATS Score: {atsScore}%
              </Badge>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export PDF
              </Button>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Resume Completion</span>
              <span className="text-sm font-medium">{completionPercentage}%</span>
            </div>
            <Progress value={completionPercentage} className="h-2" />
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Editor & Tools */}
          <div className="lg:col-span-1 space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-7">
                <TabsTrigger value="editor" className="flex items-center gap-1">
                  <FileText className="w-4 h-4" />
                  Editor
                </TabsTrigger>
                <TabsTrigger value="upload" className="flex items-center gap-1">
                  <Upload className="w-4 h-4" />
                  Upload
                </TabsTrigger>
                <TabsTrigger value="templates" className="flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  Templates
                </TabsTrigger>
                <TabsTrigger value="ai" className="flex items-center gap-1">
                  <Sparkles className="w-4 h-4" />
                  AI Assistant
                </TabsTrigger>
                <TabsTrigger value="jobs" className="flex items-center gap-1">
                  <Search className="w-4 h-4" />
                  Job Match
                </TabsTrigger>
                <TabsTrigger value="export" className="flex items-center gap-1">
                  <Download className="w-4 h-4" />
                  Export
                </TabsTrigger>
                <TabsTrigger value="test" className="flex items-center gap-1">
                  <CheckCircle className="w-4 h-4" />
                  API Test
                </TabsTrigger>
              </TabsList>

              <TabsContent value="editor" className="mt-4">
                <ResumeEditor 
                  resumeData={resumeData} 
                  onDataChange={handleResumeDataChange}
                />
              </TabsContent>

              <TabsContent value="upload" className="mt-4">
                <ResumeUploader 
                  onResumeDataExtracted={handleResumeUpload}
                  onAnalysisComplete={handleUploadAnalysis}
                />
              </TabsContent>

              <TabsContent value="templates" className="mt-4">
                <TemplateSelector 
                  selectedTemplate={selectedTemplate}
                  onTemplateSelect={setSelectedTemplate}
                />
              </TabsContent>

              <TabsContent value="ai" className="mt-4">
                <AIAssistantEnhanced 
                  resumeData={resumeData}
                  onDataChange={handleResumeDataChange}
                />
              </TabsContent>

              <TabsContent value="jobs" className="mt-4">
                <JobMatcherEnhanced 
                  resumeData={resumeData}
                />
              </TabsContent>

              <TabsContent value="export" className="mt-4">
                <ResumeExporter 
                  resumeData={resumeData}
                  template={selectedTemplate}
                />
              </TabsContent>

              <TabsContent value="test" className="mt-4">
                <APITest />
              </TabsContent>
            </Tabs>

            {/* ATS Analyzer */}
            <Card>
              <CardContent className="p-4">
                <ATSAnalyzer 
                  resumeData={resumeData}
                  onScoreChange={setAtsScore}
                />
              </CardContent>
            </Card>

            {/* Resume Analytics */}
            <Card>
              <CardContent className="p-4">
                <ResumeAnalytics 
                  resumeData={resumeData}
                  onCompletionChange={setCompletionPercentage}
                />
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Preview */}
          <div className="lg:col-span-2">
            <Card className="h-full">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Live Preview</h3>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      Preview
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
                <ResumePreview 
                  resumeData={resumeData}
                  template={selectedTemplate}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilderApp; 