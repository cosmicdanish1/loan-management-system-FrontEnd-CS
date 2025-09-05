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
    <div className="w-full h-screen flex items-center justify-center bg-gray-100">
      <div className="w-[450px] bg-white border rounded shadow-md p-6">
        <h2 className="text-lg font-semibold text-blue-800 mb-4">
          Designation Master
        </h2>

        {/* Designation Code */}
        <div className="flex items-center mb-3">
          <label className="w-40 text-sm font-medium">Designation Code</label>
          <input
            type="text"
            value={formData.code}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
              handleChange("code", e.target.value)
            }
            className="flex-1 border px-2 py-1 rounded"
          />
          <button className="ml-2 px-3 py-1 border rounded bg-gray-200">...</button>
        </div>

        {/* Designation Name */}
        <div className="flex items-center mb-3">
          <label className="w-40 text-sm font-medium">Designation Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
              handleChange("name", e.target.value)
            }
            className="flex-1 border px-2 py-1 rounded"
          />
        </div>

        {/* Designation Level */}
        <div className="flex items-center mb-6">
          <label className="w-40 text-sm font-medium">Designation Level</label>
          <input
            type="text"
            value={formData.level}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
              handleChange("level", e.target.value)
            }
            className="flex-1 border px-2 py-1 rounded"
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-end space-x-3">
          <button
            onClick={handleSave}
            className="px-4 py-1 border rounded bg-gray-200 hover:bg-gray-300"
          >
            Save
          </button>
          <button
            onClick={handleCancel}
            className="px-4 py-1 border rounded bg-gray-200 hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleExit}
            className="px-4 py-1 border rounded bg-gray-200 hover:bg-gray-300"
          >
            Exit
          </button>
        </div>
      </div>
    </div>
  );
};

export default DesignationMaster;
