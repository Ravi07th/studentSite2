import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle, 
  AlertCircle, 
  XCircle, 
  TrendingUp,
  Target,
  FileText,
  Search,
  Zap
} from 'lucide-react';
import { ResumeData } from '../ResumeBuilderApp';

interface ATSAnalyzerProps {
  resumeData: ResumeData;
  onScoreChange: (score: number) => void;
}

interface ATSIssue {
  type: 'error' | 'warning' | 'info';
  message: string;
  suggestion: string;
}

const ATSAnalyzer: React.FC<ATSAnalyzerProps> = ({ resumeData, onScoreChange }) => {
  const [atsScore, setAtsScore] = useState(85);
  const [issues, setIssues] = useState<ATSIssue[]>([]);
  const [keywordMatch, setKeywordMatch] = useState(0);
  const [formattingScore, setFormattingScore] = useState(0);
  const [readabilityScore, setReadabilityScore] = useState(0);

  // Common job keywords for different roles
  const commonKeywords = {
    'software-developer': [
      'JavaScript', 'Python', 'React', 'Node.js', 'Git', 'API', 'REST', 'SQL', 'AWS', 'Docker',
      'TypeScript', 'Angular', 'Vue.js', 'MongoDB', 'PostgreSQL', 'Kubernetes', 'CI/CD'
    ],
    'data-scientist': [
      'Python', 'R', 'SQL', 'Machine Learning', 'Data Analysis', 'Pandas', 'NumPy', 'Scikit-learn',
      'TensorFlow', 'PyTorch', 'Tableau', 'Power BI', 'Statistics', 'A/B Testing'
    ],
    'product-manager': [
      'Product Strategy', 'Agile', 'Scrum', 'User Research', 'Market Analysis', 'Roadmap',
      'Stakeholder Management', 'A/B Testing', 'Analytics', 'User Experience'
    ],
    'marketing': [
      'Digital Marketing', 'SEO', 'SEM', 'Social Media', 'Content Marketing', 'Email Marketing',
      'Google Analytics', 'Facebook Ads', 'Google Ads', 'Marketing Automation'
    ]
  };

  useEffect(() => {
    analyzeResume();
  }, [resumeData]);

  const analyzeResume = () => {
    const newIssues: ATSIssue[] = [];
    let score = 100;

    // Check personal information
    if (!resumeData.personalInfo.name) {
      newIssues.push({
        type: 'error',
        message: 'Missing name',
        suggestion: 'Add your full name at the top of your resume'
      });
      score -= 10;
    }

    if (!resumeData.personalInfo.email) {
      newIssues.push({
        type: 'error',
        message: 'Missing email',
        suggestion: 'Include a professional email address'
      });
      score -= 10;
    }

    if (!resumeData.personalInfo.phone) {
      newIssues.push({
        type: 'warning',
        message: 'Missing phone number',
        suggestion: 'Add your phone number for better contact options'
      });
      score -= 5;
    }

    // Check summary
    if (!resumeData.summary) {
      newIssues.push({
        type: 'warning',
        message: 'Missing professional summary',
        suggestion: 'Add a compelling summary to grab attention'
      });
      score -= 5;
    } else if (resumeData.summary.length < 50) {
      newIssues.push({
        type: 'warning',
        message: 'Summary too short',
        suggestion: 'Expand your summary to 2-3 sentences'
      });
      score -= 3;
    }

    // Check experience
    if (resumeData.experience.length === 0) {
      newIssues.push({
        type: 'error',
        message: 'No work experience listed',
        suggestion: 'Add your work experience with detailed descriptions'
      });
      score -= 15;
    } else {
      resumeData.experience.forEach((exp, index) => {
        if (!exp.position) {
          newIssues.push({
            type: 'error',
            message: `Missing job title for experience ${index + 1}`,
            suggestion: 'Add your job title'
          });
          score -= 5;
        }
        if (!exp.company) {
          newIssues.push({
            type: 'error',
            message: `Missing company name for experience ${index + 1}`,
            suggestion: 'Add the company name'
          });
          score -= 5;
        }
        if (exp.description.length === 0 || exp.description[0] === '') {
          newIssues.push({
            type: 'warning',
            message: `Missing job descriptions for experience ${index + 1}`,
            suggestion: 'Add detailed descriptions of your responsibilities and achievements'
          });
          score -= 3;
        }
      });
    }

    // Check education
    if (resumeData.education.length === 0) {
      newIssues.push({
        type: 'warning',
        message: 'No education listed',
        suggestion: 'Add your educational background'
      });
      score -= 5;
    }

    // Check skills
    if (resumeData.skills.length === 0) {
      newIssues.push({
        type: 'warning',
        message: 'No skills listed',
        suggestion: 'Add relevant skills for your target position'
      });
      score -= 5;
    }

    // Calculate keyword match
    const allText = JSON.stringify(resumeData).toLowerCase();
    const keywords = Object.values(commonKeywords).flat();
    const matchedKeywords = keywords.filter(keyword => 
      allText.includes(keyword.toLowerCase())
    );
    const keywordMatchPercentage = (matchedKeywords.length / keywords.length) * 100;
    setKeywordMatch(Math.round(keywordMatchPercentage));

    // Calculate formatting score
    let formattingScore = 100;
    if (resumeData.personalInfo.name && resumeData.personalInfo.name.length > 50) {
      formattingScore -= 10;
    }
    if (resumeData.summary && resumeData.summary.length > 500) {
      formattingScore -= 10;
    }
    setFormattingScore(formattingScore);

    // Calculate readability score
    let readabilityScore = 100;
    if (resumeData.summary) {
      const sentences = resumeData.summary.split(/[.!?]+/).length;
      const words = resumeData.summary.split(' ').length;
      const avgWordsPerSentence = words / sentences;
      if (avgWordsPerSentence > 20) {
        readabilityScore -= 20;
      }
    }
    setReadabilityScore(readabilityScore);

    // Ensure score doesn't go below 0
    score = Math.max(0, score);
    setAtsScore(score);
    setIssues(newIssues);
    onScoreChange(score);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBadgeVariant = (score: number) => {
    if (score >= 80) return 'default';
    if (score >= 60) return 'secondary';
    return 'destructive';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Target className="w-5 h-5" />
          ATS Analysis
        </h3>
        <Badge variant={getScoreBadgeVariant(atsScore)} className="flex items-center gap-1">
          <TrendingUp className="w-3 h-3" />
          {atsScore}% Score
        </Badge>
      </div>

      {/* Overall Score */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium">Overall ATS Score</span>
            <span className={`text-lg font-bold ${getScoreColor(atsScore)}`}>
              {atsScore}%
            </span>
          </div>
          <Progress value={atsScore} className="h-2" />
          <div className="mt-2 text-xs text-gray-600">
            {atsScore >= 80 ? 'Excellent - Your resume is ATS-optimized!' :
             atsScore >= 60 ? 'Good - Some improvements needed' :
             'Needs improvement - Review the issues below'}
          </div>
        </CardContent>
      </Card>

      {/* Detailed Scores */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-3 text-center">
            <div className="text-2xl font-bold text-blue-600">{keywordMatch}%</div>
            <div className="text-xs text-gray-600">Keyword Match</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <div className="text-2xl font-bold text-green-600">{formattingScore}%</div>
            <div className="text-xs text-gray-600">Formatting</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <div className="text-2xl font-bold text-purple-600">{readabilityScore}%</div>
            <div className="text-xs text-gray-600">Readability</div>
          </CardContent>
        </Card>
      </div>

      {/* Issues */}
      {issues.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Issues Found ({issues.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {issues.map((issue, index) => (
              <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="mt-1">
                  {issue.type === 'error' && <XCircle className="w-4 h-4 text-red-600" />}
                  {issue.type === 'warning' && <AlertCircle className="w-4 h-4 text-yellow-600" />}
                  {issue.type === 'info' && <CheckCircle className="w-4 h-4 text-blue-600" />}
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">{issue.message}</div>
                  <div className="text-xs text-gray-600 mt-1">{issue.suggestion}</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Quick Fixes */}
      <Card>
        <CardContent className="p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Quick Fixes
          </h4>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Use standard section headings
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Include relevant keywords
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Use bullet points for descriptions
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Keep formatting simple
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Use reverse chronological order
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="space-y-2">
        <Button variant="outline" className="w-full" size="sm">
          <Search className="w-4 h-4 mr-2" />
          Analyze Keywords
        </Button>
        <Button variant="outline" className="w-full" size="sm">
          <FileText className="w-4 h-4 mr-2" />
          Generate Report
        </Button>
      </div>
    </div>
  );
};

export default ATSAnalyzer; 