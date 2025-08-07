import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Search, 
  Target, 
  TrendingUp, 
  CheckCircle, 
  AlertCircle,
  Star,
  Zap,
  Brain,
  Loader2,
  FileText,
  Users,
  Award,
  Lightbulb
} from 'lucide-react';
import { ResumeData } from '../ResumeBuilderApp';

interface JobMatcherEnhancedProps {
  resumeData: ResumeData;
}

interface JobMatch {
  overallScore: number;
  skillMatch: number;
  experienceMatch: number;
  keywordMatch: number;
  cultureFit: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: JobSuggestion[];
  strengths: string[];
  weaknesses: string[];
  salaryRange?: string;
  marketDemand?: string;
}

interface JobSuggestion {
  type: 'skill' | 'experience' | 'keyword' | 'format';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  action: string;
}

const JobMatcherEnhanced: React.FC<JobMatcherEnhancedProps> = ({ 
  resumeData 
}) => {
  const [jobDescription, setJobDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [matchResult, setMatchResult] = useState<JobMatch | null>(null);
  const [error, setError] = useState<string | null>(null);

  // OpenAI API Configuration
  const OPENAI_API_KEY = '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';
  const OPENAI_API_URL = 'https://api.openai.com/v1';

  // Sample job descriptions for quick testing
  const sampleJobs = [
    {
      title: 'Senior Software Engineer',
      description: `We are looking for a Senior Software Engineer to join our team. 

Requirements:
- 5+ years of experience in software development
- Strong proficiency in JavaScript, React, Node.js
- Experience with cloud platforms (AWS, Azure, GCP)
- Knowledge of microservices architecture
- Experience with CI/CD pipelines
- Strong problem-solving skills
- Experience with Agile methodologies

Responsibilities:
- Design and develop scalable web applications
- Collaborate with cross-functional teams
- Mentor junior developers
- Participate in code reviews
- Optimize application performance
- Implement best practices and coding standards`
    },
    {
      title: 'Data Scientist',
      description: `We are seeking a Data Scientist to join our analytics team.

Requirements:
- Master's degree in Data Science, Statistics, or related field
- 3+ years of experience in data analysis and machine learning
- Proficiency in Python, R, SQL
- Experience with TensorFlow, PyTorch, scikit-learn
- Knowledge of statistical analysis and A/B testing
- Experience with big data technologies (Hadoop, Spark)
- Strong communication skills

Responsibilities:
- Develop predictive models and algorithms
- Analyze large datasets to extract insights
- Create data visualizations and reports
- Collaborate with business stakeholders
- Implement machine learning solutions
- Conduct statistical analysis and hypothesis testing`
    },
    {
      title: 'Product Manager',
      description: `We are looking for a Product Manager to drive product strategy and execution.

Requirements:
- 4+ years of product management experience
- Experience with Agile/Scrum methodologies
- Strong analytical and problem-solving skills
- Experience with user research and A/B testing
- Knowledge of product analytics tools
- Excellent communication and leadership skills
- Experience with roadmap planning and prioritization

Responsibilities:
- Define product strategy and roadmap
- Conduct user research and market analysis
- Work with engineering and design teams
- Analyze product metrics and user feedback
- Prioritize features and requirements
- Lead cross-functional product initiatives`
    }
  ];

  const analyzeJobMatch = async () => {
    if (!jobDescription.trim()) {
      setError('Please enter a job description to analyze.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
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
              content: `You are an expert job matching analyst. Analyze the compatibility between a resume and a job description.

Resume Data:
${JSON.stringify(resumeData, null, 2)}

Job Description:
${jobDescription}

Please analyze the match and return a JSON object with the following structure:

{
  "overallScore": 85,
  "skillMatch": 80,
  "experienceMatch": 90,
  "keywordMatch": 75,
  "cultureFit": 85,
  "matchedKeywords": ["JavaScript", "React", "Node.js"],
  "missingKeywords": ["Kubernetes", "Docker"],
  "suggestions": [
    {
      "type": "skill",
      "title": "Add Missing Skills",
      "description": "Consider adding Kubernetes and Docker to your skills",
      "priority": "high",
      "action": "Learn and add Kubernetes and Docker to your resume"
    }
  ],
  "strengths": ["Strong technical background", "Relevant experience"],
  "weaknesses": ["Missing some required skills", "Could improve keyword matching"],
  "salaryRange": "$120,000 - $150,000",
  "marketDemand": "High demand for this role"
}

Provide realistic scores and specific, actionable suggestions. Focus on practical improvements that can be made to the resume.`
            },
            {
              role: 'user',
              content: `Please analyze the match between this resume and job description, providing detailed insights and actionable recommendations.`
            }
          ],
          max_tokens: 2000,
          temperature: 0.3
        })
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const matchResult = JSON.parse(data.choices[0].message.content);
      
      setMatchResult(matchResult);
    } catch (error) {
      console.error('Error analyzing job match:', error);
      setError('Failed to analyze job match. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSampleJob = (job: any) => {
    setJobDescription(job.description);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-blue-600 bg-blue-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Target className="w-5 h-5" />
          Job Match Analysis
        </h3>
        <Badge variant="secondary" className="flex items-center gap-1">
          <Brain className="w-3 h-3" />
          AI Powered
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

      {/* Job Description Input */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Job Description
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description here to analyze compatibility..."
            className="min-h-[200px]"
            disabled={isAnalyzing}
          />
          
          <div className="flex gap-2">
            <Button 
              onClick={analyzeJobMatch}
              disabled={isAnalyzing || !jobDescription.trim()}
            >
              {isAnalyzing ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Search className="w-4 h-4 mr-2" />
              )}
              {isAnalyzing ? 'Analyzing...' : 'Analyze Match'}
            </Button>
            
            <Button 
              variant="outline"
              onClick={() => setJobDescription('')}
              disabled={isAnalyzing}
            >
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sample Jobs */}
      <Card>
        <CardContent className="p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Lightbulb className="w-4 h-4" />
            Sample Job Descriptions
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {sampleJobs.map((job, index) => (
              <Button
                key={index}
                variant="outline"
                onClick={() => handleSampleJob(job)}
                className="justify-start h-auto p-3"
                disabled={isAnalyzing}
              >
                <div className="text-left">
                  <div className="font-medium text-sm">{job.title}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    Click to load sample
                  </div>
                </div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Match Results */}
      {matchResult && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Star className="w-4 h-4" />
              Match Analysis Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Overall Score */}
            <div className="text-center p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
              <div className={`text-4xl font-bold ${getScoreColor(matchResult.overallScore)}`}>
                {matchResult.overallScore}%
              </div>
              <div className="text-lg font-medium text-gray-700 mt-2">Overall Match</div>
              <div className="text-sm text-gray-500 mt-1">
                {matchResult.overallScore >= 80 ? 'Excellent Match' : 
                 matchResult.overallScore >= 60 ? 'Good Match' : 
                 matchResult.overallScore >= 40 ? 'Fair Match' : 'Poor Match'}
              </div>
            </div>

            {/* Detailed Scores */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className={`text-2xl font-bold ${getScoreColor(matchResult.skillMatch)}`}>
                  {matchResult.skillMatch}%
                </div>
                <div className="text-sm text-gray-600">Skill Match</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className={`text-2xl font-bold ${getScoreColor(matchResult.experienceMatch)}`}>
                  {matchResult.experienceMatch}%
                </div>
                <div className="text-sm text-gray-600">Experience Match</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className={`text-2xl font-bold ${getScoreColor(matchResult.keywordMatch)}`}>
                  {matchResult.keywordMatch}%
                </div>
                <div className="text-sm text-gray-600">Keyword Match</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className={`text-2xl font-bold ${getScoreColor(matchResult.cultureFit)}`}>
                  {matchResult.cultureFit}%
                </div>
                <div className="text-sm text-gray-600">Culture Fit</div>
              </div>
            </div>

            {/* Strengths and Weaknesses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <h4 className="font-semibold flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  Strengths
                </h4>
                <div className="space-y-2">
                  {matchResult.strengths.map((strength, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-green-50 rounded">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-sm">{strength}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  Areas for Improvement
                </h4>
                <div className="space-y-2">
                  {matchResult.weaknesses.map((weakness, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-red-50 rounded">
                      <AlertCircle className="w-4 h-4 text-red-600" />
                      <span className="text-sm">{weakness}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Keywords Analysis */}
            <div className="space-y-4">
              <h4 className="font-semibold">Keyword Analysis</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h5 className="text-sm font-medium text-green-600 mb-2">Matched Keywords</h5>
                  <div className="flex flex-wrap gap-2">
                    {matchResult.matchedKeywords.map((keyword, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h5 className="text-sm font-medium text-red-600 mb-2">Missing Keywords</h5>
                  <div className="flex flex-wrap gap-2">
                    {matchResult.missingKeywords.map((keyword, index) => (
                      <Badge key={index} variant="outline" className="text-xs text-red-600">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Suggestions */}
            <div className="space-y-3">
              <h4 className="font-semibold">AI Recommendations</h4>
              <div className="space-y-3">
                {matchResult.suggestions.map((suggestion, index) => (
                  <div key={index} className="border rounded-lg p-3">
                    <div className="flex items-start gap-3">
                      <Zap className="w-4 h-4 text-blue-600 mt-0.5" />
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
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Market Insights */}
            {(matchResult.salaryRange || matchResult.marketDemand) && (
              <div className="border-t pt-4">
                <h4 className="font-semibold mb-3">Market Insights</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {matchResult.salaryRange && (
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <Award className="w-4 h-4 text-blue-600" />
                        <span className="font-medium text-sm">Salary Range</span>
                      </div>
                      <p className="text-sm text-gray-700">{matchResult.salaryRange}</p>
                    </div>
                  )}
                  
                  {matchResult.marketDemand && (
                    <div className="p-3 bg-green-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <TrendingUp className="w-4 h-4 text-green-600" />
                        <span className="font-medium text-sm">Market Demand</span>
                      </div>
                      <p className="text-sm text-gray-700">{matchResult.marketDemand}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* AI Features */}
      <Card>
        <CardContent className="p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Brain className="w-4 h-4" />
            AI Analysis Features
          </h4>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              OpenAI-powered job compatibility analysis
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Keyword matching and gap analysis
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Skill and experience alignment scoring
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Personalized improvement suggestions
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Market insights and salary trends
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Culture fit assessment
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JobMatcherEnhanced; 