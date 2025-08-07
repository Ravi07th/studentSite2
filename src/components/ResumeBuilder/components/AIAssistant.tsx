import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Sparkles, 
  MessageSquare, 
  Lightbulb, 
  Wand2,
  Copy,
  CheckCircle,
  ArrowRight,
  Brain,
  Target,
  TrendingUp
} from 'lucide-react';
import { ResumeData } from '../ResumeBuilderApp';

interface AIAssistantProps {
  resumeData: ResumeData;
  onDataChange: (data: Partial<ResumeData>) => void;
}

interface AISuggestion {
  id: string;
  type: 'summary' | 'experience' | 'skills' | 'keywords';
  title: string;
  description: string;
  suggestion: string;
  applied: boolean;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ resumeData, onDataChange }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [userPrompt, setUserPrompt] = useState('');
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([
    {
      id: '1',
      type: 'summary',
      title: 'Professional Summary',
      description: 'Generate a compelling professional summary',
      suggestion: 'Experienced software developer with 3+ years of expertise in full-stack development, specializing in React, Node.js, and cloud technologies. Proven track record of delivering scalable solutions and leading development teams.',
      applied: false
    },
    {
      id: '2',
      type: 'experience',
      title: 'Experience Enhancement',
      description: 'Improve job descriptions with action verbs',
      suggestion: '• Developed and maintained 5+ web applications using React and Node.js\n• Led a team of 3 developers to deliver projects 20% ahead of schedule\n• Implemented CI/CD pipelines reducing deployment time by 40%',
      applied: false
    },
    {
      id: '3',
      type: 'skills',
      title: 'Skill Recommendations',
      description: 'Add relevant skills for your target role',
      suggestion: 'Programming Languages: JavaScript, Python, TypeScript\nFrameworks: React, Node.js, Express\nTools: Git, Docker, AWS\nDatabases: MongoDB, PostgreSQL',
      applied: false
    },
    {
      id: '4',
      type: 'keywords',
      title: 'Keyword Optimization',
      description: 'Include industry-specific keywords',
      suggestion: 'Add keywords: Agile, Scrum, REST API, Microservices, Kubernetes, Machine Learning',
      applied: false
    }
  ]);

  const [chatHistory, setChatHistory] = useState([
    {
      id: '1',
      type: 'ai',
      message: 'Hello! I\'m your AI resume assistant. I can help you improve your resume with suggestions for content, keywords, and formatting. What would you like to work on?',
      timestamp: new Date()
    }
  ]);

  const generateSuggestion = async (type: string) => {
    setIsGenerating(true);
    // Simulate AI processing
    setTimeout(() => {
      const newSuggestion: AISuggestion = {
        id: Date.now().toString(),
        type: type as any,
        title: `${type.charAt(0).toUpperCase() + type.slice(1)} Improvement`,
        description: `AI-generated ${type} enhancement`,
        suggestion: `This is an AI-generated suggestion for improving your ${type}. It includes industry best practices and keyword optimization.`,
        applied: false
      };
      setSuggestions(prev => [...prev, newSuggestion]);
      setIsGenerating(false);
    }, 2000);
  };

  const applySuggestion = (suggestion: AISuggestion) => {
    if (suggestion.type === 'summary') {
      onDataChange({ summary: suggestion.suggestion });
    } else if (suggestion.type === 'experience' && resumeData.experience.length > 0) {
      const updatedExperience = [...resumeData.experience];
      updatedExperience[0] = {
        ...updatedExperience[0],
        description: suggestion.suggestion.split('\n').filter(line => line.trim())
      };
      onDataChange({ experience: updatedExperience });
    } else if (suggestion.type === 'skills') {
      const newSkills = [
        {
          category: 'Technical Skills',
          skills: suggestion.suggestion.split('\n').map(skill => skill.split(':')[1]?.trim() || skill.trim()).filter(Boolean)
        }
      ];
      onDataChange({ skills: newSkills });
    }

    setSuggestions(prev => 
      prev.map(s => s.id === suggestion.id ? { ...s, applied: true } : s)
    );
  };

  const sendMessage = () => {
    if (!userPrompt.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      type: 'user' as const,
      message: userPrompt,
      timestamp: new Date()
    };

    setChatHistory(prev => [...prev, userMessage]);
    setUserPrompt('');

    // Simulate AI response
    setTimeout(() => {
      const aiResponse = {
        id: (Date.now() + 1).toString(),
        type: 'ai' as const,
        message: `I understand you're asking about "${userMessage.message}". Here are some suggestions to improve your resume:`,
        timestamp: new Date()
      };
      setChatHistory(prev => [...prev, aiResponse]);
    }, 1000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          AI Assistant
        </h3>
        <Badge variant="secondary" className="flex items-center gap-1">
          <Brain className="w-3 h-3" />
          AI Powered
        </Badge>
      </div>

      {/* AI Suggestions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Lightbulb className="w-4 h-4" />
            Smart Suggestions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {suggestions.map((suggestion) => (
            <div key={suggestion.id} className="border rounded-lg p-3">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h4 className="font-medium text-sm">{suggestion.title}</h4>
                  <p className="text-xs text-gray-600">{suggestion.description}</p>
                </div>
                {suggestion.applied && (
                  <CheckCircle className="w-4 h-4 text-green-600" />
                )}
              </div>
              <div className="bg-gray-50 p-2 rounded text-sm mb-2">
                {suggestion.suggestion}
              </div>
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  onClick={() => applySuggestion(suggestion)}
                  disabled={suggestion.applied}
                >
                  <Wand2 className="w-3 h-3 mr-1" />
                  Apply
                </Button>
                <Button variant="outline" size="sm">
                  <Copy className="w-3 h-3 mr-1" />
                  Copy
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardContent className="p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Target className="w-4 h-4" />
            Quick Actions
          </h4>
          <div className="grid grid-cols-2 gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => generateSuggestion('summary')}
              disabled={isGenerating}
            >
              <Sparkles className="w-3 h-3 mr-1" />
              Improve Summary
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => generateSuggestion('experience')}
              disabled={isGenerating}
            >
              <TrendingUp className="w-3 h-3 mr-1" />
              Enhance Experience
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => generateSuggestion('skills')}
              disabled={isGenerating}
            >
              <Brain className="w-3 h-3 mr-1" />
              Suggest Skills
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => generateSuggestion('keywords')}
              disabled={isGenerating}
            >
              <Target className="w-3 h-3 mr-1" />
              Add Keywords
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* AI Chat */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            AI Chat Assistant
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Chat History */}
          <div className="max-h-40 overflow-y-auto space-y-2">
            {chatHistory.map((message) => (
              <div 
                key={message.id} 
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div 
                  className={`max-w-xs p-2 rounded-lg text-sm ${
                    message.type === 'user' 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  {message.message}
                </div>
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="flex gap-2">
            <Input
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
              placeholder="Ask AI for help with your resume..."
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            />
            <Button onClick={sendMessage} size="sm">
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* AI Features */}
      <Card>
        <CardContent className="p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            AI Features
          </h4>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Content optimization
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Keyword suggestions
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Grammar and style improvements
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Industry-specific recommendations
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              ATS optimization tips
            </div>
          </div>
        </CardContent>
      </Card>

      {isGenerating && (
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          <p className="text-sm text-gray-600 mt-2">AI is generating suggestions...</p>
        </div>
      )}
    </div>
  );
};

export default AIAssistant; 