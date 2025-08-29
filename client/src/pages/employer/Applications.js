import React from 'react';

const EmployerApplications = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Job Applications</h1>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Received Applications</h2>
          <p className="text-gray-600">Applications for your jobs will be displayed here.</p>
        </div>
      </div>
    </div>
  );
};

export default EmployerApplications;
