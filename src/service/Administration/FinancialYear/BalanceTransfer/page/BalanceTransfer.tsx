import React, { useState } from 'react';
import { ArrowRightLeft, X, Building2, DollarSign, Calendar, CheckCircle } from 'lucide-react';

interface BalanceTransferProps {
  className?: string;
}

interface TransferData {
  fromAccount: string;
  toAccount: string;
  amount: string;
  transferDate: string;
  description: string;
}

interface FormErrors {
  fromAccount?: string;
  toAccount?: string;
  amount?: string;
  transferDate?: string;
  description?: string;
  general?: string;
}

const BalanceTransfer: React.FC<BalanceTransferProps> = ({
  className = ''
}) => {
  const [transferData, setTransferData] = useState<TransferData>({
    fromAccount: '',
    toAccount: '',
    amount: '',
    transferDate: new Date().toISOString().split('T')[0],
    description: ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const updateField = (field: keyof TransferData, value: string) => {
    setTransferData(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!transferData.fromAccount.trim()) {
      newErrors.fromAccount = 'From account is required';
    }

    if (!transferData.toAccount.trim()) {
      newErrors.toAccount = 'To account is required';
    }

    if (transferData.fromAccount === transferData.toAccount) {
      newErrors.toAccount = 'To account must be different from From account';
    }

    if (!transferData.amount.trim()) {
      newErrors.amount = 'Amount is required';
    } else if (isNaN(Number(transferData.amount)) || Number(transferData.amount) <= 0) {
      newErrors.amount = 'Please enter a valid amount greater than 0';
    }

    if (!transferData.transferDate) {
      newErrors.transferDate = 'Transfer date is required';
    }

    if (!transferData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleTransfer = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      setShowConfirmation(true);
      
      // Reset form after successful transfer
      setTimeout(() => {
        setShowConfirmation(false);
        handleReset();
      }, 3000);
    } catch (error) {
      setErrors({ general: 'Failed to process balance transfer. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setTransferData({
      fromAccount: '',
      toAccount: '',
      amount: '',
      transferDate: new Date().toISOString().split('T')[0],
      description: ''
    });
    setErrors({});
  };

  const isFormValid = (): boolean => {
    return !!(transferData.fromAccount.trim() && 
           transferData.toAccount.trim() && 
           transferData.amount.trim() && 
           transferData.transferDate && 
           transferData.description.trim() &&
           transferData.fromAccount !== transferData.toAccount &&
           !isNaN(Number(transferData.amount)) && 
           Number(transferData.amount) > 0);
  };

  if (showConfirmation) {
    return (
      <div className={`h-screen flex flex-col overflow-auto bg-slate-50 p-3 ${className}`}>
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg border border-green-300 overflow-hidden">
            <div className="bg-green-600 px-4 py-4 text-center">
              <CheckCircle className="w-16 h-16 text-white mx-auto mb-3" />
              <h1 className="text-white font-semibold text-xl">Transfer Successful!</h1>
            </div>
            <div className="p-6 text-center">
              <p className="text-slate-700 mb-3">
                Balance transfer of <strong>₹{transferData.amount}</strong> has been processed successfully.
              </p>
              <p className="text-slate-600 text-sm">
                From: <strong>{transferData.fromAccount}</strong> → To: <strong>{transferData.toAccount}</strong>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`h-screen flex flex-col overflow-auto bg-slate-50 ${className}`}>
      <div className="max-w-4xl mx-auto p-3">
        {/* Window Container */}
        <div className="bg-white rounded-lg shadow-lg border border-slate-200 overflow-hidden">

          {/* Main Content Area */}
          <div className="p-4 bg-white">

            <form onSubmit={(e) => { e.preventDefault(); handleTransfer(); }} className="space-y-3">

              {/* Transfer Details Section */}
              <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 shadow-sm">
                <h2 className="text-purple-700 font-semibold text-sm sm:text-base mb-3 flex items-center gap-2">
                  <Building2 className="w-4 h-4" />
                  Transfer Details
                </h2>

                <div className="space-y-3">

                  {/* From Account */}
                  <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-6">
                    <label className="text-purple-700 font-semibold text-sm sm:text-base min-w-fit lg:w-32">
                      From Account
                    </label>
                    <input
                      type="text"
                      value={transferData.fromAccount}
                      onChange={(e) => updateField('fromAccount', e.target.value)}
                      className={`flex-1 max-w-lg px-3 py-2 border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 text-sm ${errors.fromAccount ? 'border-red-300 focus:border-red-400' : 'border-slate-200 focus:border-blue-500'
                        }`}
                      placeholder="Enter source account number"
                    />
                  </div>
                  {errors.fromAccount && (
                    <p className="text-red-500 text-sm lg:ml-38">{errors.fromAccount}</p>
                  )}

                  {/* To Account */}
                  <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-6">
                    <label className="text-purple-700 font-semibold text-sm sm:text-base min-w-fit lg:w-32">
                      To Account
                    </label>
                    <input
                      type="text"
                      value={transferData.toAccount}
                      onChange={(e) => updateField('toAccount', e.target.value)}
                      className={`flex-1 max-w-lg px-3 py-2 border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 text-sm ${errors.toAccount ? 'border-red-300 focus:border-red-400' : 'border-slate-200 focus:border-blue-500'
                        }`}
                      placeholder="Enter destination account number"
                    />
                  </div>
                  {errors.toAccount && (
                    <p className="text-red-500 text-sm lg:ml-38">{errors.toAccount}</p>
                  )}

                  {/* Amount */}
                  <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-6">
                    <label className="text-purple-700 font-semibold text-sm sm:text-base min-w-fit lg:w-32 flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      Amount
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={transferData.amount}
                      onChange={(e) => updateField('amount', e.target.value)}
                      className={`flex-1 max-w-lg px-3 py-2 border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 text-sm ${errors.amount ? 'border-red-300 focus:border-red-400' : 'border-slate-200 focus:border-blue-500'
                        }`}
                      placeholder="Enter transfer amount"
                    />
                  </div>
                  {errors.amount && (
                    <p className="text-red-500 text-sm lg:ml-38">{errors.amount}</p>
                  )}

                  {/* Transfer Date */}
                  <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-6">
                    <label className="text-purple-700 font-semibold text-sm sm:text-base min-w-fit lg:w-32 flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Transfer Date
                    </label>
                    <input
                      type="date"
                      value={transferData.transferDate}
                      onChange={(e) => updateField('transferDate', e.target.value)}
                      className={`flex-1 max-w-lg px-3 py-2 border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 text-sm ${errors.transferDate ? 'border-red-300 focus:border-red-400' : 'border-slate-200 focus:border-blue-500'
                        }`}
                    />
                  </div>
                  {errors.transferDate && (
                    <p className="text-red-500 text-sm lg:ml-38">{errors.transferDate}</p>
                  )}

                  {/* Description */}
                  <div className="flex flex-col lg:flex-row lg:items-start gap-3 lg:gap-6">
                    <label className="text-purple-700 font-semibold text-sm sm:text-base min-w-fit lg:w-32 lg:pt-3">
                      Description
                    </label>
                    <textarea
                      value={transferData.description}
                      onChange={(e) => updateField('description', e.target.value)}
                      rows={3}
                      className={`flex-1 max-w-lg px-3 py-2 border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 text-sm resize-none ${errors.description ? 'border-red-300 focus:border-red-400' : 'border-slate-200 focus:border-blue-500'
                        }`}
                      placeholder="Enter transfer description or purpose"
                    />
                  </div>
                  {errors.description && (
                    <p className="text-red-500 text-sm lg:ml-38">{errors.description}</p>
                  )}
                </div>
              </div>

              {/* General Error Display */}
              {errors.general && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-700 text-sm">{errors.general}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-center items-center gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isLoading}
                  className="flex items-center gap-2 w-full sm:w-auto px-5 py-2 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 text-white font-medium rounded-lg shadow-sm transition-all duration-200 disabled:cursor-not-allowed text-sm"
                >
                  <X className="w-4 h-4" />
                  Reset Form
                </button>
                <button
                  type="submit"
                  disabled={!isFormValid() || isLoading}
                  className="flex items-center gap-2 w-full sm:w-auto px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-lg shadow-sm transition-all duration-200 disabled:cursor-not-allowed text-sm"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <ArrowRightLeft className="w-4 h-4" />
                      Process Transfer
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Info Section */}
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg shadow-sm">
              <p className="text-blue-800 text-sm">
                <strong>Note:</strong> Balance transfers are processed immediately. Please ensure all account details are correct before proceeding.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BalanceTransfer;
