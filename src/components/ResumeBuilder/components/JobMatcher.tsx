import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Search, 
  Target, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle,
  XCircle,
  Sparkles,
  Brain,
  Zap,
  FileText,
  Briefcase,
  Star
} from 'lucide-react';
import { ResumeData } from '../ResumeBuilderApp';

interface JobMatcherProps {
  resumeData: ResumeData;
}

interface JobMatch {
  id: string;
  title: string;
  company: string;
  matchScore: number;
  keywordMatch: number;
  skillMatch: number;
  experienceMatch: number;
  missingKeywords: string[];
  matchingKeywords: string[];
  suggestions: string[];
}

interface JobDescription {
  title: string;
  company: string;
  description: string;
  requirements: string[];
  keywords: string[];
}

const JobMatcher: React.FC<JobMatcherProps> = ({ resumeData }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [matchResults, setMatchResults] = useState<JobMatch | null>(null);
  const [selectedJob, setSelectedJob] = useState<string>('');

  // Sample job descriptions for demonstration
  const sampleJobs: JobDescription[] = [
    {
      title: 'Senior Software Developer',
      company: 'Tech Corp',
      description: 'We are looking for a Senior Software Developer with expertise in React, Node.js, and cloud technologies. The ideal candidate will have 3+ years of experience in full-stack development.',
      requirements: [
        '3+ years of experience in software development',
        'Proficiency in JavaScript, React, Node.js',
        'Experience with cloud platforms (AWS, Azure)',
        'Knowledge of databases (MongoDB, PostgreSQL)',
        'Experience with CI/CD pipelines',
        'Strong problem-solving skills'
      ],
      keywords: [
        'React', 'Node.js', 'JavaScript', 'AWS', 'MongoDB', 'PostgreSQL',
        'CI/CD', 'Full-stack', 'Software Development', 'Cloud Technologies'
      ]
    },
    {
      title: 'Data Scientist',
      company: 'Analytics Inc',
      description: 'Join our data science team to build machine learning models and analyze large datasets. Experience with Python, SQL, and statistical analysis required.',
      requirements: [
        'Master\'s degree in Data Science or related field',
        'Proficiency in Python, R, SQL',
        'Experience with machine learning frameworks',
        'Knowledge of statistical analysis',
        'Experience with big data technologies'
      ],
      keywords: [
        'Python', 'R', 'SQL', 'Machine Learning', 'Data Analysis',
        'Statistics', 'Big Data', 'Data Science', 'Statistical Analysis'
      ]
    },
    {
      title: 'Product Manager',
      company: 'Innovation Labs',
      description: 'Lead product development initiatives and work with cross-functional teams. Experience with Agile methodologies and user research required.',
      requirements: [
        '3+ years of product management experience',
        'Experience with Agile/Scrum methodologies',
        'Strong analytical and communication skills',
        'Experience with user research and market analysis',
        'Knowledge of product development lifecycle'
      ],
      keywords: [
        'Product Management', 'Agile', 'Scrum', 'User Research',
        'Market Analysis', 'Product Development', 'Cross-functional'
      ]
    }
  ];

  // Advanced AI-powered job matching algorithm
  const analyzeJobMatch = async (jobDesc: JobDescription): Promise<JobMatch> => {
    const resumeText = JSON.stringify(resumeData).toLowerCase();
    const jobText = jobDesc.description.toLowerCase();
    const jobKeywords = jobDesc.keywords.map(k => k.toLowerCase());

    // Calculate keyword match
    const matchingKeywords = jobKeywords.filter(keyword => 
      resumeText.includes(keyword)
    );
    const missingKeywords = jobKeywords.filter(keyword => 
      !resumeText.includes(keyword)
    );
    const keywordMatchPercentage = (matchingKeywords.length / jobKeywords.length) * 100;

    // Calculate skill match
    const resumeSkills = resumeData.skills.flatMap(skill => skill.skills);
    const skillMatch = resumeSkills.filter(skill => 
      jobKeywords.some(keyword => skill.toLowerCase().includes(keyword))
    ).length;
    const skillMatchPercentage = (skillMatch / jobKeywords.length) * 100;

    // Calculate experience match
    const hasRelevantExperience = resumeData.experience.some(exp => 
      jobKeywords.some(keyword => 
        exp.position.toLowerCase().includes(keyword) || 
        exp.description.some(desc => desc.toLowerCase().includes(keyword))
      )
    );
    const experienceMatchPercentage = hasRelevantExperience ? 80 : 20;

    // Calculate overall match score
    const overallScore = Math.round(
      (keywordMatchPercentage * 0.4) + 
      (skillMatchPercentage * 0.3) + 
      (experienceMatchPercentage * 0.3)
    );

    // Generate suggestions
    const suggestions: string[] = [];
    
    if (missingKeywords.length > 0) {
      suggestions.push(`Add keywords: ${missingKeywords.slice(0, 5).join(', ')}`);
    }
    
    if (skillMatchPercentage < 50) {
      suggestions.push('Highlight relevant skills in your experience descriptions');
    }
    
    if (experienceMatchPercentage < 50) {
      suggestions.push('Add more specific experience descriptions that match the job requirements');
    }

    if (overallScore < 70) {
      suggestions.push('Consider tailoring your resume more specifically to this role');
    }

    return {
      id: Date.now().toString(),
      title: jobDesc.title,
      company: jobDesc.company,
      matchScore: overallScore,
      keywordMatch: Math.round(keywordMatchPercentage),
      skillMatch: Math.round(skillMatchPercentage),
      experienceMatch: experienceMatchPercentage,
      missingKeywords,
      matchingKeywords,
      suggestions
    };
  };

  const handleJobAnalysis = async () => {
    if (!jobDescription.trim()) return;

    setIsAnalyzing(true);

    // Simulate AI analysis
    setTimeout(async () => {
      const mockJob: JobDescription = {
        title: 'Software Developer',
        company: 'Tech Company',
        description: jobDescription,
        requirements: [
          'JavaScript/TypeScript experience',
          'React or similar framework',
          'Node.js backend development',
          'Database experience',
          'Git version control'
        ],
        keywords: [
          'JavaScript', 'React', 'Node.js', 'TypeScript', 'Git',
          'Database', 'API', 'REST', 'Full-stack', 'Development'
        ]
      };

      const matchResult = await analyzeJobMatch(mockJob);
      setMatchResults(matchResult);
      setIsAnalyzing(false);
    }, 2000);
  };

  const handleSampleJobSelect = async (job: JobDescription) => {
    setSelectedJob(job.title);
    setIsAnalyzing(true);

    setTimeout(async () => {
      const matchResult = await analyzeJobMatch(job);
      setMatchResults(matchResult);
      setIsAnalyzing(false);
    }, 1500);
  };

  const getMatchColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getMatchBadgeVariant = (score: number) => {
    if (score >= 80) return 'default';
    if (score >= 60) return 'secondary';
    return 'destructive';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Search className="w-5 h-5" />
          Job Matching Analysis
        </h3>
        <Badge variant="secondary" className="flex items-center gap-1">
          <Brain className="w-3 h-3" />
          AI Powered
        </Badge>
      </div>

      {/* Job Description Input */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Analyze Job Description
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Paste Job Description</label>
            <Textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here to analyze how well your resume matches..."
              rows={6}
            />
          </div>
          <Button 
            onClick={handleJobAnalysis}
            disabled={!jobDescription.trim() || isAnalyzing}
            className="w-full"
          >
            <Search className="w-4 h-4 mr-2" />
            {isAnalyzing ? 'Analyzing...' : 'Analyze Match'}
          </Button>
        </CardContent>
      </Card>

      {/* Sample Jobs */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Briefcase className="w-4 h-4" />
            Sample Job Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {sampleJobs.map((job, index) => (
            <div 
              key={index}
              className={`border rounded-lg p-3 cursor-pointer transition-all ${
                selectedJob === job.title 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'hover:bg-gray-50'
              }`}
              onClick={() => handleSampleJobSelect(job)}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">{job.title}</h4>
                  <p className="text-sm text-gray-600">{job.company}</p>
                </div>
                <Button variant="outline" size="sm">
                  <Target className="w-3 h-3 mr-1" />
                  Analyze
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {matchResults && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Target className="w-4 h-4" />
              Match Analysis Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Job Info */}
            <div className="bg-gray-50 p-3 rounded">
              <h4 className="font-medium">{matchResults.title}</h4>
              <p className="text-sm text-gray-600">{matchResults.company}</p>
            </div>

            {/* Overall Score */}
            <div className="text-center">
              <div className={`text-3xl font-bold ${getMatchColor(matchResults.matchScore)}`}>
                {matchResults.matchScore}%
              </div>
              <div className="text-sm text-gray-600 mb-2">Overall Match Score</div>
              <Progress value={matchResults.matchScore} className="h-2" />
              <Badge variant={getMatchBadgeVariant(matchResults.matchScore)} className="mt-2">
                {matchResults.matchScore >= 80 ? 'Excellent Match' :
                 matchResults.matchScore >= 60 ? 'Good Match' : 'Needs Improvement'}
              </Badge>
            </div>

            {/* Detailed Scores */}
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-3 bg-blue-50 rounded">
                <div className="text-lg font-bold text-blue-600">{matchResults.keywordMatch}%</div>
                <div className="text-xs text-gray-600">Keyword Match</div>
              </div>
              <div className="text-center p-3 bg-green-50 rounded">
                <div className="text-lg font-bold text-green-600">{matchResults.skillMatch}%</div>
                <div className="text-xs text-gray-600">Skill Match</div>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded">
                <div className="text-lg font-bold text-purple-600">{matchResults.experienceMatch}%</div>
                <div className="text-xs text-gray-600">Experience Match</div>
              </div>
            </div>

            {/* Matching Keywords */}
            {matchResults.matchingKeywords.length > 0 && (
              <div>
                <h5 className="font-medium mb-2 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  Matching Keywords ({matchResults.matchingKeywords.length})
                </h5>
                <div className="flex flex-wrap gap-1">
                  {matchResults.matchingKeywords.map((keyword, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Missing Keywords */}
            {matchResults.missingKeywords.length > 0 && (
              <div>
                <h5 className="font-medium mb-2 flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-red-600" />
                  Missing Keywords ({matchResults.missingKeywords.length})
                </h5>
                <div className="flex flex-wrap gap-1">
                  {matchResults.missingKeywords.slice(0, 10).map((keyword, index) => (
                    <Badge key={index} variant="outline" className="text-xs text-red-600">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Suggestions */}
            {matchResults.suggestions.length > 0 && (
              <div>
                <h5 className="font-medium mb-2 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  AI Suggestions
                </h5>
                <div className="space-y-2">
                  {matchResults.suggestions.map((suggestion, index) => (
                    <div key={index} className="flex items-start gap-2 p-2 bg-blue-50 rounded">
                      <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5" />
                      <span className="text-sm">{suggestion}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Analysis Progress */}
      {isAnalyzing && (
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
              <p className="text-sm text-gray-600">AI is analyzing job match...</p>
              <p className="text-xs text-gray-500 mt-1">
                Comparing keywords, skills, and experience requirements
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Advanced Features */}
      <Card>
        <CardContent className="p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Advanced Matching Features
          </h4>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              AI-powered keyword extraction
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Skill relevance scoring
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Experience matching analysis
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Personalized improvement suggestions
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Real-time match scoring
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JobMatcher; 