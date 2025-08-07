import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Palette, 
  CheckCircle, 
  TrendingUp,
  Star,
  Zap
} from 'lucide-react';

interface TemplateSelectorProps {
  selectedTemplate: string;
  onTemplateSelect: (template: string) => void;
}

const templates = [
  {
    id: 'modern',
    name: 'Modern',
    description: 'Clean and professional with blue accents',
    features: ['ATS Optimized', 'Professional', 'Clean Design'],
    popular: true,
    preview: '/api/templates/modern-preview.png'
  },
  {
    id: 'classic',
    name: 'Classic',
    description: 'Traditional format with strong typography',
    features: ['Traditional', 'Formal', 'Widely Accepted'],
    popular: false,
    preview: '/api/templates/classic-preview.png'
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Simple and elegant with focus on content',
    features: ['Minimalist', 'Elegant', 'Content-Focused'],
    popular: false,
    preview: '/api/templates/minimal-preview.png'
  },
  {
    id: 'creative',
    name: 'Creative',
    description: 'Modern design with creative elements',
    features: ['Creative', 'Modern', 'Stand Out'],
    popular: false,
    preview: '/api/templates/creative-preview.png'
  },
  {
    id: 'executive',
    name: 'Executive',
    description: 'Premium design for senior positions',
    features: ['Premium', 'Executive', 'High-End'],
    popular: false,
    preview: '/api/templates/executive-preview.png'
  },
  {
    id: 'startup',
    name: 'Startup',
    description: 'Dynamic design for tech and startup roles',
    features: ['Dynamic', 'Tech-Focused', 'Innovative'],
    popular: false,
    preview: '/api/templates/startup-preview.png'
  }
];

const TemplateSelector: React.FC<TemplateSelectorProps> = ({ 
  selectedTemplate, 
  onTemplateSelect 
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Palette className="w-5 h-5" />
          Choose Template
        </h3>
        <Badge variant="secondary" className="flex items-center gap-1">
          <TrendingUp className="w-3 h-3" />
          ATS Optimized
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {templates.map((template) => (
          <Card 
            key={template.id}
            className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
              selectedTemplate === template.id 
                ? 'ring-2 ring-blue-500 bg-blue-50' 
                : 'hover:bg-gray-50'
            }`}
            onClick={() => onTemplateSelect(template.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-semibold text-gray-900">{template.name}</h4>
                    {template.popular && (
                      <Badge variant="default" className="text-xs">
                        <Star className="w-3 h-3 mr-1" />
                        Popular
                      </Badge>
                    )}
                    {selectedTemplate === template.id && (
                      <CheckCircle className="w-5 h-5 text-blue-600" />
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{template.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {template.features.map((feature, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="ml-4">
                  <div className="w-16 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded border-2 border-gray-300 flex items-center justify-center">
                    <span className="text-xs text-gray-500 font-medium">Preview</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Template Features */}
      <Card className="mt-6">
        <CardContent className="p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Template Features
          </h4>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              ATS-friendly formatting
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Professional typography
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Mobile-responsive design
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Print-ready PDF export
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Customizable sections
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="space-y-2">
        <Button 
          variant="outline" 
          className="w-full"
          onClick={() => onTemplateSelect('modern')}
        >
          <TrendingUp className="w-4 h-4 mr-2" />
          Use Most Popular
        </Button>
        <Button 
          variant="outline" 
          className="w-full"
          onClick={() => onTemplateSelect('classic')}
        >
          <CheckCircle className="w-4 h-4 mr-2" />
          Use Traditional
        </Button>
      </div>
    </div>
  );
};

export default TemplateSelector; 