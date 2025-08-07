import React from 'react';
import ResumeBuilder from './index';

// Example of how to integrate ResumeBuilder into your main application
const ResumeBuilderIntegration: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">Student Portal</h1>
            </div>
            <nav className="flex space-x-8">
              <a href="#" className="text-gray-500 hover:text-gray-900">Dashboard</a>
              <a href="#" className="text-gray-500 hover:text-gray-900">Exams</a>
              <a href="#" className="text-gray-500 hover:text-gray-900">Practice</a>
              <a href="#" className="text-blue-600 font-medium">Resume Builder</a>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main>
        <ResumeBuilder />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-8">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <p className="text-center text-gray-500">
            © 2024 Student Portal. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default ResumeBuilderIntegration; 