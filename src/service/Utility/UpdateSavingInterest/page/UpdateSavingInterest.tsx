import React, { useState, useEffect } from 'react';
import { 
  Calculator, 
  DollarSign, 
  Users, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  FileText,
  Play,
  Eye,
  RefreshCw,
  Info
} from 'lucide-react';
import { apiService } from '../../../../services/api';

interface InterestCalculationResult {
  memberNumber: string;
  memberName: string;
  accountNumber: string; 
  openingBalance: number;
  averageBalance: number;
  interestAmount: number;
  closingBalance: number;
  days: number;
}

interface InterestRunSummary {
  totalMembers: number;
  totalInterestAmount: number;
  fromDate: string;
  toDate: string;
  interestRate: number;
  voucherNumber: string;
  calculationDate: string;
  memberCalculations: InterestCalculationResult[];
}

interface InterestHistory {
  id: number;
  intType: string;
  fromDate: string;
  toDate: string;
  rate: number;
  totalAmount: number;
  memberCount: number;
}

const UpdateSavingInterest: React.FC = () => {
  const [formData, setFormData] = useState({
    fromDate: '',
    toDate: '',
    interestRate: 4.0,
    accountHead: 'A1001',
    voucherNumber: '',
    narration: '',
  });
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [previewResult, setPreviewResult] = useState<InterestRunSummary | null>(null);
  const [interestHistory, setInterestHistory] = useState<InterestHistory[]>([]);
  const [currentRate, setCurrentRate] = useState<number>(4.0);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      // Load current interest rate
      const rateResponse = await apiService.getCurrentInterestRate();
      if (rateResponse.success && rateResponse.data) {
        const rate = rateResponse.data.data?.rate || rateResponse.data.rate || 4.0;
        setCurrentRate(rate);
        setFormData(prev => ({ ...prev, interestRate: rate }));
      }

      // Load interest history
      const historyResponse = await apiService.getInterestHistory();
      if (historyResponse.success && historyResponse.data) {
        const history = historyResponse.data.data || historyResponse.data || [];
        setInterestHistory(Array.isArray(history) ? history : []);
      }

      // Set default dates (current quarter)
      const now = new Date();
      const currentQuarter = Math.floor(now.getMonth() / 3);
      const quarterStart = new Date(now.getFullYear(), currentQuarter * 3, 1);
      const quarterEnd = new Date(now.getFullYear(), (currentQuarter + 1) * 3, 0);

      setFormData(prev => ({
        ...prev,
        fromDate: quarterStart.toISOString().split('T')[0] || '',
        toDate: quarterEnd.toISOString().split('T')[0] || '',
      }));

    } catch (error) {
      console.error('Error loading initial data:', error);
    }
  };

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setValidationResult(null);
    setPreviewResult(null);
    setError(null);
    setSuccess(null);
  };

  const validateParameters = async () => {
    if (!formData.fromDate || !formData.toDate || !formData.interestRate) {
      setError('Please fill in all required fields');
      return;
    }

    setIsValidating(true);
    setError(null);

    try {
      const response = await apiService.validateInterestParameters(formData);
      if (response.success && response.data) {
        const result = response.data.data || response.data;
        setValidationResult(result);
        if (!result.valid) {
          setError(result.message);
        }
      } else {
        setError(response.error || 'Validation failed');
      }
    } catch (error) {
      setError('Failed to validate parameters');
    } finally {
      setIsValidating(false);
    }
  };

  const previewCalculation = async () => {
    if (!validationResult?.valid) {
      setError('Please validate parameters first');
      return;
    }

    setIsPreviewing(true);
    setError(null);

    try {
      const response = await apiService.previewInterestCalculation(formData);
      if (response.success && response.data) {
        const result = response.data.data || response.data;
        setPreviewResult(result);
      } else {
        setError(response.error || 'Preview failed');
      }
    } catch (error) {
      setError('Failed to generate preview');
    } finally {
      setIsPreviewing(false);
    }
  };

  const processInterest = async () => {
    if (!validationResult?.valid) {
      setError('Please validate parameters first');
      return;
    }

    const confirmMessage = `This will calculate and credit interest to all eligible members for the period ${formData.fromDate} to ${formData.toDate}. This action cannot be undone. Continue?`;
    if (!confirm(confirmMessage)) {
      return;
    }

    setIsProcessing(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await apiService.updateSavingInterest(formData);
      if (response.success && response.data) {
        const result = response.data.data || response.data;
        setSuccess(`Interest calculation completed successfully! 
                   Total Members: ${result.totalMembers}
                   Total Interest: ₹${formatCurrency(result.totalInterestAmount)}
                   Voucher Number: ${result.voucherNumber}`);
        
        // Reload history
        await loadInitialData();
        
        // Reset form
        setValidationResult(null);
        setPreviewResult(null);
      } else {
        setError(response.error || 'Interest calculation failed');
      }
    } catch (error) {
      setError('Failed to process interest calculation');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Calculator className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Update Saving Interest</h1>
              <p className="text-gray-600">Calculate and credit interest to savings accounts</p>
            </div>
          </div>

          {/* Current Rate Display */}
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Info className="w-4 h-4" />
            <span>Current Interest Rate: {currentRate}% per annum</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Interest Calculation Parameters</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    From Date *
                  </label>
                  <input
                    type="date"
                    value={formData.fromDate}
                    onChange={(e) => handleInputChange('fromDate', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    To Date *
                  </label>
                  <input
                    type="date"
                    value={formData.toDate}
                    onChange={(e) => handleInputChange('toDate', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Interest Rate (% per annum) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={formData.interestRate}
                    onChange={(e) => handleInputChange('interestRate', parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Account Head
                  </label>
                  <input
                    type="text"
                    value={formData.accountHead}
                    onChange={(e) => handleInputChange('accountHead', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Voucher Number
                  </label>
                  <input
                    type="text"
                    value={formData.voucherNumber}
                    onChange={(e) => handleInputChange('voucherNumber', e.target.value)}
                    placeholder="Auto-generated if empty"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Narration
                  </label>
                  <input
                    type="text"
                    value={formData.narration}
                    onChange={(e) => handleInputChange('narration', e.target.value)}
                    placeholder="Interest calculation narration"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={validateParameters}
                  disabled={isValidating}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isValidating ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4" />
                  )}
                  Validate Parameters
                </button>

                <button
                  onClick={previewCalculation}
                  disabled={isPreviewing || !validationResult?.valid}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isPreviewing ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                  Preview Calculation
                </button>

                <button
                  onClick={processInterest}
                  disabled={isProcessing || !validationResult?.valid}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  Process Interest
                </button>
              </div>

              {/* Status Messages */}
              {error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                    <span className="text-red-800">{error}</span>
                  </div>
                </div>
              )}

              {success && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-md">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <div className="text-green-800 whitespace-pre-line">{success}</div>
                  </div>
                </div>
              )}

              {/* Validation Result */}
              {validationResult && (
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
                  <h3 className="font-medium text-blue-900 mb-2">Validation Result</h3>
                  <div className="text-sm text-blue-800">
                    <p>Status: {validationResult.valid ? 'Valid' : 'Invalid'}</p>
                    <p>Eligible Members: {validationResult.eligibleMembers || 0}</p>
                    <p>Period: {validationResult.days || 0} days</p>
                    {validationResult.message && <p>Message: {validationResult.message}</p>}
                  </div>
                </div>
              )}
            </div>

            {/* Preview Results */}
            {previewResult && (
              <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Calculation Preview</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-blue-600" />
                      <span className="text-sm font-medium text-blue-900">Total Members</span>
                    </div>
                    <p className="text-2xl font-bold text-blue-900">{previewResult.totalMembers}</p>
                  </div>

                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-green-600" />
                      <span className="text-sm font-medium text-green-900">Total Interest</span>
                    </div>
                    <p className="text-2xl font-bold text-green-900">₹{formatCurrency(previewResult.totalInterestAmount)}</p>
                  </div>

                  <div className="bg-purple-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-purple-600" />
                      <span className="text-sm font-medium text-purple-900">Interest Rate</span>
                    </div>
                    <p className="text-2xl font-bold text-purple-900">{previewResult.interestRate}%</p>
                  </div>

                  <div className="bg-orange-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-orange-600" />
                      <span className="text-sm font-medium text-orange-900">Period</span>
                    </div>
                    <p className="text-lg font-bold text-orange-900">
                      {formatDate(previewResult.fromDate)} - {formatDate(previewResult.toDate)}
                    </p>
                  </div>
                </div>

                {/* Member Calculations Table */}
                {previewResult.memberCalculations && previewResult.memberCalculations.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Member
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Account
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Opening Balance
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Average Balance
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Interest Amount
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Days
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {previewResult.memberCalculations.slice(0, 10).map((calc, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div>
                                <div className="text-sm font-medium text-gray-900">{calc.memberName}</div>
                                <div className="text-sm text-gray-500">{calc.memberNumber}</div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {calc.accountNumber}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              ₹{formatCurrency(calc.openingBalance)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              ₹{formatCurrency(calc.averageBalance)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                              ₹{formatCurrency(calc.interestAmount)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {calc.days}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {previewResult.memberCalculations.length > 10 && (
                      <div className="px-6 py-3 bg-gray-50 text-sm text-gray-500">
                        Showing first 10 of {previewResult.memberCalculations.length} members
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Interest History */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Interest Runs</h3>
              
              {interestHistory.length > 0 ? (
                <div className="space-y-3">
                  {interestHistory.slice(0, 5).map((history) => (
                    <div key={history.id} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-900">{history.intType}</span>
                        <span className="text-sm text-gray-500">{history.rate}%</span>
                      </div>
                      <div className="text-xs text-gray-600">
                        <p>{formatDate(history.fromDate)} - {formatDate(history.toDate)}</p>
                        <p>{history.memberCount} members • ₹{formatCurrency(history.totalAmount)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No interest runs found</p>
              )}
            </div>

            {/* Help & Guidelines */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Guidelines</h3>
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-start gap-2">
                  <FileText className="w-4 h-4 mt-0.5 text-blue-600" />
                  <p>Interest is calculated on daily balance basis</p>
                </div>
                <div className="flex items-start gap-2">
                  <FileText className="w-4 h-4 mt-0.5 text-blue-600" />
                  <p>Minimum balance criteria applies as per rules</p>
                </div>
                <div className="flex items-start gap-2">
                  <FileText className="w-4 h-4 mt-0.5 text-blue-600" />
                  <p>Always validate parameters before processing</p>
                </div>
                <div className="flex items-start gap-2">
                  <FileText className="w-4 h-4 mt-0.5 text-blue-600" />
                  <p>Use preview to verify calculations</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpdateSavingInterest;
