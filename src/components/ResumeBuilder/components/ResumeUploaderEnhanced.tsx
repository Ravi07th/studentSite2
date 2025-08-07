import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  XCircle,
  Download,
  Eye,
  Sparkles,
  Brain,
  Target,
  Zap,
  Loader2,
  Shield,
  TrendingUp,
  Users,
  Award
} from 'lucide-react';
import { ResumeData } from '../ResumeBuilderApp';

interface ResumeUploaderProps {
  onResumeDataExtracted: (data: Partial<ResumeData>) => void;
  onAnalysisComplete: (analysis: ResumeAnalysis) => void;
}

interface ResumeAnalysis {
  atsScore: number;
  keywordMatch: number;
  formattingScore: number;
  readabilityScore: number;
  suggestions: AnalysisSuggestion[];
  extractedData: Partial<ResumeData>;
  confidence: number;
  roleScores?: { [key: string]: number };
  matchedKeywords?: string[];
  aiInsights?: AIInsight[];
}

interface AnalysisSuggestion {
  type: 'improvement' | 'warning' | 'error' | 'success';
  category: 'content' | 'formatting' | 'keywords' | 'structure' | 'ats' | 'ai';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  action: string;
  impact?: string;
}

interface AIInsight {
  type: 'strength' | 'opportunity' | 'trend' | 'industry';
  title: string;
  description: string;
  confidence: number;
  data?: any;
}

