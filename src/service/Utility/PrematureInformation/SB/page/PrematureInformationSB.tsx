import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Calculator,
  User,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  X,
  Search
} from 'lucide-react';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';

interface MemberData {
  memberNo: string;
  name: string;
  basicPay: number;
  officeName: string;
}

interface SBAccountData {
  accountNumber: string;
  memberId: string;
  interestRate: number;
  currentBalance: number;
  openingDate: string;
  minimumBalance: number;
  status: string;
  lastTransactionDate: string;
}

interface PrematureCalculation {
  duration: number;
  applicableInterestRate: number;
  balance: number;
  product: number;
  interest: number;
  total: number;
  penalty: number;
}

const PrematureInformationSB: React.FC = () => {
  const [memberNo, setMemberNo] = useState('');
  const [selectedMember, setSelectedMember] = useState<MemberData | null>(null);
  const [sbAccounts, setSbAccounts] = useState<SBAccountData[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<SBAccountData | null>(null);
  const [calculationResult, setCalculationResult] = useState<PrematureCalculation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMemberLookup, setShowMemberLookup] = useState(false);

  // Reset all data
  const resetData = useCallback(() => {
    setSelectedMember(null);
    setSbAccounts([]);
    setSelectedAccount(null);
    setCalculationResult(null);
    setError(null);
  }, []);

  // Fetch SB accounts
  const fetchSBAccounts = useCallback(async (memberNumber: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiService.searchSBAccounts(memberNumber);

      if (response.success && response.data && response.data.length > 0) {
        // Convert string values to numbers for proper handling
        const processedAccounts = response.data.map(account => ({
          ...account,
          interestRate: parseFloat(account.interestRate),
          currentBalance: parseFloat(account.currentBalance),
          minimumBalance: parseFloat(account.minimumBalance || '1000')
        }));
        setSbAccounts(processedAccounts);
        setError(null);
      } else {
        setSbAccounts([]);
        setError('No SB accounts found for this member.');
      }
    } catch (error) {
      setError('Failed to fetch SB accounts. Please try again.');
      setSbAccounts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle member selection
  const handleMemberSelect = useCallback(async (member: any) => {
    const memberData: MemberData = {
      memberNo: member.memberNo,
      name: member.memberName || member.name,
      basicPay: parseFloat(member.basicPay || '0'),
      officeName: member.officeName || ''
    };

    setSelectedMember(memberData);
    setMemberNo(member.memberNo);
    setShowMemberLookup(false);

    await fetchSBAccounts(member.memberNo);
  }, [fetchSBAccounts]);

  // Handle member number input
  const handleMemberNumberChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    setMemberNo(value);

    if (!value) {
      resetData();
    }
  }, [resetData]);

  // Validate member
  const validateMember = useCallback(async (memberNumber: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiService.validateMember(memberNumber);
      if (response.success && response.data) {
        const memberInfo = response.data.data || response.data;
        if (memberInfo.exists) {
          const memberData: MemberData = {
            memberNo: memberNumber,
            name: memberInfo.memberName || '',
            basicPay: parseFloat(memberInfo.basicPay || '0'),
            officeName: memberInfo.officeName || ''
          };

          setSelectedMember(memberData);
          await fetchSBAccounts(memberNumber);
        } else {
          setError('Member not found. Please check the member number.');
          resetData();
        }
      }
    } catch (error) {
      setError('Failed to validate member. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [fetchSBAccounts, resetData]);

  // Handle member number validation
  const handleMemberNumberBlur = useCallback(async () => {
    if (memberNo && !selectedMember) {
      await validateMember(memberNo);
    }
  }, [memberNo, selectedMember, validateMember]);

  // Handle Enter key press
  const handleKeyPress = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && memberNo.trim()) {
      validateMember(memberNo);
    }
  }, [memberNo, validateMember]);



  // Handle account selection
  const handleAccountSelect = useCallback((accountNo: string) => {
    const account = sbAccounts.find(acc => acc.accountNumber === accountNo);
    if (account) {
      setSelectedAccount(account);
      setCalculationResult(null);
      setError(null);
    }
  }, [sbAccounts]);

  // Calculate premature withdrawal
  const calculatePremature = useCallback(async () => {
    if (!selectedAccount) {
      setError('Please select an SB account first.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const openingDate = dayjs(selectedAccount.openingDate);
      const currentDate = dayjs();

      const daysCompleted = currentDate.diff(openingDate, 'day');
      const yearsCompleted = daysCompleted / 365;

      // Calculate premature penalty (0.5% reduction for SB)
      const originalRate = selectedAccount.interestRate;
      const prematureRate = Math.max(0, originalRate - 0.5);
      const penalty = originalRate - prematureRate;

      // Calculate amounts
      const currentBalance = selectedAccount.currentBalance;

      // Simple interest calculation for the period
      const interestEarned = (currentBalance * prematureRate * yearsCompleted) / 100;
      const totalAmount = currentBalance + interestEarned;

      const calculation: PrematureCalculation = {
        duration: Math.floor(daysCompleted),
        applicableInterestRate: prematureRate,
        balance: currentBalance,
        product: currentBalance * yearsCompleted,
        interest: interestEarned,
        total: totalAmount,
        penalty: penalty
      };

      setCalculationResult(calculation);

    } catch (error) {
      setError('Failed to calculate premature withdrawal. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [selectedAccount]);

  // Reset form
  const resetForm = useCallback(() => {
    setMemberNo('');
    resetData();
  }, [resetData]);

  // Listen for member selection from lookup window
  useEffect(() => {
    if (window.electronAPI) {
      const handleMemberSelected = (_event: any, memberData: any) => {
        handleMemberSelect(memberData);
      };

      window.electronAPI.ipcRenderer?.on('member-selected', handleMemberSelected);

      return () => {
        window.electronAPI.ipcRenderer?.removeAllListeners('member-selected');
      };
    }
  }, [handleMemberSelect]);

  // Format currency
  const formatCurrency = useMemo(() => {
    return (amount: number): string => {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
      }).format(amount);
    };
  }, []);

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      {/* Compact Header */}
      <div className="px-6 py-3 shadow-sm transition-colors duration-300" style={{ backgroundColor: 'var(--accent-color)' }}>
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-white" />
          <h1 className="text-lg font-semibold text-white">SB Premature Information</h1>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-3 mx-6 mt-3">
          <div className="flex items-center">
            <AlertCircle className="w-4 h-4 text-red-400 mr-2" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Main Content - Responsive Grid Layout */}
      <div className="flex-1 px-6 py-6 overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 max-w-[1600px] mx-auto">

          {/* Member Selection - Stacking and Responsive */}
          <div className="col-span-1 md:col-span-1 lg:col-span-4 bg-white shadow-sm border flex flex-col" style={{ borderRadius: 'var(--corner-radius)' }}>
            <div className="px-6 py-3 shrink-0" style={{ backgroundColor: 'var(--accent-color)', borderTopLeftRadius: 'var(--corner-radius)', borderTopRightRadius: 'var(--corner-radius)' }}>
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-white" />
                <h2 className="text-sm font-medium text-white truncate">Member Selection</h2>
              </div>
            </div>

            <div className="p-4 space-y-4 flex-1">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={memberNo}
                  onChange={handleMemberNumberChange}
                  onBlur={handleMemberNumberBlur}
                  onKeyDown={handleKeyPress}
                  placeholder="Member Number"
                  className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  onClick={() => setShowMemberLookup(true)}
                  className="px-3 py-2 text-white rounded hover:opacity-90 text-sm flex-shrink-0 transition-all active:scale-95"
                  style={{ backgroundColor: 'var(--accent-color)', borderRadius: 'var(--corner-radius)' }}
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>

              {selectedMember && (
                <div className="bg-blue-50 rounded p-2 border border-blue-200 animate-in fade-in slide-in-from-top-1">
                  <p className="font-semibold text-blue-900 text-sm truncate">{selectedMember.name}</p>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1">
                    <p className="text-xs text-blue-700 font-medium">No: {selectedMember.memberNo}</p>
                    <p className="text-xs text-blue-600 font-medium">Pay: {formatCurrency(selectedMember.basicPay)}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Account Selection */}
          <div className="col-span-1 md:col-span-1 lg:col-span-4 bg-white shadow-sm border flex flex-col" style={{ borderRadius: 'var(--corner-radius)' }}>
            <div className="px-6 py-3 shrink-0" style={{ backgroundColor: 'var(--accent-color)', borderTopLeftRadius: 'var(--corner-radius)', borderTopRightRadius: 'var(--corner-radius)', filter: 'brightness(0.95)' }}>
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-white" />
                <h2 className="text-sm font-medium text-white truncate">SB Account Information</h2>
              </div>
            </div>

            <div className="p-4 space-y-4 flex-1">
              {selectedMember && sbAccounts.length > 0 ? (
                <>
                  <select
                    value={selectedAccount?.accountNumber || ''}
                    onChange={(e) => handleAccountSelect(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
                  >
                    <option value="">Select Account</option>
                    {sbAccounts.map((account) => (
                      <option key={account.accountNumber} value={account.accountNumber}>
                        {account.accountNumber} - ₹{account.currentBalance.toLocaleString()}
                      </option>
                    ))}
                  </select>

                  {selectedAccount && (
                    <div className="bg-green-50 rounded p-2 border border-green-200 text-xs mt-2">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-green-600 font-medium">Opening:</span>
                          <p className="text-green-900 font-bold">{dayjs(selectedAccount.openingDate).format('DD/MM/YY')}</p>
                        </div>
                        <div>
                          <span className="text-green-600 font-medium">Rate:</span>
                          <p className="text-green-900 font-bold">{selectedAccount.interestRate}%</p>
                        </div>
                        <div>
                          <span className="text-green-600 font-medium">Balance:</span>
                          <p className="text-green-900 font-bold">₹{selectedAccount.currentBalance.toLocaleString()}</p>
                        </div>
                        <div>
                          <span className="text-green-600 font-medium">Min Bal:</span>
                          <p className="text-green-900 font-bold">₹{selectedAccount.minimumBalance || 1000}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-gray-400 text-sm italic">
                  <Calculator className="w-8 h-8 mb-2 opacity-20" />
                  {selectedMember ? 'No SB accounts found' : 'Select member first'}
                </div>
              )}
            </div>
          </div>

          {/* Results & Actions */}
          <div className="col-span-1 md:col-span-2 lg:col-span-4 space-y-5">

            {/* Actions Card */}
            <div className="bg-white shadow-sm border flex flex-col" style={{ borderRadius: 'var(--corner-radius)' }}>
              <div className="px-6 py-3 shrink-0" style={{ backgroundColor: 'var(--accent-color)', borderTopLeftRadius: 'var(--corner-radius)', borderTopRightRadius: 'var(--corner-radius)', filter: 'brightness(0.9)' }}>
                <h2 className="text-sm font-medium text-white flex items-center gap-2">
                  <RefreshCw className="w-4 h-4" />
                  System Actions
                </h2>
              </div>
              <div className="p-4 space-y-3">
                <button
                  onClick={calculatePremature}
                  disabled={!selectedAccount || loading}
                  className="w-full px-4 py-2 text-white rounded hover:opacity-90 disabled:opacity-50 text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                  style={{ backgroundColor: 'var(--accent-color)', borderRadius: 'var(--corner-radius)' }}
                >
                  {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Calculator className="w-4 h-4" />}
                  {loading ? 'Calculating...' : 'Calculate Maturity'}
                </button>

                <button
                  onClick={resetForm}
                  className="w-full px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm flex items-center justify-center gap-2 transition-all"
                  style={{ borderRadius: 'var(--corner-radius)' }}
                >
                  <RefreshCw className="w-4 h-4" />
                  Reset Form
                </button>
              </div>
            </div>

            {/* Results Display */}
            {calculationResult && (
              <div className="bg-white shadow-sm border animate-in zoom-in-95 duration-300" style={{ borderRadius: 'var(--corner-radius)' }}>
                <div className="px-6 py-3 border-b flex items-center justify-between" style={{ backgroundColor: 'var(--accent-soft)', borderTopLeftRadius: 'var(--corner-radius)', borderTopRightRadius: 'var(--corner-radius)' }}>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" style={{ color: 'var(--accent-color)' }} />
                    <h2 className="text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--accent-color)' }}>Final Summary</h2>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-blue-50 rounded p-2 text-center border border-blue-100">
                      <p className="text-[10px] uppercase tracking-wider text-blue-600 font-bold">Duration</p>
                      <p className="text-lg font-black text-blue-900">{calculationResult.duration} Days</p>
                    </div>
                    <div className="bg-rose-50 rounded p-2 text-center border border-rose-100">
                      <p className="text-[10px] uppercase tracking-wider text-rose-600 font-bold">Penalty</p>
                      <p className="text-lg font-black text-rose-900">{calculationResult.penalty.toFixed(1)}%</p>
                    </div>
                  </div>

                  <div className="space-y-1 text-sm bg-slate-50 p-2 rounded border border-slate-100">
                    <div className="flex justify-between py-1 border-b border-slate-200/50">
                      <span className="text-slate-500 font-medium">Account Balance</span>
                      <span className="font-bold text-slate-700">{formatCurrency(calculationResult.balance)}</span>
                    </div>

                    <div className="flex justify-between py-1 border-b border-slate-200/50">
                      <span className="text-slate-500 font-medium">Applied Rate</span>
                      <span className="font-bold text-orange-600">{calculationResult.applicableInterestRate.toFixed(2)}%</span>
                    </div>

                    <div className="flex justify-between py-1 border-b border-slate-200/50">
                      <span className="text-slate-500 font-medium">Interest Earned</span>
                      <span className="font-bold text-emerald-600">{formatCurrency(calculationResult.interest)}</span>
                    </div>

                    <div className="flex justify-between py-2 mt-1">
                      <span className="font-black text-slate-800 uppercase text-xs">Net Payable</span>
                      <span className="text-lg font-black" style={{ color: 'var(--accent-color)' }}>{formatCurrency(calculationResult.total)}</span>
                    </div>
                  </div>

                  <div className="bg-amber-50 border border-amber-200 rounded p-2 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <p className="text-[10px] text-amber-800 leading-tight">
                      <span className="font-bold block uppercase mb-0.5">Note:</span>
                      Calculation based on premature withdrawal rules. Interest rate reduced by {calculationResult.penalty}% penalty charge for early closure.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Member Lookup Modal */}
      {showMemberLookup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-4/5 flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-semibold">Select Member</h2>
              </div>
              <button
                onClick={() => setShowMemberLookup(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <MemberLookup
                isModal={true}
                onSelect={handleMemberSelect}
                onClose={() => setShowMemberLookup(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrematureInformationSB;
