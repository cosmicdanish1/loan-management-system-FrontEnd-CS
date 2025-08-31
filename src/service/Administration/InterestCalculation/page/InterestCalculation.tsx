import React, { useState } from 'react';
import { useInterestCalculator, useDropdownData } from '../hook/useIntresterCal';

// Format date for input type="date"
const formatDateForInput = (dateStr: string) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
};
import type { 
  CalculationData, 
  DropdownOption, 
  ValidationErrors, 
  CalculationResult,
  Transaction
} from '../type/type';
import type { 
  UseInterestCalculatorReturn,
  UseDropdownDataReturn,
  UseFormValidationReturn,
  InterestCalculatorProps as IInterestCalculatorProps,
  PostSectionProps as IPostSectionProps,
  FormControlProps as IFormControlProps,
  DropdownProps as IDropdownProps,
  DataGridProps as IDataGridProps
} from '../interface/interfaces';

// Interfaces moved from interfaces.ts for better colocation
// Re-export interfaces from interfaces.ts
export interface InterestCalculatorProps extends IInterestCalculatorProps {}
export interface PostSectionProps extends IPostSectionProps {}
export interface FormControlProps extends IFormControlProps {}
export interface DropdownProps extends IDropdownProps {}

// Reusable Form Control Component
const FormControl: React.FC<FormControlProps> = ({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  disabled = false,
  error,
  required = false,
  className = ''
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  const inputValue = type === 'date' ? formatDateForInput(value as string) : value;

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <label className={`text-sm font-medium whitespace-nowrap ${error ? 'text-red-600' : 'text-gray-700'} ${required ? "after:content-['*'] after:text-red-500 after:ml-1" : ''}`}>
        {label}
      </label>
      <div className="relative flex-1">
        <input
          type={type}
          value={inputValue}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          className={`px-2 py-1 border text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 w-full ${
            error 
              ? 'border-red-400 bg-red-50' 
              : 'border-gray-400 bg-white'
          } ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
        />
        {error && <span className="text-xs text-red-500">{error}</span>}
      </div>
    </div>
  );
};

// Reusable Dropdown Component
const Dropdown: React.FC<DropdownProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  disabled = false,
  error,
  className = ''
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(e.target.value);
  };

  return (
    <select
      value={value}
      onChange={handleChange}
      disabled={disabled}
      className={`px-2 py-1 border text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 ${
        error 
          ? 'border-red-400 bg-red-50' 
          : 'border-gray-400 bg-blue-100'
      } ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''} ${className}`}
    >
      {options.map(option => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
};

// Post Section Component
const PostSection: React.FC<PostSectionProps> = ({
  postDate,
  postAmount,
  onPostDateChange,
  onPostClick,
  disabled = false
}) => (
  <div className="bg-gray-300 border border-gray-400 p-3 rounded">
    <div className="flex items-center gap-2 mb-2">
      <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
        Post Date
      </label>
      <div className="relative">
        <input
          type="date"
          value={formatDateForInput(postDate)}
          onChange={(e) => onPostDateChange(e.target.value)}
          disabled={disabled}
          className="px-2 py-1 border border-gray-400 bg-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>
      <button
        onClick={onPostClick}
        disabled={disabled}
        className="px-4 py-1 bg-gray-400 border border-gray-600 text-sm font-medium hover:bg-gray-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Post
      </button>
    </div>
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-red-600">Post Amt =</span>
      <span className="text-lg font-bold text-red-600">{postAmount.toFixed(2)}</span>
    </div>
  </div>
);

// Data Grid Component
interface DataGridComponentProps {
  isLoading?: boolean;
  transactions?: Transaction[];
}

const DataGrid: React.FC<DataGridComponentProps> = ({ 
  isLoading = false, 
  transactions = [] 
}) => {
  if (isLoading) {
    return (
      <div className="border-2 border-gray-600 bg-white min-h-96 flex items-center justify-center">
        <div className="animate-pulse text-gray-500">
          Loading data...
        </div>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="border-2 border-gray-600 bg-white min-h-96 flex items-center justify-center text-gray-500">
        No data to display
      </div>
    );
  }

  return (
    <div className="border-2 border-gray-600 bg-white min-h-96 relative overflow-hidden">
      {/* Grid Headers */}
      <div className="bg-gray-300 border-b border-gray-600 h-8 flex">
        <div className="w-16 border-r border-gray-600 flex items-center justify-center text-xs font-medium">S.No</div>
        <div className="flex-1 border-r border-gray-600 flex items-center px-2 text-xs font-medium">Description</div>
        <div className="w-32 border-r border-gray-600 flex items-center px-2 text-xs font-medium">Date</div>
        <div className="w-32 flex items-center px-2 text-xs font-medium">Amount</div>
      </div>
      
      {/* Grid Body */}
      <div className="h-80 relative overflow-auto">
        <table className="min-w-full bg-white">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-4 py-2 border">Date</th>
              <th className="px-4 py-2 border">Description</th>
              <th className="px-4 py-2 border">Amount</th>
              <th className="px-4 py-2 border">Balance</th>
              <th className="px-4 py-2 border">Interest</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <tr key={transaction.id}>
                <td className="border px-4 py-2">{transaction.date}</td>
                <td className="border px-4 py-2">{transaction.description}</td>
                <td className="border px-4 py-2 text-right">{transaction.amount.toFixed(2)}</td>
                <td className="border px-4 py-2 text-right">{transaction.balance.toFixed(2)}</td>
                <td className="border px-4 py-2 text-right">{transaction.interestEarned.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Main Interest Dividend Calculator Component
const InterestCalculation: React.FC<InterestCalculatorProps> = ({
  initialData,
  onCalculationComplete,
  onError,
  className = '',
  disabled = false,
  showCrystalReport = true
}) => {
  const {
    formData,
    updateField,
    resetForm,
    validateForm,
    calculateInterest,
    isLoading,
    errors
  } = useInterestCalculator(initialData);

  const { accountOptions, isLoading: isLoadingAccounts } = useDropdownData();
  const [isCalculating, setIsCalculating] = useState(false);

  const handleCalculate = async () => {
    const validation = validateForm();
    if (!validation.isValid) {
      return;
    }

    try {
      setIsCalculating(true);
      const result = await calculateInterest();
      onCalculationComplete?.(result);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Calculation failed';
      onError?.(errorMessage);
    } finally {
      setIsCalculating(false);
    }
  };

  const handlePost = () => {
    console.log('Posting transaction...', {
      postDate: formData.postDate,
      postAmount: formData.postAmount
    });
  };

  const handleCrystalReport = () => {
    console.log('Generating Crystal Report...');
  };

  const handleReset = () => {
    resetForm();
  };

  return (
    <div className={`w-full max-w-6xl mx-auto bg-gray-300 border-2 border-gray-600 rounded-lg overflow-hidden ${className}`}>
      {/* Title Bar */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white px-4 py-2 text-sm font-medium flex justify-between items-center">
        <span>Interest / Dividend Calculation</span>
        <div className="flex gap-2">
          <button
            onClick={handleCalculate}
            disabled={disabled || isCalculating}
            className="px-3 py-1 bg-blue-700 hover:bg-blue-800 text-xs rounded disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isCalculating ? 'Calculating...' : 'Calculate'}
          </button>
          <button
            onClick={handleReset}
            disabled={disabled}
            className="px-3 py-1 bg-blue-700 hover:bg-blue-800 text-xs rounded disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-4 bg-gray-200">
        {/* Top Row */}
        <div className="flex gap-6 mb-4">
          {/* Left Section */}
          <div className="flex-1">
            <div className="grid grid-cols-2 gap-4 mb-4">
              {/* Calc Interest For */}
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700 whitespace-nowrap min-w-fit">
                  Calc.Interest For
                </label>
                <Dropdown
                  options={accountOptions}
                  value={formData.selectedAccount}
                  onChange={(value) => updateField('selectedAccount', value)}
                  disabled={disabled || isLoadingAccounts}
                  error={errors.selectedAccount}
                  className="flex-1"
                />
              </div>

              {/* Empty cell for grid alignment */}
              <div></div>

              {/* From Date */}
              <FormControl
                label="From Date"
                type="date"
                value={formData.fromDate}
                onChange={(value) => updateField('fromDate', value)}
                disabled={disabled}
                error={errors.fromDate}
                required
              />

              {/* To Date */}
              <FormControl
                label="To Date"
                type="date"
                value={formData.toDate}
                onChange={(value) => updateField('toDate', value)}
                disabled={disabled}
                error={errors.toDate}
                required
              />

              {/* Rate */}
              <FormControl
                label="Rate"
                value={formData.rate}
                onChange={(value) => updateField('rate', value)}
                type="number"
                placeholder="0.00"
                disabled={disabled}
                error={errors.rate}
                required
                className="w-20"
              />

              {/* Min Interest Amount */}
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-red-600 whitespace-nowrap">
                  Min.Intt. Amount
                </label>
                <input
                  type="number"
                  value={formData.minInterestAmount}
                  onChange={(e) => updateField('minInterestAmount', e.target.value)}
                  placeholder="0.00"
                  disabled={disabled}
                  className="w-24 px-2 py-1 border border-gray-400 bg-cyan-100 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                {errors.minInterestAmount && (
                  <span className="text-xs text-red-500">{errors.minInterestAmount}</span>
                )}
              </div>
            </div>

            {/* Bottom Row - Totals */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-red-600">Total =</span>
                <span className="text-lg font-bold text-red-600">
                  {formData.total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex flex-col gap-3">
            {/* Post Section */}
            <PostSection
              postDate={formData.postDate}
              postAmount={formData.postAmount}
              onPostDateChange={(date) => updateField('postDate', date)}
              onPostClick={handlePost}
              disabled={disabled}
            />

            {/* Crystal Report Button */}
            {showCrystalReport && (
              <button
                onClick={handleCrystalReport}
                disabled={disabled}
                className="px-4 py-2 bg-gray-400 border border-gray-600 text-sm font-medium rounded hover:bg-gray-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Crystal<br />Report
              </button>
            )}
          </div>
        </div>

        {/* Data Grid Area */}
        <DataGrid 
          isLoading={isLoading || isCalculating} 
          transactions={[]} // Pass empty array for now, will be populated with actual data
        />
      </div>
    </div>
  );
};

export default InterestCalculation;