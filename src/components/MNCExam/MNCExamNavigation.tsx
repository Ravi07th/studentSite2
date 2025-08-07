import React from 'react';
import { Link } from 'react-router-dom';
import { companies } from './data/companies';

const MNCExamNavigation: React.FC = () => {
  return (
    <div className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link 
              to="/mock-test" 
              className="text-lg font-semibold text-gray-900 hover:text-blue-600 transition-colors"
            >
              Mock Tests
            </Link>
            
            {/* Quick Navigation Links */}
            <div className="hidden md:flex items-center space-x-6">
              {companies.slice(0, 6).map((company) => {
                // Get the first exam type for each company
                const firstExamType = company.examTypes[0];
                return (
                  <Link
                    key={company.id}
                    to={`/mock-test/${company.id}-${firstExamType.id}`}
                    className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
                  >
                    {company.name}
                  </Link>
                );
              })}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <Link 
              to="/" 
              className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
            >
              Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MNCExamNavigation; 