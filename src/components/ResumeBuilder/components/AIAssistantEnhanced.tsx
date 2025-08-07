import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  MessageSquare, 
  Send, 
  Sparkles, 
  Brain, 
  Lightbulb,
  TrendingUp,
  Target,
  Zap,
  Loader2,
  CheckCircle,
  AlertCircle,
  Star
} from 'lucide-react';
import { ResumeData } from '../ResumeBuilderApp';

interface AIAssistantEnhancedProps {
  resumeData: ResumeData;
  onDataChange: (data: Partial<ResumeData>) => void;
}

interface AIMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestions?: AISuggestion[];
}

interface AISuggestion {
  type: 'improvement' | 'optimization' | 'content' | 'format';
  title: string;
  description: string;
  action: string;
  impact: 'high' | 'medium' | 'low';
  category: string;
}

const AIAssistantEnhanced: React.FC<AIAssistantEnhancedProps> = ({ 
  resumeData, 
  onDataChange 
}) => {
  const [messages, setMessages] = useState<AIMessage[]>([
    {
      id: '1',
      type: 'assistant',
      content: 'Hello! I\'m your AI resume assistant powered by OpenAI. I can help you optimize your resume, suggest improvements, and provide industry insights. What would you like to work on today?',
      timestamp: new Date(),
      suggestions: [
        {
          type: 'optimization',
          title: 'ATS Optimization',
          description: 'Let me analyze your resume for ATS compatibility',
          action: 'Analyze ATS score and suggest improvements',
          impact: 'high',
          category: 'ats'
        },
        {
          type: 'improvement',
          title: 'Content Enhancement',
          description: 'Improve your resume content and descriptions',
          action: 'Enhance bullet points and achievements',
          impact: 'high',
          category: 'content'
        },
        {
          type: 'content',
          title: 'Industry Insights',
          description: 'Get current market trends and salary insights',
          action: 'Provide industry-specific recommendations',
          impact: 'medium',
          category: 'insights'
        }
      ]
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // OpenAI API Configuration
  const OPENAI_API_KEY = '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';
  const OPENAI_API_URL = 'https://api.openai.com/v1';

  const sendMessage = async (content: string) => {
    if (!content.trim()) return;

    const userMessage: AIMessage = {
      id: Date.now().toString(),
      type: 'user',
      content,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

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
              content: `You are an expert resume consultant and career advisor with deep knowledge of ATS systems, industry trends, and resume optimization. 

Your role is to help users improve their resumes by:
1. Analyzing their current resume data
2. Providing specific, actionable suggestions
3. Offering industry insights and market trends
4. Helping optimize content for ATS systems
5. Suggesting improvements for different job roles

Current resume data:
${JSON.stringify(resumeData, null, 2)}

Provide helpful, specific advice. When suggesting improvements, be concrete and actionable. Include relevant industry insights and market trends when appropriate.`
            },
            {
              role: 'user',
              content: content
            }
          ],
          max_tokens: 1000,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const assistantMessage: AIMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: data.choices[0].message.content,
        timestamp: new Date(),
        suggestions: generateSuggestions(data.choices[0].message.content)
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: AIMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const generateSuggestions = (content: string): AISuggestion[] => {
    const suggestions: AISuggestion[] = [];
    
    // Analyze content for potential suggestions
    if (content.toLowerCase().includes('ats') || content.toLowerCase().includes('keyword')) {
      suggestions.push({
        type: 'optimization',
        title: 'Keyword Optimization',
        description: 'Optimize your resume with relevant keywords',
        action: 'Add industry-specific keywords to improve ATS score',
        impact: 'high',
        category: 'ats'
      });
    }

    if (content.toLowerCase().includes('experience') || content.toLowerCase().includes('achievement')) {
      suggestions.push({
        type: 'improvement',
        title: 'Achievement Quantification',
        description: 'Add specific metrics and achievements',
        action: 'Quantify your achievements with numbers and percentages',
        impact: 'high',
        category: 'content'
      });
    }

    if (content.toLowerCase().includes('skill') || content.toLowerCase().includes('technology')) {
      suggestions.push({
        type: 'content',
        title: 'Skill Enhancement',
        description: 'Update your skills section with current technologies',
        action: 'Add trending skills and technologies to your resume',
        impact: 'medium',
        category: 'skills'
      });
    }

    return suggestions;
  };

  const handleSuggestionClick = (suggestion: AISuggestion) => {
    const prompt = `Please help me with: ${suggestion.action}. ${suggestion.description}`;
    sendMessage(prompt);
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-600 bg-red-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-blue-600 bg-blue-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case 'optimization': return <Target className="w-4 h-4" />;
      case 'improvement': return <TrendingUp className="w-4 h-4" />;
      case 'content': return <Lightbulb className="w-4 h-4" />;
      case 'format': return <Zap className="w-4 h-4" />;
      default: return <Sparkles className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Brain className="w-5 h-5" />
          AI Resume Assistant
        </h3>
        <Badge variant="secondary" className="flex items-center gap-1">
          <Sparkles className="w-3 h-3" />
          OpenAI Powered
        </Badge>
      </div>

      {/* Chat Interface */}
      <Card className="h-96">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            AI Assistant Chat
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 h-full flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 mb-4">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs lg:max-w-md p-3 rounded-lg ${
                  message.type === 'user' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-900'
                }`}>
                  <p className="text-sm">{message.content}</p>
                  
                  {/* Suggestions */}
                  {message.suggestions && message.suggestions.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {message.suggestions.map((suggestion, index) => (
                        <div 
                          key={index}
                          className="p-2 rounded border cursor-pointer hover:bg-gray-50 transition-colors"
                          onClick={() => handleSuggestionClick(suggestion)}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            {getSuggestionIcon(suggestion.type)}
                            <span className="text-xs font-medium">{suggestion.title}</span>
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${getImpactColor(suggestion.impact)}`}
                            >
                              {suggestion.impact} impact
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-600">{suggestion.description}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 p-3 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm text-gray-600">AI is thinking...</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="flex gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask me anything about your resume..."
              onKeyPress={(e) => e.key === 'Enter' && sendMessage(inputValue)}
              disabled={isLoading}
            />
            <Button 
              onClick={() => sendMessage(inputValue)}
              disabled={isLoading || !inputValue.trim()}
              size="sm"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardContent className="p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Quick Actions
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Button 
              variant="outline" 
              onClick={() => sendMessage('Analyze my resume for ATS compatibility and suggest improvements')}
              className="justify-start"
            >
              <Target className="w-4 h-4 mr-2" />
              ATS Analysis
            </Button>
            <Button 
              variant="outline" 
              onClick={() => sendMessage('Help me improve my experience descriptions with better action verbs and quantifiable achievements')}
              className="justify-start"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Enhance Experience
            </Button>
            <Button 
              variant="outline" 
              onClick={() => sendMessage('Suggest current skills and technologies I should add to my resume')}
              className="justify-start"
            >
              <Lightbulb className="w-4 h-4 mr-2" />
              Update Skills
            </Button>
            <Button 
              variant="outline" 
              onClick={() => sendMessage('Provide industry insights and salary trends for my field')}
              className="justify-start"
            >
              <Star className="w-4 h-4 mr-2" />
              Industry Insights
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* AI Features */}
      <Card>
        <CardContent className="p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Brain className="w-4 h-4" />
            AI Capabilities
          </h4>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              OpenAI GPT-4 powered conversations
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Real-time resume analysis and suggestions
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Industry-specific insights and trends
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              ATS optimization recommendations
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Content enhancement suggestions
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Skill gap analysis and recommendations
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AIAssistantEnhanced; 