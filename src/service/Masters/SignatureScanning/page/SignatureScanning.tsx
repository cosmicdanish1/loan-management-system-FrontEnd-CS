import React from 'react';
import { useSignatureScanning } from '../hook/useSignatureScanning';

const SignatureScanning: React.FC = () => {
  const {
    data,
    updateMemberNumber,
    updateMemberName,
    clearSignature,
    saveSignature
  } = useSignatureScanning();

  return (
    <div className="w-full max-w-4xl mx-auto bg-gray-200 border border-gray-400 shadow-lg">
      {/* Window Header */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-3 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-white bg-opacity-20 rounded-sm flex items-center justify-center">
            <div className="w-2 h-2 border border-white"></div>
          </div>
          <span className="text-white font-normal text-sm">Signature Scanning</span>
        </div>
        <button className="w-6 h-6 bg-red-500 hover:bg-red-600 text-white text-xs font-bold rounded-sm flex items-center justify-center">
          ×
        </button>
      </div>

      {/* Form Content */}
      <div className="p-4 space-y-4">
        {/* Member Number Field */}
        <div className="flex items-center space-x-3">
          <label className="text-gray-700 font-medium w-32 text-sm">
            Member Number
          </label>
          <input
            type="text"
            value={data.memberNumber}
            onChange={(e) => updateMemberNumber(e.target.value)}
            className="px-2 py-1 border border-gray-400 bg-white text-black font-mono text-sm w-32 focus:outline-none focus:ring-1 focus:ring-blue-400"
          />
        </div>

        {/* Member Name Field */}
        <div className="flex items-center space-x-3">
          <label className="text-gray-700 font-medium w-32 text-sm">
            Member Name
          </label>
          <input
            type="text"
            value={data.memberName}
            onChange={(e) => updateMemberName(e.target.value)}
            className="px-2 py-1 border border-gray-400 bg-white text-black font-mono text-sm flex-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
          />
        </div>

        {/* Signature Canvas Area */}
        <div className="mt-6">
          <div className="border-2 border-gray-400 bg-gray-100 relative" style={{ height: '400px' }}>
            {/* Scrollbars */}
            <div className="absolute right-0 top-0 bottom-4 w-4 bg-gray-300 border-l border-gray-400">
              <div className="w-full h-6 bg-gray-400 border-b border-gray-500 flex items-center justify-center">
                <div className="w-0 h-0 border-l-2 border-r-2 border-b-2 border-transparent border-b-gray-600"></div>
              </div>
              <div className="flex-1 bg-gray-200"></div>
              <div className="w-full h-6 bg-gray-400 border-t border-gray-500 flex items-center justify-center">
                <div className="w-0 h-0 border-l-2 border-r-2 border-t-2 border-transparent border-t-gray-600"></div>
              </div>
            </div>
            
            <div className="absolute bottom-0 left-0 right-4 h-4 bg-gray-300 border-t border-gray-400">
              <div className="h-full w-6 bg-gray-400 border-r border-gray-500 flex items-center justify-center">
                <div className="w-0 h-0 border-t-2 border-b-2 border-r-2 border-transparent border-r-gray-600"></div>
              </div>
              <div className="flex-1 bg-gray-200"></div>
              <div className="h-full w-6 bg-gray-400 border-l border-gray-500 flex items-center justify-center">
                <div className="w-0 h-0 border-t-2 border-b-2 border-l-2 border-transparent border-l-gray-600"></div>
              </div>
            </div>

            {/* Canvas Content Area */}
            <div className="absolute inset-0 right-4 bottom-4 bg-white border border-gray-300">
              <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                Signature Canvas Area
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2 mt-4">
          <button
            onClick={clearSignature}
            className="px-4 py-2 bg-gray-400 hover:bg-gray-500 text-white text-sm border border-gray-500 shadow-sm"
          >
            Clear
          </button>
          <button
            onClick={saveSignature}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm border border-blue-600 shadow-sm"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignatureScanning;