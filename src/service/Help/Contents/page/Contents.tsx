import React from 'react';

const Contents: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white p-8">
      <h1 className="text-3xl font-bold mb-6">Help Contents</h1>
      <div className="bg-gray-100 p-6 rounded-lg shadow-md max-w-4xl w-full">
        <h2 className="text-xl font-semibold mb-4">Table of Contents</h2>
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-lg">1. Getting Started</h3>
            <ul className="ml-6 list-disc mt-2">
              <li>Introduction</li>
              <li>System Requirements</li>
              <li>Installation Guide</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg">2. User Guide</h3>
            <ul className="ml-6 list-disc mt-2">
              <li>Navigation</li>
              <li>Creating New Records</li>
              <li>Managing Accounts</li>
              <li>Generating Reports</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg">3. Troubleshooting</h3>
            <ul className="ml-6 list-disc mt-2">
              <li>Common Issues</li>
              <li>Error Messages</li>
              <li>Contact Support</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8">
          <h3 className="font-semibold">Need more help?</h3>
          <p className="mt-2">Contact our support team at support@example.com or call +1 (123) 456-7890</p>
        </div>
      </div>
    </div>
  );
};

export default Contents;
