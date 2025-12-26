import React from 'react';
import { RefreshCw, Play, Calendar, DollarSign } from 'lucide-react';
import { useDayend } from '../hooks/useDayend';
import { useDayendCalculations } from '../hooks/useDayend';
import type { DayendDisplayProps } from '../interface/dayend';

// Display Row Component
export const DayendDisplayRow: React.FC<DayendDisplayProps> = ({
  label,
  value,
  isAmount = false,
  isDate = false,
  className = ""
}) => {
  const formatValue = () => {
    if (isDate && typeof value === 'string') {
      return new Date(value).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    }
    if (isAmount && typeof value === 'number') {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
      }).format(value);
    }
    return value.toString();
  };

  return (
    <div className={`flex justify-between items-center py-2 px-3 ${className}`}>
      <div className="flex items-center space-x-2">
        {isDate && <Calendar className="w-4 h-4 text-gray-500" />}
        {isAmount && <DollarSign className="w-4 h-4 text-gray-500" />}
        <span className="text-gray-700 font-medium text-base">{label}</span>
      </div>
      <span className={`font-mono text-base font-semibold ${
        isAmount ? 'text-blue-800' : isDate ? 'text-purple-700' : 'text-gray-800'
      }`}>
        {formatValue()}
      </span>
    </div>
  );
};

// Action Button Component
interface ActionButtonProps {
  onClick: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant: 'process' | 'refresh';
  children: React.ReactNode;
  className?: string;
}

export const ActionButton: React.FC<ActionButtonProps> = ({
  onClick,
  loading = false,
  disabled = false,
  variant,
  children,
  className = ""
}) => {
  const baseClasses = "flex items-center space-x-2 px-4 py-2 rounded font-semibold text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variantClasses = {
    process: "bg-green-600 text-white hover:bg-green-700 focus:ring-green-500 shadow",
    refresh: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 shadow"
  };

  const getIcon = () => {
    if (variant === 'process') {
      return <Play className={`w-4 h-4 ${loading ? 'animate-pulse' : ''}`} />;
    }
    return <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />;
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
    >
      {getIcon()}
      <span>{children}</span>
    </button>
  );
};

// Loading Skeleton Component
export const DayendSkeleton: React.FC = () => {
  return (
    <div className="animate-pulse">
      <div className="h-8 bg-gray-200 rounded mb-4"></div>
      {[...Array(5)].map((_, index) => (
        <div key={index} className="flex justify-between py-3 px-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="h-6 bg-gray-200 rounded w-1/4"></div>
        </div>
      ))}
    </div>
  );
};

// Error Display Component
interface ErrorDisplayProps {
  error: string;
  onRetry?: () => void;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ error, onRetry }) => {
  return (
    <div className="bg-red-50 border border-red-200 rounded p-4 text-center shadow-sm">
      <div className="text-red-800 font-semibold mb-2">Error</div>
      <div className="text-red-600 mb-3">{error}</div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors shadow"
        >
          Retry
        </button>
      )}
    </div>
  );
};

// Status Indicator Component
interface StatusIndicatorProps {
  isProcessing: boolean;
  isBalanced?: boolean;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ 
  isProcessing, 
  isBalanced = true 
}) => {
  if (isProcessing) {
    return (
      <div className="flex items-center space-x-2 text-blue-600">
        <div className="w-3 h-3 bg-blue-600 rounded-full animate-pulse"></div>
        <span className="text-sm font-medium">Processing...</span>
      </div>
    );
  }

  return (
    <div className={`flex items-center space-x-2 ${
      isBalanced ? 'text-green-600' : 'text-red-600'
    }`}>
      <div className={`w-3 h-3 rounded-full ${
        isBalanced ? 'bg-green-600' : 'bg-red-600'
      }`}></div>
      <span className="text-sm font-medium">
        {isBalanced ? 'Balanced' : 'Unbalanced'}
      </span>
    </div>
  );
};

// Main DayEnd Component
const DayEnd: React.FC = () => {
  const {
    dayendData,
    isProcessing,
    isLoading,
    error,
    processDayend,
    refreshData,
  } = useDayend();

  const { isBalanced, difference } = useDayendCalculations(dayendData);

  if (isLoading) {
    return (
      <div className="h-screen bg-white flex items-center justify-center">
        <div className="max-w-4xl w-full p-3">
          <DayendSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen bg-white flex items-center justify-center">
        <div className="max-w-4xl w-full p-3">
          <ErrorDisplay error={error} onRetry={refreshData} />
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-white flex flex-col overflow-auto">
      <div className="max-w-4xl mx-auto w-full p-3">
        <div className="bg-white rounded shadow-lg border border-gray-200 p-4">
          <div className="flex justify-between items-start mb-3 pb-3 border-b border-gray-200">
            <div>
              <h1 className="text-xl font-bold text-gray-800">Day End Process</h1>
              <p className="text-sm text-gray-500 mt-1">Finalize daily transactions and prepare for the next business day.</p>
            </div>
            <StatusIndicator isProcessing={isProcessing} isBalanced={isBalanced} />
          </div>

          <div className="space-y-2 mb-4 bg-gray-50 p-4 rounded shadow-sm">
        <DayendDisplayRow label="Business Date" value={dayendData.date} isDate />
        <DayendDisplayRow label="Opening Balance" value={dayendData.openingBalance} isAmount />
        <DayendDisplayRow label="Total Credit (+)" value={dayendData.totalCredit} isAmount className="font-semibold text-green-700" />
        <DayendDisplayRow label="Total Debit (-)" value={dayendData.totalDebit} isAmount className="font-semibold text-red-700" />
        <DayendDisplayRow label="System Closing Balance" value={dayendData.closingBalance} isAmount />
        {!isBalanced && (
          <DayendDisplayRow 
            label="Difference" 
            value={difference} 
            isAmount 
            className="bg-red-100 rounded-lg font-bold"
          />
        )}
      </div>

          <div className="flex flex-col sm:flex-row justify-end items-center space-y-2 sm:space-y-0 sm:space-x-3 pt-3 border-t border-gray-200">
            <ActionButton
              onClick={refreshData}
              loading={isLoading && !isProcessing}
              disabled={isProcessing}
              variant="refresh"
            >
              Refresh
            </ActionButton>
            <ActionButton
              onClick={processDayend}
              loading={isProcessing}
              disabled={!isBalanced || isProcessing || isLoading}
              variant="process"
            >
              {isProcessing ? 'Processing...' : 'Process Day End'}
            </ActionButton>
          </div>
          
          {!isBalanced && !isProcessing && (
            <div className="mt-3 p-3 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 rounded-r">
              <p className="font-bold">Attention:</p>
              <p>The system is currently unbalanced. Day End process cannot be initiated. Please review transactions to resolve the discrepancy.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DayEnd;
