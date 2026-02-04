import React, { useState, useEffect } from 'react';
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

interface RDAccountData {
  accountNumber: string;
  memberId: string;
  monthlyInstallment: number;
  interestRate: number;
  startDate: string;
  maturityDate: string;
  tenureMonths: number;
  maturityAmount: number;
  totalDeposited: number;
  installmentsPaid: number;
  status: string;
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

const PrematureInformationRD: React.FC = () => {
  const [memberNo, setMemberNo] = useState('');
  const [selectedMember, setSelectedMember] = useState<MemberData | null>(null);
  const [rdAccounts, setRdAccounts] = useState<RDAccountData[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<RDAccountData | null>(null);
  const [calculationResult, setCalculationResult] = useState<PrematureCalculation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMemberLookup, setShowMemberLookup] = useState(false);

  // Handle member selection
  const handleMemberSelect = async (member: any) => {
    const memberData: MemberData = {
      memberNo: member.memberNo,
      name: member.memberName || member.name,
      basicPay: parseFloat(member.basicPay || '0'),
      officeName: member.officeName || ''
    };

    setSelectedMember(memberData);
    setMemberNo(member.memberNo);
    setShowMemberLookup(false);

    await fetchRDAccounts(member.memberNo);
  };

  // Handle member number input
  const handleMemberNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    setMemberNo(value);

    if (!value) {
      resetData();
    }
  };

  // Handle member number validation
  const handleMemberNumberBlur = async () => {
    if (memberNo && !selectedMember) {
      await validateMember(memberNo);
    }
  };

