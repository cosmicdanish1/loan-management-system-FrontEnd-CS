// FormField.tsx
import React from 'react';
import type { FormFieldProps } from '../../types/loan';
import { classNames } from '../../utils/classNames';

const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  required = false,
  options = [],
  className = ''
}) => {
  const baseInputClasses = "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors";
  const errorClasses = "border-red-500 focus:ring-red-500 focus:border-red-500";

  const renderInput = () => {
    switch (type) {
      case 'select':
        return (
          <select
            name={name}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={classNames(baseInputClasses, className)}
            required={required}
          >
            <option value="">Select an option</option>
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
            className={classNames(baseInputClasses, 'min-h-[80px] resize-vertical', className)}
            required={required}
            rows={3}
          />
        );

      case 'date':
        return (
          <input
            type="date"
            name={name}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={classNames(baseInputClasses, className)}
            required={required}
          />
        );

      default:
        return (
          <input
            type={type}
            name={name}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={classNames(baseInputClasses, className)}
            required={required}
          />
        );
    }
  };

  return (
    <div className="mb-4">
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {renderInput()}
    </div>
  );
};

export default FormField;