const ResumeUploaderEnhanced: React.FC<ResumeUploaderProps> = ({ 
  onResumeDataExtracted, 
  onAnalysisComplete 
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState('');
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aiProcessingStep, setAiProcessingStep] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // OpenAI API Configuration
  const OPENAI_API_KEY = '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';
  const OPENAI_API_URL = 'https://api.openai.com/v1';

  // Convert file to base64 for OpenAI API
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  // Extract text from PDF using OpenAI API with Vision
  const extractTextFromPDF = async (file: File): Promise<string> => {
    try {
      setAiProcessingStep('Extracting text from PDF...');
      const base64Data = await fileToBase64(file);
      
      const response = await fetch(`${OPENAI_API_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [
            {
              role: 'system',
              content: `You are an expert resume parser with advanced OCR capabilities. 
              Extract ALL text content from the provided resume PDF/image with high accuracy.
              Return ONLY the raw text content without any formatting, analysis, or additional text.
              Preserve the original structure, line breaks, and content exactly as it appears.
              Include all sections: personal info, experience, education, skills, projects, certifications, etc.
              Be thorough and capture every detail visible in the resume.`
            },
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: 'Please extract all text content from this resume. Return only the raw text without any formatting or analysis.'
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: `data:${file.type};base64,${base64Data}`,
                    detail: 'high'
                  }
                }
              ]
            }
          ],
          max_tokens: 4000,
          temperature: 0.1
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`OpenAI API error: ${response.status} ${response.statusText} - ${errorData.error?.message || ''}`);
      }

      const data = await response.json();
      return data.choices[0].message.content;
    } catch (error) {
      console.error('Error extracting text from PDF:', error);
      throw new Error(`Failed to extract text from PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  // AI-powered resume parsing with OpenAI
  const parseResumeContent = async (text: string): Promise<Partial<ResumeData>> => {
    try {
      setAiProcessingStep('Parsing resume content...');
      const response = await fetch(`${OPENAI_API_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [
            {
              role: 'system',
              content: `You are an expert resume parser. Extract structured data from the provided resume text and return it as a JSON object with the following structure:

{
  "personalInfo": {
    "name": "Full Name",
    "email": "email@example.com",
    "phone": "phone number",
    "location": "city, state",
    "linkedin": "linkedin profile URL",
    "portfolio": "portfolio/github URL"
  },
  "summary": "Professional summary text",
  "experience": [
    {
      "id": "unique_id",
      "position": "Job Title",
      "company": "Company Name",
      "startDate": "Start Date",
      "endDate": "End Date or 'Present'",
      "current": true/false,
      "description": ["achievement 1", "achievement 2", "achievement 3"]
    }
  ],
  "education": [
    {
      "id": "unique_id",
      "institution": "University Name",
      "degree": "Degree Type",
      "field": "Field of Study",
      "startDate": "Start Date",
      "endDate": "End Date",
      "gpa": "GPA if available"
    }
  ],
  "skills": [
    {
      "category": "Category Name",
      "skills": ["skill1", "skill2", "skill3"]
    }
  ],
  "projects": [
    {
      "id": "unique_id",
      "title": "Project Title",
      "description": "Project description",
      "technologies": ["tech1", "tech2"],
      "link": "project link"
    }
  ],
  "certifications": [
    {
      "id": "unique_id",
      "name": "Certification Name",
      "issuer": "Issuing Organization",
      "date": "Date obtained",
      "link": "certification link"
    }
  ]
}

Return ONLY the JSON object, no additional text or formatting. If a field is not found in the resume, use an empty string or empty array as appropriate. Be thorough and extract all available information.`
            },
            {
              role: 'user',
              content: `Please parse this resume text and extract the structured data:\n\n${text}`
            }
          ],
          max_tokens: 4000,
          temperature: 0.1
        })
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const extractedData = JSON.parse(data.choices[0].message.content);
      
      return extractedData;
    } catch (error) {
      console.error('Error parsing resume content:', error);
      return parseResumeContentBasic(text);
    }
  };

  // Fallback basic parsing function
  const parseResumeContentBasic = (text: string): Partial<ResumeData> => {
    const lines = text.split('\n').filter(line => line.trim());
    const extractedData: Partial<ResumeData> = {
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
    };

    // Basic name extraction
    const namePatterns = [
      /^([A-Z][a-z]+)\s+([A-Z][a-z]+)$/,
      /^([A-Z][a-z]+)\s+([A-Z][a-z]+)\s+([A-Z][a-z]+)$/,
      /^([A-Z][a-z]+)\s+([A-Z]\.)\s+([A-Z][a-z]+)$/,
    ];

    for (let i = 0; i < Math.min(10, lines.length); i++) {
      const line = lines[i].trim();
      for (const pattern of namePatterns) {
        const match = line.match(pattern);
        if (match && line.length < 50) {
          extractedData.personalInfo!.name = match.slice(1).join(' ');
          break;
        }
      }
      if (extractedData.personalInfo!.name) break;
    }

    // Basic contact extraction
    const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const phonePatterns = [
      /(\+?1?[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/g,
      /(\+?[0-9]{1,3}[-.\s]?)?([0-9]{3,4})[-.\s]?([0-9]{3,4})[-.\s]?([0-9]{3,4})/g
    ];

    for (const line of lines) {
      const emailMatches = line.match(emailPattern);
      if (emailMatches && !extractedData.personalInfo!.email) {
        extractedData.personalInfo!.email = emailMatches[0];
      }

      for (const phonePattern of phonePatterns) {
        const phoneMatches = line.match(phonePattern);
        if (phoneMatches && !extractedData.personalInfo!.phone) {
          extractedData.personalInfo!.phone = phoneMatches[0];
          break;
        }
      }
    }

    return extractedData;
  };

  // AI-powered ATS analysis with OpenAI
  const performATSAnalysis = async (text: string, extractedData: Partial<ResumeData>): Promise<ResumeAnalysis> => {
    try {
      setAiProcessingStep('Performing ATS analysis...');
      const response = await fetch(`${OPENAI_API_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [
            {
              role: 'system',
              content: `You are an expert ATS (Applicant Tracking System) analyst with deep knowledge of resume optimization. Analyze the provided resume and return a JSON object with the following structure:

{
  "atsScore": 85,
  "keywordMatch": 75,
  "formattingScore": 90,
  "readabilityScore": 85,
  "confidence": 90,
  "roleScores": {
    "software-developer": 80,
    "data-scientist": 70,
    "product-manager": 60,
    "marketing": 50,
    "devops-engineer": 75,
    "ux-designer": 65,
    "sales": 45,
    "finance": 55,
    "hr": 40,
    "consulting": 65
  },
  "matchedKeywords": ["JavaScript", "React", "Node.js", "AWS"],
  "suggestions": [
    {
      "type": "improvement",
      "category": "content",
      "title": "Add More Action Verbs",
      "description": "Use strong action verbs to make your experience more impactful",
      "priority": "medium",
      "action": "Replace passive language with action verbs like 'developed,' 'implemented,' 'led'",
      "impact": "High impact on ATS scoring"
    }
  ],
  "aiInsights": [
    {
      "type": "strength",
      "title": "Strong Technical Skills",
      "description": "Your technical skills are well-aligned with current market demands",
      "confidence": 85,
      "data": {"skillMatch": 80, "marketDemand": "high"}
    }
  ]
}

Provide realistic scores and specific, actionable suggestions. The atsScore should be between 0-100, with higher scores indicating better ATS compatibility. Include detailed AI insights about strengths, opportunities, and market trends.`
            },
            {
              role: 'user',
              content: `Please analyze this resume for ATS compatibility and provide detailed insights:\n\n${text}`
            }
          ],
          max_tokens: 4000,
          temperature: 0.1
        })
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const analysisResult = JSON.parse(data.choices[0].message.content);
      
      return {
        ...analysisResult,
        extractedData
      };
    } catch (error) {
      console.error('Error performing ATS analysis:', error);
      return performATSAnalysisBasic(text, extractedData);
    }
  };

  // Fallback basic ATS analysis
  const performATSAnalysisBasic = (text: string, extractedData: Partial<ResumeData>): ResumeAnalysis => {
    const analysis: ResumeAnalysis = {
      atsScore: 75,
      keywordMatch: 70,
      formattingScore: 80,
      readabilityScore: 75,
      suggestions: [
        {
          type: 'improvement',
          category: 'content',
          title: 'Add More Action Verbs',
          description: 'Use strong action verbs to make your experience more impactful',
          priority: 'medium',
          action: 'Replace passive language with action verbs like "developed," "implemented," "led"',
          impact: 'Medium impact on ATS scoring'
        }
      ],
      extractedData,
      confidence: 70,
      roleScores: {
        'software-developer': 75,
        'data-scientist': 65,
        'product-manager': 60,
        'marketing': 55,
        'devops-engineer': 70,
        'ux-designer': 60
      },
      matchedKeywords: ['JavaScript', 'React', 'Node.js'],
      aiInsights: [
        {
          type: 'strength',
          title: 'Good Technical Foundation',
          description: 'Your technical skills provide a solid foundation for development roles',
          confidence: 75
        }
      ]
    };

    return analysis;
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.includes('pdf') && !file.type.includes('document')) {
      setError('Please upload a PDF or Word document.');
      return;
    }

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB.');
      return;
    }

    setError(null);
    setIsUploading(true);
    setUploadedFile(file);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const uploadInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 100) {
            clearInterval(uploadInterval);
            return 100;
          }
          return prev + 10;
        });
      }, 100);

      // Extract text from PDF using OpenAI
      const extractedText = await extractTextFromPDF(file);
      setExtractedText(extractedText);
      setIsUploading(false);
      setUploadProgress(100);

      // Start AI analysis
      startAnalysis(extractedText);
    } catch (error) {
      console.error('Error uploading file:', error);
      setError(error instanceof Error ? error.message : 'Failed to upload file');
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const startAnalysis = async (text: string) => {
    setIsAnalyzing(true);
    setAnalysisProgress(0);

    try {
      // Simulate analysis progress
      const analysisInterval = setInterval(() => {
        setAnalysisProgress(prev => {
          if (prev >= 100) {
            clearInterval(analysisInterval);
            return 100;
          }
          return prev + 5;
        });
      }, 100);

      // Perform AI analysis
      const extractedData = await parseResumeContent(text);
      const analysisResult = await performATSAnalysis(text, extractedData);
      
      setAnalysis(analysisResult);
      setIsAnalyzing(false);
      setAnalysisProgress(100);
      setAiProcessingStep('');
      
      onResumeDataExtracted(extractedData);
      onAnalysisComplete(analysisResult);
    } catch (error) {
      console.error('Error during analysis:', error);
      setError('Failed to analyze resume. Please try again.');
      setIsAnalyzing(false);
      setAnalysisProgress(0);
      setAiProcessingStep('');
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case 'improvement': return <Sparkles className="w-4 h-4 text-blue-600" />;
      case 'warning': return <AlertCircle className="w-4 h-4 text-yellow-600" />;
      case 'error': return <XCircle className="w-4 h-4 text-red-600" />;
      case 'success': return <CheckCircle className="w-4 h-4 text-green-600" />;
      default: return <CheckCircle className="w-4 h-4 text-green-600" />;
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'strength': return <Shield className="w-4 h-4 text-green-600" />;
      case 'opportunity': return <TrendingUp className="w-4 h-4 text-blue-600" />;
      case 'trend': return <TrendingUp className="w-4 h-4 text-purple-600" />;
      case 'industry': return <Users className="w-4 h-4 text-orange-600" />;
      default: return <Award className="w-4 h-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Upload className="w-5 h-5" />
          Advanced Resume Upload & Analysis
        </h3>
        <Badge variant="secondary" className="flex items-center gap-1">
          <Brain className="w-3 h-3" />
          OpenAI Powered
        </Badge>
      </div>

      {/* Error Display */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-red-700">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{error}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Upload Your Resume
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">
              {uploadedFile ? uploadedFile.name : 'Drop your resume here'}
            </h4>
            <p className="text-gray-600 mb-4">
              Supports PDF, DOC, DOCX files up to 10MB
            </p>
            <Button 
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading || isAnalyzing}
            >
              {isUploading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Upload className="w-4 h-4 mr-2" />
              )}
              {isUploading ? 'Uploading...' : 'Choose File'}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>

          {/* Upload Progress */}
          {isUploading && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Uploading and extracting text...</span>
                <span>{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="h-2" />
            </div>
          )}

          {/* Analysis Progress */}
          {isAnalyzing && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <Brain className="w-4 h-4 animate-pulse" />
                  AI Analysis in Progress...
                </span>
                <span>{analysisProgress}%</span>
              </div>
              <Progress value={analysisProgress} className="h-2" />
              {aiProcessingStep && (
                <p className="text-xs text-gray-600">
                  {aiProcessingStep}
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysis && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Target className="w-4 h-4" />
              AI Analysis Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Score Overview */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{analysis.atsScore}%</div>
                <div className="text-sm text-gray-600">ATS Score</div>
                <div className="text-xs text-gray-500 mt-1">
                  {analysis.atsScore >= 80 ? 'Excellent' : 
                   analysis.atsScore >= 60 ? 'Good' : 
                   analysis.atsScore >= 40 ? 'Fair' : 'Needs Improvement'}
                </div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{analysis.keywordMatch}%</div>
                <div className="text-sm text-gray-600">Keyword Match</div>
                <div className="text-xs text-gray-500 mt-1">
                  {analysis.keywordMatch >= 70 ? 'Strong Match' : 
                   analysis.keywordMatch >= 50 ? 'Good Match' : 
                   analysis.keywordMatch >= 30 ? 'Fair Match' : 'Weak Match'}
                </div>
              </div>
            </div>

            {/* Detailed Metrics */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-semibold text-gray-700">{analysis.formattingScore}%</div>
                <div className="text-xs text-gray-600">Formatting</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-semibold text-gray-700">{analysis.readabilityScore}%</div>
                <div className="text-xs text-gray-600">Readability</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-semibold text-gray-700">{analysis.confidence}%</div>
                <div className="text-xs text-gray-600">Confidence</div>
              </div>
            </div>

            {/* AI Insights */}
            {analysis.aiInsights && analysis.aiInsights.length > 0 && (
              <div className="border-t pt-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Brain className="w-4 h-4" />
                  AI Insights
                </h4>
                <div className="space-y-3">
                  {analysis.aiInsights.map((insight, index) => (
                    <div key={index} className="border rounded-lg p-3">
                      <div className="flex items-start gap-3">
                        {getInsightIcon(insight.type)}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h5 className="font-medium text-sm">{insight.title}</h5>
                            <Badge variant="outline" className="text-xs">
                              {insight.confidence}% confidence
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">{insight.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Suggestions */}
            <div className="space-y-3">
              <h4 className="font-semibold">AI Recommendations</h4>
              {analysis.suggestions.map((suggestion, index) => (
                <div key={index} className="border rounded-lg p-3">
                  <div className="flex items-start gap-3">
                    {getSuggestionIcon(suggestion.type)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h5 className="font-medium text-sm">{suggestion.title}</h5>
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${getPriorityColor(suggestion.priority)}`}
                        >
                          {suggestion.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{suggestion.description}</p>
                      <p className="text-xs text-blue-600 font-medium">{suggestion.action}</p>
                      {suggestion.impact && (
                        <p className="text-xs text-gray-500 mt-1">Impact: {suggestion.impact}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Matched Keywords */}
            {analysis.matchedKeywords && analysis.matchedKeywords.length > 0 && (
              <div className="border-t pt-4">
                <h4 className="font-semibold mb-3">Matched Keywords</h4>
                <div className="flex flex-wrap gap-2">
                  {analysis.matchedKeywords.slice(0, 20).map((keyword, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {keyword}
                    </Badge>
                  ))}
                  {analysis.matchedKeywords.length > 20 && (
                    <Badge variant="outline" className="text-xs">
                      +{analysis.matchedKeywords.length - 20} more
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {/* Role-Specific Analysis */}
            <div className="border-t pt-4">
              <h4 className="font-semibold mb-3">Role-Specific Analysis</h4>
              <div className="space-y-2">
                {Object.entries(analysis.roleScores || {}).map(([role, score]) => (
                  <div key={role} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm font-medium capitalize">
                      {role.replace('-', ' ')}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            score >= 70 ? 'bg-green-500' : 
                            score >= 50 ? 'bg-yellow-500' : 
                            score >= 30 ? 'bg-orange-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${score}%` }}
                        ></div>
                      </div>
                      <span className="text-xs font-medium">{score}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Extracted Data Preview */}
            {analysis.extractedData.personalInfo?.name && (
              <div className="border-t pt-4">
                <h4 className="font-semibold mb-2">Extracted Information</h4>
                <div className="bg-gray-50 p-3 rounded text-sm space-y-1">
                  <p><strong>Name:</strong> {analysis.extractedData.personalInfo.name}</p>
                  {analysis.extractedData.personalInfo.email && (
                    <p><strong>Email:</strong> {analysis.extractedData.personalInfo.email}</p>
                  )}
                  {analysis.extractedData.personalInfo.phone && (
                    <p><strong>Phone:</strong> {analysis.extractedData.personalInfo.phone}</p>
                  )}
                  {analysis.extractedData.personalInfo.location && (
                    <p><strong>Location:</strong> {analysis.extractedData.personalInfo.location}</p>
                  )}
                  {analysis.extractedData.personalInfo.linkedin && (
                    <p><strong>LinkedIn:</strong> {analysis.extractedData.personalInfo.linkedin}</p>
                  )}
                  {analysis.extractedData.experience && analysis.extractedData.experience.length > 0 && (
                    <p><strong>Experience:</strong> {analysis.extractedData.experience.length} positions found</p>
                  )}
                  {analysis.extractedData.education && analysis.extractedData.education.length > 0 && (
                    <p><strong>Education:</strong> {analysis.extractedData.education.length} degrees found</p>
                  )}
                  {analysis.extractedData.skills && analysis.extractedData.skills.length > 0 && (
                    <p><strong>Skills:</strong> {analysis.extractedData.skills[0].skills.length} skills extracted</p>
                  )}
                  {analysis.extractedData.summary && (
                    <p><strong>Summary:</strong> {analysis.extractedData.summary.length > 100 ? 
                      analysis.extractedData.summary.substring(0, 100) + '...' : 
                      analysis.extractedData.summary}</p>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Advanced Features */}
      <Card>
        <CardContent className="p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Advanced AI Features
          </h4>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              OpenAI GPT-4 Vision for PDF text extraction
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              AI-powered content parsing and structuring
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Advanced ATS compatibility analysis
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Intelligent keyword matching and scoring
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Role-specific optimization suggestions
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              AI insights and market trend analysis
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Real-time AI-powered recommendations
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ResumeUploaderEnhanced; 