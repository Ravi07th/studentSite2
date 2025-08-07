import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2, Eye, Download } from 'lucide-react';
import { ResumeData, AnalysisSuggestion } from '../types';

// OpenAI API Configuration
const OPENAI_API_KEY = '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';
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

interface ResumeUploaderProps {
  onResumeDataUpdate: (data: Partial<ResumeData>) => void;
  onATSScoreUpdate: (score: number) => void;
}

interface UploadAnalysis {
  rawText: string;
  parsedData: Partial<ResumeData>;
  atsScore: number;
  analysis: {
    keywordMatch: number;
    formattingScore: number;
    readabilityScore: number;
    confidence: number;
    matchedKeywords: string[];
    roleScores: Record<string, number>;
    suggestions: AnalysisSuggestion[];
  };
}

const ResumeUploaderFixed: React.FC<ResumeUploaderProps> = ({ onResumeDataUpdate, onATSScoreUpdate }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [uploadAnalysis, setUploadAnalysis] = useState<UploadAnalysis | null>(null);
  const [showRawText, setShowRawText] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Convert file to base64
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

  // Extract text from PDF using OpenAI Vision
  const extractTextFromPDF = async (file: File): Promise<string> => {
    try {
      setProgressMessage('Converting PDF to base64...');
      setProgress(10);
      
      const base64Data = await fileToBase64(file);
      
      setProgressMessage('Sending to OpenAI for text extraction...');
      setProgress(30);

      const response = await fetch(OPENAI_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: 'Please extract all the text content from this PDF resume. Return only the raw text without any formatting or additional comments.'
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
        console.error('OpenAI API Error:', errorData);
        throw new Error(`OpenAI API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      const extractedText = data.choices[0]?.message?.content || '';
      
      if (!extractedText.trim()) {
        throw new Error('No text was extracted from the PDF');
      }

      setProgress(60);
      setProgressMessage('Text extraction completed!');
      
      return extractedText;
    } catch (error) {
      console.error('PDF extraction error:', error);
      throw new Error(`Failed to extract text from PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  // Parse resume content using OpenAI
  const parseResumeContent = async (text: string): Promise<Partial<ResumeData>> => {
    try {
      setProgressMessage('Parsing resume content with OpenAI...');
      setProgress(70);

      const response = await fetch(OPENAI_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [
            {
              role: 'system',
              content: `You are a resume parsing expert. Extract structured data from the given resume text and return it as a valid JSON object with the following structure:
{
  "personalInfo": {
    "name": "string",
    "email": "string", 
    "phone": "string",
    "location": "string",
    "linkedin": "string",
    "github": "string",
    "portfolio": "string"
  },
  "summary": "string",
  "experience": [
    {
      "title": "string",
      "company": "string",
      "location": "string",
      "startDate": "string",
      "endDate": "string",
      "current": boolean,
      "description": "string"
    }
  ],
  "education": [
    {
      "degree": "string",
      "institution": "string",
      "location": "string",
      "graduationDate": "string",
      "gpa": "string"
    }
  ],
  "skills": {
    "technical": ["string"],
    "soft": ["string"],
    "languages": ["string"]
  },
  "projects": [
    {
      "title": "string",
      "description": "string",
      "technologies": ["string"],
      "url": "string"
    }
  ],
  "certifications": [
    {
      "name": "string",
      "issuer": "string",
      "date": "string",
      "url": "string"
    }
  ]
}

Only return the JSON object, no additional text or formatting.`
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
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`OpenAI API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content || '';
      
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Failed to parse JSON response from OpenAI');
      }

      const parsedData = JSON.parse(jsonMatch[0]);
      setProgress(85);
      setProgressMessage('Content parsing completed!');
      
      return parsedData;
    } catch (error) {
      console.error('Content parsing error:', error);
      throw new Error(`Failed to parse resume content: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  // Perform ATS analysis
  const performATSAnalysis = (text: string) => {
    const roleKeywords = {
      'Software Developer': [
        'javascript', 'python', 'java', 'react', 'node.js', 'sql', 'git', 'agile', 'scrum',
        'api', 'rest', 'aws', 'docker', 'kubernetes', 'microservices', 'full-stack', 'frontend',
        'backend', 'database', 'mongodb', 'postgresql', 'mysql', 'typescript', 'angular', 'vue',
        'express', 'spring', 'django', 'flask', 'graphql', 'redis', 'elasticsearch'
      ],
      'Data Scientist': [
        'python', 'r', 'sql', 'machine learning', 'deep learning', 'tensorflow', 'pytorch',
        'scikit-learn', 'pandas', 'numpy', 'matplotlib', 'seaborn', 'jupyter', 'spark',
        'hadoop', 'aws', 'azure', 'gcp', 'statistics', 'data analysis', 'data visualization',
        'nlp', 'computer vision', 'neural networks', 'random forest', 'xgboost', 'tableau',
        'power bi', 'apache kafka', 'elasticsearch'
      ],
      'Product Manager': [
        'product management', 'agile', 'scrum', 'kanban', 'jira', 'confluence', 'roadmap',
        'user stories', 'sprint planning', 'stakeholder management', 'market research',
        'competitive analysis', 'user experience', 'ux', 'ui', 'analytics', 'google analytics',
        'mixpanel', 'amplitude', 'a/b testing', 'mvp', 'product strategy', 'go-to-market',
        'customer development', 'user interviews', 'wireframes', 'prototyping'
      ],
      'Marketing': [
        'digital marketing', 'social media', 'content marketing', 'seo', 'sem', 'google ads',
        'facebook ads', 'email marketing', 'marketing automation', 'hubspot', 'mailchimp',
        'google analytics', 'adobe analytics', 'campaign management', 'brand management',
        'market research', 'competitive analysis', 'lead generation', 'conversion optimization',
        'crm', 'salesforce', 'marketing strategy', 'content creation', 'influencer marketing'
      ],
      'DevOps Engineer': [
        'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'gitlab ci', 'github actions',
        'terraform', 'ansible', 'chef', 'puppet', 'linux', 'bash', 'python', 'shell scripting',
        'monitoring', 'prometheus', 'grafana', 'elk stack', 'splunk', 'nginx', 'apache',
        'load balancing', 'auto scaling', 'ci/cd', 'infrastructure as code', 'microservices'
      ],
      'UX Designer': [
        'user experience', 'ux', 'ui', 'user interface', 'wireframing', 'prototyping',
        'figma', 'sketch', 'adobe xd', 'invision', 'user research', 'usability testing',
        'information architecture', 'interaction design', 'visual design', 'design systems',
        'responsive design', 'accessibility', 'wcag', 'user flows', 'personas', 'journey maps'
      ]
    };

    const analysis = {
      keywordMatch: 0,
      formattingScore: 100,
      readabilityScore: 100,
      confidence: 0,
      matchedKeywords: [] as string[],
      roleScores: {} as Record<string, number>,
      suggestions: [] as AnalysisSuggestion[]
    };

    // Calculate keyword match for all roles
    const allKeywords = Object.values(roleKeywords).flat();
    const textLower = text.toLowerCase();
    const matchedKeywords = allKeywords.filter(keyword => 
      textLower.includes(keyword.toLowerCase())
    );
    analysis.keywordMatch = Math.round((matchedKeywords.length / allKeywords.length) * 100);
    analysis.matchedKeywords = matchedKeywords;

    // Calculate role-specific scores
    for (const [role, keywords] of Object.entries(roleKeywords)) {
      const roleMatches = keywords.filter(keyword => 
        textLower.includes(keyword.toLowerCase())
      );
      analysis.roleScores[role] = Math.round((roleMatches.length / keywords.length) * 100);
    }

    // Advanced formatting analysis
    let formattingScore = 100;
    const issues: AnalysisSuggestion[] = [];

    // Check for common ATS issues
    if (text.includes('Objective') || text.includes('OBJECTIVE')) {
      issues.push({
        type: 'warning',
        category: 'content',
        title: 'Remove Objective Section',
        description: 'Modern resumes typically don\'t include an objective section',
        priority: 'medium',
        action: 'Remove the objective section and replace with a professional summary'
      });
      formattingScore -= 10;
    }

    if (text.includes('References available upon request')) {
      issues.push({
        type: 'warning',
        category: 'content',
        title: 'Remove References Line',
        description: 'This line is unnecessary and takes up valuable space',
        priority: 'low',
        action: 'Remove the references line'
      });
      formattingScore -= 5;
    }

    // Check for proper section headings
    const requiredSections = ['experience', 'education', 'skills'];
    for (const section of requiredSections) {
      if (!textLower.includes(section)) {
        issues.push({
          type: 'warning',
          category: 'formatting',
          title: `Missing ${section.charAt(0).toUpperCase() + section.slice(1)} Section`,
          description: `Your resume should include a ${section} section`,
          priority: 'high',
          action: `Add a ${section} section to your resume`
        });
        formattingScore -= 15;
      }
    }

    // Check for quantifiable achievements
    const achievementPatterns = [
      /\d+%/,
      /\d+x/,
      /\$\d+/,
      /\d+ customers/,
      /\d+ users/,
      /\d+ team members/
    ];
    
    const hasQuantifiableAchievements = achievementPatterns.some(pattern => 
      pattern.test(text)
    );
    
    if (!hasQuantifiableAchievements) {
      issues.push({
        type: 'info',
        category: 'content',
        title: 'Add Quantifiable Achievements',
        description: 'Include specific numbers and metrics to make your achievements more impactful',
        priority: 'medium',
        action: 'Add specific metrics like percentages, dollar amounts, or user counts'
      });
      formattingScore -= 5;
    }

    // Check for contact information
    const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
    const phonePattern = /(\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
    
    if (!emailPattern.test(text)) {
      issues.push({
        type: 'error',
        category: 'contact',
        title: 'Missing Email Address',
        description: 'Your resume should include a professional email address',
        priority: 'high',
        action: 'Add your email address to the contact section'
      });
      formattingScore -= 20;
    }

    if (!phonePattern.test(text)) {
      issues.push({
        type: 'warning',
        category: 'contact',
        title: 'Missing Phone Number',
        description: 'Consider adding a phone number for easier contact',
        priority: 'medium',
        action: 'Add your phone number to the contact section'
      });
      formattingScore -= 10;
    }

    // Check resume length
    const wordCount = text.split(/\s+/).length;
    if (wordCount < 200) {
      issues.push({
        type: 'warning',
        category: 'content',
        title: 'Resume Too Short',
        description: 'Your resume may be missing important details',
        priority: 'medium',
        action: 'Add more details about your experience, skills, and achievements'
      });
      formattingScore -= 10;
    } else if (wordCount > 800) {
      issues.push({
        type: 'warning',
        category: 'content',
        title: 'Resume Too Long',
        description: 'Your resume may be too verbose',
        priority: 'medium',
        action: 'Condense your resume to focus on the most relevant information'
      });
      formattingScore -= 5;
    }

    analysis.formattingScore = Math.max(0, formattingScore);
    analysis.suggestions = issues;

    // Calculate overall ATS score
    const overallScore = Math.round(
      (analysis.keywordMatch * 0.4) +
      (analysis.formattingScore * 0.3) +
      (analysis.readabilityScore * 0.2) +
      (Math.min(100, analysis.matchedKeywords.length * 2) * 0.1)
    );

    analysis.confidence = overallScore;

    return {
      atsScore: overallScore,
      analysis
    };
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Reset states
    setIsUploading(true);
    setProgress(0);
    setError(null);
    setUploadAnalysis(null);
    setProgressMessage('Initializing AI analysis...');

    try {
      // Validate file type
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(file.type)) {
        throw new Error('Please upload a PDF, DOC, or DOCX file');
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        throw new Error('File size must be less than 10MB');
      }

      setProgressMessage('Extracting text from PDF...');
      setProgress(20);

      // Extract text from PDF
      const extractedText = await extractTextFromPDF(file);

      setProgressMessage('Parsing resume content...');
      setProgress(50);

      // Parse the content
      const parsedData = await parseResumeContent(extractedText);

      setProgressMessage('Performing ATS compatibility analysis...');
      setProgress(80);

      // Perform ATS analysis
      const { atsScore, analysis } = performATSAnalysis(extractedText);

      setProgressMessage('Analysis complete!');
      setProgress(100);

      // Update parent components
      onResumeDataUpdate(parsedData);
      onATSScoreUpdate(atsScore);

      // Store analysis results
      setUploadAnalysis({
        rawText: extractedText,
        parsedData,
        atsScore,
        analysis
      });

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

    } catch (error) {
      console.error('Upload error:', error);
      setError(error instanceof Error ? error.message : 'An unknown error occurred');
    } finally {
      setIsUploading(false);
      setTimeout(() => {
        setProgress(0);
        setProgressMessage('');
      }, 2000);
    }
  };

  const getScoreLabel = (score: number) => {
    if (score >= 90) return 'Excellent';
    if (score >= 75) return 'Good';
    if (score >= 60) return 'Fair';
    return 'Needs Improvement';
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'bg-green-500';
    if (score >= 75) return 'bg-blue-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Advanced Resume Upload & Analysis
          <Badge variant="secondary" className="ml-auto">OpenAI Powered</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* File Upload Section */}
        <div className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleFileUpload}
              className="hidden"
              disabled={isUploading}
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="w-full"
              size="lg"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Resume (PDF, DOC, DOCX)
                </>
              )}
            </Button>
            <p className="text-sm text-gray-500 mt-2">
              Maximum file size: 10MB
            </p>
          </div>

          {/* Progress Bar */}
          {isUploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{progressMessage}</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="h-4 w-4 text-red-500" />
              <span className="text-red-700 text-sm">{error}</span>
            </div>
          )}
        </div>

        {/* Analysis Results */}
        {uploadAnalysis && (
          <div className="space-y-6">
            <Separator />
            
            {/* Score Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {uploadAnalysis.atsScore}%
                </div>
                <div className="text-sm text-gray-600">ATS Score</div>
                <div className={`text-xs px-2 py-1 rounded-full mt-1 ${getScoreColor(uploadAnalysis.atsScore)} text-white`}>
                  {getScoreLabel(uploadAnalysis.atsScore)}
                </div>
              </div>
              
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {uploadAnalysis.analysis.keywordMatch}%
                </div>
                <div className="text-sm text-gray-600">Keyword Match</div>
              </div>
              
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {uploadAnalysis.analysis.formattingScore}%
                </div>
                <div className="text-sm text-gray-600">Formatting</div>
              </div>
              
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">
                  {uploadAnalysis.analysis.readabilityScore}%
                </div>
                <div className="text-sm text-gray-600">Readability</div>
              </div>
            </div>

            {/* Role Scores */}
            <div className="space-y-3">
              <h4 className="font-semibold">Role-Specific Analysis</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.entries(uploadAnalysis.analysis.roleScores).map(([role, score]) => (
                  <div key={role} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium">{role}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${getScoreColor(score)}`}
                          style={{ width: `${score}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">{score}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Matched Keywords */}
            {uploadAnalysis.analysis.matchedKeywords.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-semibold">Matched Keywords</h4>
                <div className="flex flex-wrap gap-2">
                  {uploadAnalysis.analysis.matchedKeywords.slice(0, 20).map((keyword, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {keyword}
                    </Badge>
                  ))}
                  {uploadAnalysis.analysis.matchedKeywords.length > 20 && (
                    <Badge variant="outline" className="text-xs">
                      +{uploadAnalysis.analysis.matchedKeywords.length - 20} more
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {/* Suggestions */}
            {uploadAnalysis.analysis.suggestions.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-semibold">Suggestions for Improvement</h4>
                <div className="space-y-2">
                  {uploadAnalysis.analysis.suggestions.map((suggestion, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="h-4 w-4 text-yellow-500 mt-0.5" />
                        <div className="flex-1">
                          <div className="font-medium text-sm">{suggestion.title}</div>
                          <div className="text-sm text-gray-600 mt-1">{suggestion.description}</div>
                          <div className="text-sm text-blue-600 mt-1">{suggestion.action}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Raw Text Toggle */}
            <div className="space-y-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowRawText(!showRawText)}
                className="flex items-center gap-2"
              >
                {showRawText ? <Eye className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
                {showRawText ? 'Hide' : 'Show'} Extracted Text
              </Button>
              
              {showRawText && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <pre className="text-xs text-gray-700 whitespace-pre-wrap max-h-60 overflow-y-auto">
                    {uploadAnalysis.rawText}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ResumeUploaderFixed; 