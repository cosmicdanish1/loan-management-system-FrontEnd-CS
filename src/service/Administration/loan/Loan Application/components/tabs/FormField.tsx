// FormField.tsx
import React from 'react';
import type { FormFieldProps } from '../../types/loan';

const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  onKeyDown,
  required = false,
  options = [],
  className = ''
}) => {
  const baseInputClasses = `
    w-full px-3 py-2 text-sm border border-slate-300 bg-white rounded-md
    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
    transition-all duration-200 ease-in-out
  `;

  const selectStyle = {
    appearance: 'none' as const,
    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
    backgroundPosition: 'right 0.75rem center',
    backgroundRepeat: 'no-repeat',
    backgroundSize: '1.25em 1.25em',
    paddingRight: '2.5rem'
  };

  const renderInput = () => {
    switch (type) {
      case 'select':
        return (
          <select
            name={name}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`${baseInputClasses} cursor-pointer`}
            style={selectStyle}
            required={required}
          >
            <option value="">Select...</option>
            {options.map((option: any) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );

      case 'textarea':
        return (
          <textarea
            name={name}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`${baseInputClasses} h-20 resize-none`}
            required={required}
            rows={3}
          />
        );

      case 'date':
        return (
          <div className="relative">
            <input
              type="date"
              name={name}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className={baseInputClasses}
              required={required}
            />
          </div>
        );

      default:
        return (
          <input
            type={type}
            name={name}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            className={baseInputClasses}
            required={required}
          />
        );
    }
  };

  return (
    <div className="mb-4 flex items-center">
      <label htmlFor={name} className="text-sm text-slate-700 font-medium w-28 text-right pr-4">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className="flex-1">
        {renderInput()}
      </div>
    </div>
  );
};

export default FormField;