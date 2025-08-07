import React from 'react';
import ResumeBuilder from './index';

const ResumeBuilderDemo: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            AI Resume Builder Demo
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Experience our advanced AI-powered resume builder with ATS optimization, 
            multiple templates, and intelligent suggestions.
          </p>
        </div>
        
        <ResumeBuilder />
      </div>
    </div>
  );
};

export default ResumeBuilderDemo; 