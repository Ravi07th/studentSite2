import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart3, 
  TrendingUp, 
  FileText, 
  Clock,
  Target,
  CheckCircle,
  AlertCircle,
  Info
} from 'lucide-react';
import { ResumeData } from '../ResumeBuilderApp';

interface ResumeAnalyticsProps {
  resumeData: ResumeData;
  onCompletionChange: (percentage: number) => void;
}

interface AnalyticsData {
  completion: number;
  wordCount: number;
  sections: {
    personal: boolean;
    summary: boolean;
    experience: boolean;
    education: boolean;
    skills: boolean;
    projects: boolean;
    certifications: boolean;
  };
  metrics: {
    experienceCount: number;
    educationCount: number;
    skillCategories: number;
    projectCount: number;
    certificationCount: number;
  };
  readability: {
    score: number;
    avgWordsPerSentence: number;
    complexWords: number;
  };
}

const ResumeAnalytics: React.FC<ResumeAnalyticsProps> = ({ 
  resumeData, 
  onCompletionChange 
}) => {
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    completion: 0,
    wordCount: 0,
    sections: {
      personal: false,
      summary: false,
      experience: false,
      education: false,
      skills: false,
      projects: false,
      certifications: false
    },
    metrics: {
      experienceCount: 0,
      educationCount: 0,
      skillCategories: 0,
      projectCount: 0,
      certificationCount: 0
    },
    readability: {
      score: 0,
      avgWordsPerSentence: 0,
      complexWords: 0
    }
  });

  useEffect(() => {
    calculateAnalytics();
  }, [resumeData]);

  const calculateAnalytics = () => {
    // Calculate completion
    const sections = [
      !!resumeData.personalInfo.name,
      !!resumeData.summary,
      resumeData.experience.length > 0,
      resumeData.education.length > 0,
      resumeData.skills.length > 0,
      resumeData.projects.length > 0,
      resumeData.certifications.length > 0
    ];
    const completion = Math.round((sections.filter(Boolean).length / sections.length) * 100);

    // Calculate word count
    const allText = JSON.stringify(resumeData);
    const wordCount = allText.split(' ').length;

    // Calculate readability
    let readabilityScore = 100;
    let avgWordsPerSentence = 0;
    let complexWords = 0;

    if (resumeData.summary) {
      const sentences = resumeData.summary.split(/[.!?]+/).length;
      const words = resumeData.summary.split(' ').length;
      avgWordsPerSentence = words / sentences;
      
      if (avgWordsPerSentence > 20) {
        readabilityScore -= 20;
      }
      if (avgWordsPerSentence > 25) {
        readabilityScore -= 20;
      }
    }

    const newAnalytics: AnalyticsData = {
      completion,
      wordCount,
      sections: {
        personal: !!resumeData.personalInfo.name,
        summary: !!resumeData.summary,
        experience: resumeData.experience.length > 0,
        education: resumeData.education.length > 0,
        skills: resumeData.skills.length > 0,
        projects: resumeData.projects.length > 0,
        certifications: resumeData.certifications.length > 0
      },
      metrics: {
        experienceCount: resumeData.experience.length,
        educationCount: resumeData.education.length,
        skillCategories: resumeData.skills.length,
        projectCount: resumeData.projects.length,
        certificationCount: resumeData.certifications.length
      },
      readability: {
        score: Math.max(0, readabilityScore),
        avgWordsPerSentence,
        complexWords
      }
    };

    setAnalytics(newAnalytics);
    onCompletionChange(completion);
  };

  const getCompletionColor = (completion: number) => {
    if (completion >= 80) return 'text-green-600';
    if (completion >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getReadabilityColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Resume Analytics
        </h3>
        <Badge variant="secondary" className="flex items-center gap-1">
          <TrendingUp className="w-3 h-3" />
          Real-time
        </Badge>
      </div>

      {/* Completion Overview */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium">Resume Completion</span>
            <span className={`text-lg font-bold ${getCompletionColor(analytics.completion)}`}>
              {analytics.completion}%
            </span>
          </div>
          <Progress value={analytics.completion} className="h-2" />
          <div className="mt-2 text-xs text-gray-600">
            {analytics.completion >= 80 ? 'Excellent - Your resume is well-structured!' :
             analytics.completion >= 60 ? 'Good - Add more sections to improve' :
             'Needs work - Complete missing sections'}
          </div>
        </CardContent>
      </Card>

      {/* Section Status */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Section Status
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {Object.entries(analytics.sections).map(([section, completed]) => (
            <div key={section} className="flex items-center justify-between">
              <span className="text-sm capitalize">{section}</span>
              {completed ? (
                <CheckCircle className="w-4 h-4 text-green-600" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600" />
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-3 text-center">
            <div className="text-2xl font-bold text-blue-600">{analytics.metrics.experienceCount}</div>
            <div className="text-xs text-gray-600">Experience</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <div className="text-2xl font-bold text-green-600">{analytics.metrics.educationCount}</div>
            <div className="text-xs text-gray-600">Education</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <div className="text-2xl font-bold text-purple-600">{analytics.metrics.skillCategories}</div>
            <div className="text-xs text-gray-600">Skill Categories</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <div className="text-2xl font-bold text-orange-600">{analytics.metrics.projectCount}</div>
            <div className="text-xs text-gray-600">Projects</div>
          </CardContent>
        </Card>
      </div>

      {/* Readability Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Target className="w-4 h-4" />
            Readability Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">Readability Score</span>
            <span className={`font-bold ${getReadabilityColor(analytics.readability.score)}`}>
              {analytics.readability.score}%
            </span>
          </div>
          <Progress value={analytics.readability.score} className="h-2" />
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Avg. Words/Sentence:</span>
              <span className="ml-2 font-medium">
                {analytics.readability.avgWordsPerSentence.toFixed(1)}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Word Count:</span>
              <span className="ml-2 font-medium">{analytics.wordCount}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardContent className="p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Info className="w-4 h-4" />
            Recommendations
          </h4>
          <div className="space-y-2 text-sm text-gray-600">
            {!analytics.sections.personal && (
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600" />
                Add your personal information
              </div>
            )}
            {!analytics.sections.summary && (
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600" />
                Write a professional summary
              </div>
            )}
            {analytics.metrics.experienceCount === 0 && (
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600" />
                Add work experience
              </div>
            )}
            {analytics.metrics.educationCount === 0 && (
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-yellow-600" />
                Include education details
              </div>
            )}
            {analytics.metrics.skillCategories === 0 && (
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-yellow-600" />
                Add relevant skills
              </div>
            )}
            {analytics.readability.score < 80 && (
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-yellow-600" />
                Improve readability with shorter sentences
              </div>
            )}
            {analytics.completion >= 80 && (
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Great job! Your resume is well-structured
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-2 text-xs">
        <div className="bg-gray-50 p-2 rounded text-center">
          <div className="font-medium">{analytics.wordCount}</div>
          <div className="text-gray-500">Words</div>
        </div>
        <div className="bg-gray-50 p-2 rounded text-center">
          <div className="font-medium">{analytics.metrics.experienceCount + analytics.metrics.educationCount}</div>
          <div className="text-gray-500">Entries</div>
        </div>
        <div className="bg-gray-50 p-2 rounded text-center">
          <div className="font-medium">{analytics.readability.avgWordsPerSentence.toFixed(1)}</div>
          <div className="text-gray-500">Avg. Length</div>
        </div>
      </div>
    </div>
  );
};

export default ResumeAnalytics; 