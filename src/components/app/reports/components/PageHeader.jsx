import React from 'react';
import Icon from '../../../common/Icon';

const PageHeader = () => {
  return (
    <header className="mb-8">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold text-gray-800">All Reports</h1>
          <div className="w-40 h-0.5 bg-emerald-600 mt-2 mb-3"></div>
          <p className="text-lg text-gray-600">Overview of all user-submitted reports</p>
        </div>
        
        {/* Export Button */}
        <button
          onClick={() => {
            // TODO: Implement export functionality
          }}
          className="inline-flex items-center px-6 py-3 border border-transparent text-base font-semibold rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-colors duration-200"
        >
          <Icon name="export" className="w-5 h-5 mr-3" />
          Export Reports
        </button>
      </div>
    </header>
  );
};

export default PageHeader;
