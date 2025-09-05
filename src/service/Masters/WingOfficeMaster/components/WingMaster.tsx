import React from 'react';
import { useWingMaster } from '../hook/useWingMaster';

const WingMaster: React.FC = () => {
  const {
    data,
    updateWingCode,
    updateName,
    updateState,
    handleOK,
    handleCancel
  } = useWingMaster();

  return (
    <div className="w-full max-w-2xl mx-auto bg-gray-200 border border-gray-400 shadow-lg">
      {/* Window Header */}
      <div className="bg-gradient-to-r from-gray-300 to-gray-400 px-3 py-2 flex items-center justify-between border-b border-gray-400">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-blue-500 rounded-sm flex items-center justify-center">
            <div className="w-2 h-2 border border-white"></div>
          </div>
          <span className="text-black font-bold text-sm">WING MASTER</span>
        </div>
        <button 
          onClick={handleCancel}
          className="w-6 h-6 bg-gray-300 hover:bg-gray-400 text-black text-lg font-bold flex items-center justify-center border border-gray-500"
        >
          ×
        </button>
      </div>

      {/* Form Content */}
      <div className="p-6 space-y-6 bg-gray-200">
        {/* Wing Code */}
        <div className="flex items-center">
          <label className="text-gray-800 font-medium w-20 text-sm">
            Wing
          </label>
          <div className="ml-4">
            <label className="text-gray-800 font-medium text-sm mr-4">
              Code
            </label>
            <input
              type="text"
              value={data.wingCode}
              onChange={(e) => updateWingCode(e.target.value)}
              className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-32 focus:outline-none"
            />
          </div>
        </div>

        {/* Name */}
        <div className="flex items-center">
          <label className="text-gray-800 font-medium w-20 text-sm">
            Name
          </label>
          <input
            type="text"
            value={data.name}
            onChange={(e) => updateName(e.target.value)}
            className="ml-8 px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm flex-1 focus:outline-none"
          />
        </div>

        {/* State */}
        <div className="flex items-center">
          <label className="text-gray-800 font-medium w-20 text-sm">
            State
          </label>
          <div className="ml-8 flex items-center space-x-4">
            <input
              type="text"
              value={data.state}
              onChange={(e) => updateState(e.target.value)}
              className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-20 focus:outline-none"
            />
            <div className="text-blue-700 text-sm">
              <div>1=&gt;In State</div>
              <div>0=&gt; Out State</div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center space-x-8 mt-12">
          <button
            onClick={handleOK}
            className="px-8 py-2 bg-gray-300 hover:bg-gray-400 text-black text-sm border-2 border-gray-500 shadow-sm font-medium"
          >
            OK
          </button>
          <button
            onClick={handleCancel}
            className="px-8 py-2 bg-gray-300 hover:bg-gray-400 text-black text-sm border-2 border-gray-500 shadow-sm font-medium"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default WingMaster;
