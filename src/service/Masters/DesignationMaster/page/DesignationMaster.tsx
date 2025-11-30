import React from 'react';
import { useDesignationMaster } from '../hooks/useDesignationMaster';

const DesignationMaster: React.FC = () => {
  const {
    formData,
    handleChange,
    handleSave,
    handleCancel,
    handleExit
  } = useDesignationMaster();

  return (
    <div className="h-screen flex flex-col overflow-auto bg-white">
      <div className="flex-1 p-3 overflow-auto">
        <div className="max-w-2xl mx-auto">
          <div className="bg-slate-50 border border-slate-200 rounded shadow-sm p-3">
            {/* Designation Code */}
            <div className="flex items-center mb-3">
              <label className="w-36 text-sm font-medium text-purple-700">Designation Code</label>
              <input
                type="text"
                value={formData.code}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                  handleChange("code", e.target.value)
                }
                className="flex-1 border border-slate-200 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <button className="ml-2 px-3 py-2 border border-slate-200 rounded bg-white hover:bg-slate-50 shadow-sm">...</button>
            </div>

            {/* Designation Name */}
            <div className="flex items-center mb-3">
              <label className="w-36 text-sm font-medium text-purple-700">Designation Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                  handleChange("name", e.target.value)
                }
                className="flex-1 border border-slate-200 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Designation Level */}
            <div className="flex items-center mb-3">
              <label className="w-36 text-sm font-medium text-purple-700">Designation Level</label>
              <input
                type="text"
                value={formData.level}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                  handleChange("level", e.target.value)
                }
                className="flex-1 border border-slate-200 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={handleSave}
                className="px-4 py-2 border border-slate-200 rounded bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm"
              >
                Save
              </button>
              <button
                onClick={handleCancel}
                className="px-4 py-2 border border-slate-200 rounded bg-white hover:bg-slate-50 text-slate-600 font-medium shadow-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleExit}
                className="px-4 py-2 border border-slate-200 rounded bg-white hover:bg-slate-50 text-slate-600 font-medium shadow-sm"
              >
                Exit
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DesignationMaster;
