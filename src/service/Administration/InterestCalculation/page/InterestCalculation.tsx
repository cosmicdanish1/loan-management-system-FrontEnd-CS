import React, { useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { useInterestCalculator } from '../hook/useIntresterCal';



import type {
  InterestCalculatorProps as IInterestCalculatorProps
} from '../interface/interfaces';

// Re-export interfaces from interfaces.ts
export interface InterestCalculatorProps extends IInterestCalculatorProps { }

// Main Interest Dividend Calculator Component
const InterestCalculation: React.FC<InterestCalculatorProps> = ({
  initialData,
  onCalculationComplete,
  onError,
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
    <div className="h-screen bg-white flex flex-col overflow-auto">
      {/* Main Form Area */}
      <div className="p-3 bg-white">

        {/* First Row - Calc.Interest For and Post Section - Responsive */}
        <div className="flex flex-col lg:flex-row gap-3 mb-3">

          {/* Left Section - Calc Interest For */}
          <div className="flex-1 lg:flex-[2]">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
              <label className="text-purple-700 font-medium text-sm whitespace-nowrap min-w-fit">
                Calc.Interest For
              </label>
              <div className="w-full sm:flex-1">
                <select
                  value={formData.selectedAccount}
                  onChange={(e) => updateField('selectedAccount', e.target.value)}
                  disabled={disabled}
                  className="w-full px-3 py-2 bg-blue-600 text-white font-medium border border-blue-700 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 disabled:opacity-50 text-sm"
                >
                  <option value="RECURRING DEPOSIT">RECURRING DEPOSIT</option>
                  <option value="SAVINGS ACCOUNT">SAVINGS ACCOUNT</option>
                  <option value="CURRENT ACCOUNT">CURRENT ACCOUNT</option>
                  <option value="FIXED DEPOSIT">FIXED DEPOSIT</option>
                  <option value="NRI ACCOUNT">NRI ACCOUNT</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Section - Post Date and Button */}
          <div className="flex-1 lg:flex-[1]">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 lg:justify-end">
              <label className="text-purple-700 font-medium text-sm whitespace-nowrap">
                Post Date
              </label>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
                <select
                  value={formData.postDate}
                  onChange={(e) => updateField('postDate', e.target.value)}
                  disabled={disabled}
                  className="px-3 py-2 border border-slate-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 text-sm w-full sm:w-auto"
                >
                  <option value="31-Mar-2016">31-Mar-2016</option>
                  <option value="31-Mar-2017">31-Mar-2017</option>
                  <option value="31-Mar-2018">31-Mar-2018</option>
                </select>
                <button
                  onClick={handlePost}
                  disabled={disabled}
                  className="px-4 sm:px-6 py-2 bg-slate-200 hover:bg-slate-300 border border-slate-400 rounded font-medium text-slate-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm text-sm w-full sm:w-auto"
                >
                  Post
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Second Row - Date Range, Rate, and Min Amount - Responsive */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-3">

          {/* From Date */}
          <div className="col-span-1">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
              <label className="text-purple-700 font-medium text-sm whitespace-nowrap">
                From Date
              </label>
              <select
                value={formData.fromDate}
                onChange={(e) => updateField('fromDate', e.target.value)}
                disabled={disabled}
                className="w-full sm:flex-1 px-3 py-2 border border-slate-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 text-sm"
              >
                <option value="01-Apr-2015">01-Apr-2015</option>
                <option value="01-Apr-2016">01-Apr-2016</option>
                <option value="01-Apr-2017">01-Apr-2017</option>
              </select>
            </div>
          </div>

          {/* To Date */}
          <div className="col-span-1">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
              <label className="text-purple-700 font-medium text-sm whitespace-nowrap">
                To Date
              </label>
              <select
                value={formData.toDate}
                onChange={(e) => updateField('toDate', e.target.value)}
                disabled={disabled}
                className="w-full sm:flex-1 px-3 py-2 border border-slate-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 text-sm"
              >
                <option value="31-Mar-2016">31-Mar-2016</option>
                <option value="31-Mar-2017">31-Mar-2017</option>
                <option value="31-Mar-2018">31-Mar-2018</option>
              </select>
            </div>
          </div>

          {/* Rate */}
          <div className="col-span-1">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
              <label className="text-purple-700 font-medium text-sm whitespace-nowrap">
                Rate
              </label>
              <div className="w-full sm:w-auto">
                <input
                  type="number"
                  value={formData.rate}
                  onChange={(e) => updateField('rate', e.target.value)}
                  disabled={disabled}
                  className={`w-full sm:w-20 px-3 py-2 border rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 text-sm ${errors.rate ? 'border-red-300 focus:ring-red-400 focus:border-red-400' : 'border-slate-300'
                    }`}
                  placeholder="0.00"
                />
                {errors.rate && <span className="text-red-500 text-xs block mt-1">{errors.rate}</span>}
              </div>
            </div>
          </div>

          {/* Min Interest Amount */}
          <div className="col-span-1">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
              <label className="text-purple-700 font-medium text-sm whitespace-nowrap">
                Min.Intt. Amount
              </label>
              <div className="w-full sm:w-auto">
                <input
                  type="number"
                  value={formData.minInterestAmount}
                  onChange={(e) => updateField('minInterestAmount', e.target.value)}
                  disabled={disabled}
                  className={`w-full sm:w-24 px-3 py-2 border rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 text-sm ${errors.minInterestAmount ? 'border-red-300 focus:ring-red-400 focus:border-red-400' : 'border-slate-300'
                    }`}
                  placeholder="0.00"
                />
                {errors.minInterestAmount && <span className="text-red-500 text-xs block mt-1">{errors.minInterestAmount}</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Total Display and Action Buttons - Responsive */}
        <div className="mb-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-purple-700 font-semibold text-base">Total =</span>
            <span className="text-xl font-bold text-blue-600">
              {formData.total}
            </span>
          </div>

          {/* Action Buttons - Responsive */}
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
            <button
              onClick={handleCalculate}
              disabled={disabled || isCalculating}
              className="px-4 sm:px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {isCalculating ? 'Calculating...' : 'Calculate'}
            </button>
            <button
              onClick={handleReset}
              disabled={disabled}
              className="px-4 sm:px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              Reset
            </button>
            {showCrystalReport && (
              <button
                onClick={handleCrystalReport}
                disabled={disabled}
                className="px-4 sm:px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                Crystal Report
              </button>
            )}
          </div>
        </div>

        {/* Data Grid Area - Responsive table */}
        <div className="border border-slate-200 rounded bg-white overflow-hidden">
          {/* Desktop Table Header */}
          <div className="hidden md:block bg-slate-50 border-b border-slate-200 p-2">
            <div className="grid grid-cols-12 gap-3 text-sm font-semibold text-slate-700">
              <div className="col-span-2">Date</div>
              <div className="col-span-4">Description</div>
              <div className="col-span-2 text-right">Amount</div>
              <div className="col-span-2 text-right">Balance</div>
              <div className="col-span-2 text-right">Interest</div>
            </div>
          </div>

          {/* Mobile Table Header */}
          <div className="md:hidden bg-slate-50 border-b border-slate-200 p-2">
            <div className="text-sm font-semibold text-slate-700 text-center">
              Transaction Details
            </div>
          </div>

          {/* Table Body - Responsive */}
          <div className="min-h-64 bg-white">
            {isLoading || isCalculating ? (
              <div className="flex items-center justify-center h-64">
                <div className="flex flex-col items-center space-y-2">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                  <p className="text-slate-500 text-sm text-center px-4">Loading calculation data...</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-64">
                <div className="flex flex-col items-center space-y-2 px-4">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-slate-400" />
                  </div>
                  <p className="text-slate-500 text-sm text-center">No calculation data available</p>
                  <p className="text-xs text-slate-400 text-center">Run a calculation to see results here</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterestCalculation;