  // Handle Enter key press
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && memberNo.trim()) {
      validateMember(memberNo);
    }
  };

  // Validate member
  const validateMember = async (memberNumber: string) => {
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
          await fetchRDAccounts(memberNumber);
        } else {
          setError('Member not found. Please check the member number.');
          resetData();
        }
      }
    } catch (error) {
      console.error('Error validating member:', error);
      setError('Failed to validate member. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch RD accounts
  const fetchRDAccounts = async (memberNumber: string) => {
    setLoading(true);
    setError(null);
    console.log('🔍 Fetching RD accounts for member:', memberNumber);

    try {
      const response = await apiService.searchRDAccounts(memberNumber);
      console.log('📊 RD API Response:', response);

      if (response.success && response.data && response.data.length > 0) {
        console.log('✅ RD accounts found:', response.data.length);
        // Convert string values to numbers for proper handling
        const processedAccounts = response.data.map(account => ({
          ...account,
          monthlyInstallment: parseFloat(account.monthlyInstallment || '0'),
          interestRate: parseFloat(account.interestRate || '0'),
          maturityAmount: parseFloat(account.maturityAmount || '0'),
          totalDeposited: parseFloat(account.totalDeposited || '0'),
          installmentsPaid: parseInt(account.installmentsPaid || '0'),
          tenureMonths: parseInt(account.tenureMonths || '0')
        }));
        setRdAccounts(processedAccounts);
        setError(null);
      } else {
        console.log('❌ No RD accounts in response');
        setRdAccounts([]);
        setError('No RD accounts found for this member.');
      }
    } catch (error) {
      console.error('❌ Error fetching RD accounts:', error);
      setError('Failed to fetch RD accounts. Please try again.');
      setRdAccounts([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle account selection
  const handleAccountSelect = (accountNo: string) => {
    const account = rdAccounts.find(acc => acc.accountNumber === accountNo);
    if (account) {
      setSelectedAccount(account);
      setCalculationResult(null);
      setError(null);
    }
  };

  // Calculate premature withdrawal
  const calculatePremature = async () => {
    if (!selectedAccount) {
      setError('Please select an RD account first.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const startDate = dayjs(selectedAccount.startDate);
      const currentDate = dayjs();

      const monthsCompleted = currentDate.diff(startDate, 'month', true);

      // Calculate premature penalty (1% reduction)
      const originalRate = selectedAccount.interestRate;
      const prematureRate = Math.max(0, originalRate - 1.0);
      const penalty = originalRate - prematureRate;

      // Calculate amounts
      const estimatedInstallmentsPaid = Math.floor(monthsCompleted);
      const totalDeposited = selectedAccount.monthlyInstallment * estimatedInstallmentsPaid;
      const timeInYears = monthsCompleted / 12;

      // Simple interest calculation
      const interestEarned = (totalDeposited * prematureRate * timeInYears) / 100;
      const totalAmount = totalDeposited + interestEarned;

      const calculation: PrematureCalculation = {
        duration: Math.floor(monthsCompleted),
        applicableInterestRate: prematureRate,
        balance: totalDeposited,
        product: totalDeposited,
        interest: interestEarned,
        total: totalAmount,
        penalty: penalty
      };

      setCalculationResult(calculation);

    } catch (error) {
      console.error('Error calculating premature withdrawal:', error);
      setError('Failed to calculate premature withdrawal. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Reset all data
  const resetData = () => {
    setSelectedMember(null);
    setRdAccounts([]);
    setSelectedAccount(null);
    setCalculationResult(null);
    setError(null);
  };

  // Reset form
  const resetForm = () => {
    setMemberNo('');
    resetData();
  };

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
  }, []);

  // Format currency
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      {/* Compact Header */}
      <div className="px-4 py-2 shadow-sm transition-colors duration-300" style={{ backgroundColor: 'var(--accent-color)' }}>
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-white" />
          <h1 className="text-lg font-semibold text-white">RD Premature Information</h1>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-2 mx-4 mt-2">
          <div className="flex items-center">
            <AlertCircle className="w-4 h-4 text-red-400 mr-2" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Main Content - Responsive Grid Layout */}
      <div className="flex-1 p-2 sm:p-4 overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 max-w-[1600px] mx-auto">

          {/* Member Selection - Stacking and Responsive */}
          <div className="col-span-1 md:col-span-1 lg:col-span-4 bg-white shadow-sm border flex flex-col" style={{ borderRadius: 'var(--corner-radius)' }}>
            <div className="px-3 py-2 shrink-0" style={{ backgroundColor: 'var(--accent-color)', borderTopLeftRadius: 'var(--corner-radius)', borderTopRightRadius: 'var(--corner-radius)' }}>
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-white" />
                <h2 className="text-sm font-medium text-white truncate">Member Selection</h2>
              </div>
            </div>

            <div className="p-3 space-y-3 flex-1">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={memberNo}
                  onChange={handleMemberNumberChange}
                  onBlur={handleMemberNumberBlur}
                  onKeyDown={handleKeyPress}
                  placeholder="Member No"
                  className="flex-1 min-w-0 px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                />
                <button
                  onClick={() => setShowMemberLookup(true)}
                  className="px-3 py-1.5 text-white rounded hover:opacity-90 text-sm flex-shrink-0 transition-all active:scale-95"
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
            <div className="px-3 py-2 shrink-0" style={{ backgroundColor: 'var(--accent-color)', borderTopLeftRadius: 'var(--corner-radius)', borderTopRightRadius: 'var(--corner-radius)', filter: 'brightness(0.95)' }}>
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-white" />
                <h2 className="text-sm font-medium text-white truncate">RD Account Information</h2>
              </div>
            </div>

            <div className="p-3 space-y-3 flex-1">
              {selectedMember && rdAccounts.length > 0 ? (
                <>
                  <select
                    value={selectedAccount?.accountNumber || ''}
                    onChange={(e) => handleAccountSelect(e.target.value)}
                    className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-green-500 bg-white"
                  >
                    <option value="">Select Account</option>
                    {rdAccounts.map((account) => (
                      <option key={account.accountNumber} value={account.accountNumber}>
                        {account.accountNumber} - ₹{account.monthlyInstallment}/m
                      </option>
                    ))}
                  </select>

                  {selectedAccount && (
                    <div className="bg-green-50 rounded p-3 border border-green-200 animate-in fade-in">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-0.5">
                          <span className="text-[10px] uppercase font-bold text-green-600 tracking-wider">Start Date</span>
                          <p className="text-sm font-semibold text-green-900">{dayjs(selectedAccount.startDate).format('DD/MM/YY')}</p>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-[10px] uppercase font-bold text-green-600 tracking-wider">Interest Rate</span>
                          <p className="text-sm font-semibold text-green-900">{selectedAccount.interestRate}%</p>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-[10px] uppercase font-bold text-green-600 tracking-wider">Installment</span>
                          <p className="text-sm font-semibold text-green-900">₹{selectedAccount.monthlyInstallment}</p>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-[10px] uppercase font-bold text-green-600 tracking-wider">Maturity</span>
                          <p className="text-sm font-semibold text-green-900">{dayjs(selectedAccount.maturityDate).format('DD/MM/YY')}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex items-center justify-center p-6 bg-gray-50 rounded-lg border border-dashed border-gray-200 text-gray-500 text-sm italic">
                  {selectedMember ? 'No active RD accounts found' : 'Please select a member first'}
                </div>
              )}
            </div>
          </div>

          {/* Results & Actions */}
          <div className="col-span-1 md:col-span-2 lg:col-span-4 space-y-4">

            {/* Action Buttons */}
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="px-3 py-2" style={{ backgroundColor: 'var(--accent-color)', borderTopLeftRadius: 'var(--corner-radius)', borderTopRightRadius: 'var(--corner-radius)', filter: 'brightness(0.9)' }}>
                <h2 className="text-sm font-medium text-white flex items-center gap-2">
                  <RefreshCw className="w-4 h-4" />
                  System Actions
                </h2>
              </div>
              <div className="p-3 grid grid-cols-2 gap-2">
                <button
                  onClick={calculatePremature}
                  disabled={!selectedAccount || loading}
                  className="px-4 py-2 text-white hover:opacity-90 disabled:opacity-50 text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md"
                  style={{ backgroundColor: 'var(--accent-color)', borderRadius: 'var(--corner-radius)' }}
                >
                  {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Calculator className="w-4 h-4" />}
                  {loading ? '...' : 'Calculate'}
                </button>

                <button
                  onClick={resetForm}
                  className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <RefreshCw className="w-4 h-4" />
                  Reset
                </button>
              </div>
            </div>

            {/* Results Section */}
            {calculationResult && (
              <div className="bg-white rounded-lg shadow-sm border animate-in zoom-in-95 duration-200" style={{ borderRadius: 'var(--corner-radius)' }}>
                <div className="px-3 py-2 border-b flex items-center justify-between" style={{ backgroundColor: 'var(--accent-soft)', borderTopLeftRadius: 'var(--corner-radius)', borderTopRightRadius: 'var(--corner-radius)' }}>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" style={{ color: 'var(--accent-color)' }} />
                    <h2 className="text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--accent-color)' }}>Final Summary</h2>
                  </div>
                </div>

                <div className="p-3 space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-blue-50/50 rounded-lg p-3 text-center border border-blue-100">
                      <p className="text-[10px] uppercase font-bold text-blue-600 tracking-wider">Duration</p>
                      <p className="text-lg font-black text-blue-900">{calculationResult.duration}<span className="text-xs ml-0.5">m</span></p>
                    </div>
                    <div className="bg-red-50/50 rounded-lg p-3 text-center border border-red-100">
                      <p className="text-[10px] uppercase font-bold text-red-600 tracking-wider">Penalty</p>
                      <p className="text-lg font-black text-red-900">{calculationResult.penalty.toFixed(1)}<span className="text-xs ml-0.5">%</span></p>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-sm bg-slate-50 p-2 rounded border border-slate-100">
                    <div className="flex justify-between py-1 border-b border-slate-200/50">
                      <span className="text-slate-500 font-medium">Principal Deposited</span>
                      <span className="font-bold text-slate-700">{formatCurrency(calculationResult.balance)}</span>
                    </div>

                    <div className="flex justify-between py-1 border-b border-slate-200/50">
                      <span className="text-slate-500 font-medium">Adjusted ROI</span>
                      <span className="font-bold text-orange-600">{calculationResult.applicableInterestRate.toFixed(2)}%</span>
                    </div>

                    <div className="flex justify-between py-1 border-b border-slate-200/50">
                      <span className="text-slate-500 font-medium">Accrued Interest</span>
                      <span className="font-bold text-emerald-600">{formatCurrency(calculationResult.interest)}</span>
                    </div>

                    <div className="flex justify-between py-2 mt-1">
                      <span className="font-black text-slate-800 uppercase text-xs">Total Payable</span>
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
                className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100"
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

export default PrematureInformationRD;