// FormField.tsx
import React from 'react';
import { Search } from 'lucide-react';
import type { FormFieldProps } from '../type/types';

const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  value,
  onChange,
  type = 'text',
  required = false,
  placeholder,
  hasLookup = false,
  onLookup,
  error
}) => {
  return (
    <div className="flex items-center mb-1.5">
      <label className="w-28 text-gray-700 text-[11px] font-medium mr-1">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <div className="relative flex-1">
        <input
          type={type}
          name={name}
          value={value}
          onChange={(e) => onChange(name, e.target.value)}
          placeholder={placeholder}
          className={`w-full px-1.5 py-0.5 border rounded-none text-xs focus:outline-none focus:ring-0.5 focus:ring-blue-400 ${
            error ? 'border-red-400' : 'border-gray-300'
          }`}
          required={required}
        />
        {hasLookup && (
          <button
            type="button"
            onClick={onLookup}
            className="absolute right-0.5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            title="Lookup (PgUp)"
          >
            <Search size={12} />
          </button>
        )}
      </div>
      {hasLookup && (
        <span className="text-[9px] text-blue-600 ml-0.5 whitespace-nowrap">
          (PgUp)
        </span>
      )}
      {error && (
        <p className="absolute mt-0.5 text-[10px] text-red-600">{error}</p>
      )}
    </div>
  );
};

export default FormField;