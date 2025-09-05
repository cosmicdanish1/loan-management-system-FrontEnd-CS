import React from 'react';
import { ChevronDown } from 'lucide-react';
import { useOfficeMaster } from '../hook/useOfficeMaster';

const OfficeMaster: React.FC = () => {
  const {
    data,
    updateBranchNo,
    updateName,
    updateDivisionRO,
    updateAddress,
    updateCity
  } = useOfficeMaster();

  return (
    <div className="w-full max-w-4xl mx-auto bg-gray-200 border-2 border-gray-400 shadow-lg">
      {/* Header */}
      <div className="bg-gradient-to-b from-blue-300 to-blue-400 px-4 py-3 border-b-2 border-gray-400">
        <h1 className="text-black font-bold text-lg">OFFICE MASTER</h1>
      </div>

      {/* Form Content */}
      <div className="p-6 space-y-6 bg-gray-200">
        {/* Branch No */}
        <div className="flex items-center">
          <label className="text-gray-800 font-medium w-32 text-sm">
            BRANCH NO
          </label>
          <input
            type="text"
            value={data.branchNo}
            onChange={(e) => updateBranchNo(e.target.value)}
            className="px-2 py-1 border-2 border-gray-400 bg-gray-100 text-black text-sm w-48 focus:outline-none focus:bg-white"
          />
        </div>

        {/* Name */}
        <div className="flex items-center">
          <label className="text-gray-800 font-medium w-32 text-sm">
            NAME
          </label>
          <input
            type="text"
            value={data.name}
            onChange={(e) => updateName(e.target.value)}
            className="px-2 py-1 border-2 border-gray-400 bg-gray-100 text-black text-sm flex-1 mr-8 focus:outline-none focus:bg-white"
          />
        </div>

        {/* Division/RO */}
        <div className="flex items-center">
          <label className="text-gray-800 font-medium w-32 text-sm">
            DIVISION/RO
          </label>
          <div className="flex-1 mr-8 relative">
            <input
              type="text"
              value={data.divisionRO}
              onChange={(e) => updateDivisionRO(e.target.value)}
              className="px-2 py-1 border-2 border-gray-400 bg-gray-100 text-black text-sm w-full pr-8 focus:outline-none focus:bg-white"
            />
            <div className="absolute right-0 top-0 h-full w-6 bg-gray-300 border-l-2 border-gray-400 flex items-center justify-center">
              <ChevronDown className="w-3 h-3 text-gray-600" />
            </div>
          </div>
          <button className="w-8 h-6 bg-gray-300 border-2 border-gray-400 text-xs flex items-center justify-center hover:bg-gray-400">
            ...
          </button>
        </div>

        {/* Address */}
        <div className="flex items-start">
          <label className="text-gray-800 font-medium w-32 text-sm pt-1">
            ADDRESS:
          </label>
          <div className="flex-1 mr-8 relative">
            <textarea
              value={data.address}
              onChange={(e) => updateAddress(e.target.value)}
              className="px-2 py-1 border-2 border-gray-400 bg-gray-100 text-black text-sm w-full h-32 resize-none focus:outline-none focus:bg-white"
              rows={5}
            />
            {/* Scrollbar */}
            <div className="absolute right-0 top-0 bottom-0 w-4 bg-gray-300 border-l-2 border-gray-400 flex flex-col">
              <div className="h-4 bg-gray-400 border-b border-gray-500 flex items-center justify-center">
                <div className="w-0 h-0 border-l border-r border-b-2 border-transparent border-b-gray-600 text-xs"></div>
              </div>
              <div className="flex-1 bg-gray-200"></div>
              <div className="h-4 bg-gray-400 border-t border-gray-500 flex items-center justify-center">
                <div className="w-0 h-0 border-l border-r border-t-2 border-transparent border-t-gray-600 text-xs"></div>
              </div>
            </div>
          </div>
        </div>

        {/* City */}
        <div className="flex items-center">
          <label className="text-gray-800 font-medium w-32 text-sm">
            CITY
          </label>
          <input
            type="text"
            value={data.city}
            onChange={(e) => updateCity(e.target.value)}
            className="px-2 py-1 border-2 border-gray-400 bg-gray-100 text-black text-sm w-80 focus:outline-none focus:bg-white"
          />
        </div>

        {/* Note */}
        <div className="mt-8">
          <p className="text-blue-600 font-medium text-sm">
            *Note : 1.For The New Branch , Branch No Should Left Blank .
          </p>
        </div>
      </div>
    </div>
  );
};

export default OfficeMaster;
