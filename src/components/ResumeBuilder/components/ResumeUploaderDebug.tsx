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

const ResumeUploaderDebug: React.FC<ResumeUploaderProps> = ({ onResumeDataUpdate, onATSScoreUpdate }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addDebugInfo = (info: string) => {
    setDebugInfo(prev => [...prev, `${new Date().toLocaleTimeString()}: ${info}`]);
  };

  // Convert file to base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        addDebugInfo(`File converted to base64, length: ${base64.length}`);
        resolve(base64);
      };
      reader.onerror = error => {
        addDebugInfo(`FileReader error: ${error}`);
        reject(error);
      };
    });
  };

  // Test OpenAI API connection
  const testOpenAI = async (): Promise<boolean> => {
    try {
      addDebugInfo('Testing OpenAI API connection...');
      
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
              content: 'Hello, this is a test message. Please respond with "API is working".'
            }
          ],
          max_tokens: 50,
          temperature: 0.1
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        addDebugInfo(`OpenAI API test failed: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
        return false;
      }

      const data = await response.json();
      addDebugInfo(`OpenAI API test successful: ${data.choices[0]?.message?.content}`);
      return true;
    } catch (error) {
      addDebugInfo(`OpenAI API test error: ${error}`);
      return false;
    }
  };

  // Extract text from PDF using OpenAI Vision
  const extractTextFromPDF = async (file: File): Promise<string> => {
    try {
      addDebugInfo(`Starting PDF extraction for file: ${file.name} (${file.size} bytes, type: ${file.type})`);
      
      setProgressMessage('Converting PDF to base64...');
      setProgress(10);
      
      const base64Data = await fileToBase64(file);
      
      setProgressMessage('Testing OpenAI API connection...');
      setProgress(20);
      
      const apiWorking = await testOpenAI();
      if (!apiWorking) {
        throw new Error('OpenAI API is not accessible. Please check your API key and internet connection.');
      }
      
      setProgressMessage('Sending to OpenAI for text extraction...');
      setProgress(30);

      addDebugInfo('Sending PDF to OpenAI Vision API...');
      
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

      addDebugInfo(`OpenAI response status: ${response.status}`);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        addDebugInfo(`OpenAI API Error: ${JSON.stringify(errorData)}`);
        throw new Error(`OpenAI API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      addDebugInfo(`OpenAI response received, choices: ${data.choices?.length || 0}`);
      
      const extractedText = data.choices[0]?.message?.content || '';
      addDebugInfo(`Extracted text length: ${extractedText.length} characters`);
      
      if (!extractedText.trim()) {
        throw new Error('No text was extracted from the PDF');
      }

      setProgress(60);
      setProgressMessage('Text extraction completed!');
      
      return extractedText;
    } catch (error) {
      addDebugInfo(`PDF extraction error: ${error}`);
      console.error('PDF extraction error:', error);
      throw new Error(`Failed to extract text from PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Reset states
    setIsUploading(true);
    setProgress(0);
    setError(null);
    setDebugInfo([]);
    setProgressMessage('Initializing AI analysis...');

    try {
      addDebugInfo(`File selected: ${file.name} (${file.size} bytes, type: ${file.type})`);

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

      setProgressMessage('Analysis complete!');
      setProgress(100);

      // For now, just show the extracted text
      addDebugInfo(`Successfully extracted text: ${extractedText.substring(0, 200)}...`);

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

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Resume Upload Debug
          <Badge variant="secondary" className="ml-auto">Debug Mode</Badge>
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

        {/* Debug Information */}
        {debugInfo.length > 0 && (
          <div className="space-y-3">
            <Separator />
            <h4 className="font-semibold">Debug Information</h4>
            <div className="p-4 bg-gray-50 rounded-lg max-h-60 overflow-y-auto">
              <pre className="text-xs text-gray-700 whitespace-pre-wrap">
                {debugInfo.join('\n')}
              </pre>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ResumeUploaderDebug; 