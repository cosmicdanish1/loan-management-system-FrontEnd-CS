// SelectField.tsx
import React from 'react';
import { ChevronDown } from 'lucide-react';
import type { SelectFieldProps } from '../type/types';

const SelectField: React.FC<SelectFieldProps> = ({
  label,
  name,
  value,
  onChange,
  options,
  required = false,
  error
}) => {
  return (
    <div className="flex items-center mb-1.5">
      <label className="w-28 text-gray-700 text-[11px] font-medium mr-1">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <div className="relative flex-1">
        <select
          name={name}
          value={value}
          onChange={(e) => onChange(name, e.target.value)}
          className={`w-full px-1.5 py-0.5 border rounded-none text-xs focus:outline-none focus:ring-0.5 focus:ring-blue-400 appearance-none bg-white ${
            error ? 'border-red-400' : 'border-gray-300'
          }`}
          required={required}
        >
          <option value="">- Select -</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-1 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" size={12} />
        {error && (
          <p className="absolute mt-0.5 text-[10px] text-red-600">{error}</p>
        )}
      </div>
    </div>
  );
};

export default SelectField;