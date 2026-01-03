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
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 shadow-sm">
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

      {/* Main Content - Single Row Layout */}
      <div className="flex-1 p-4 overflow-hidden">
        <div className="grid grid-cols-12 gap-4 h-full">
          
          {/* Member Selection - 4 columns */}
          <div className="col-span-4 bg-white rounded-lg shadow border">
            <div className="bg-blue-600 px-3 py-2 rounded-t-lg">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-white" />
                <h2 className="text-sm font-medium text-white">Member</h2>
              </div>
            </div>
            
            <div className="p-3 space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={memberNo}
                  onChange={handleMemberNumberChange}
                  onBlur={handleMemberNumberBlur}
                  onKeyDown={handleKeyPress}
                  placeholder="Member Number"
                  className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                />
                <button
                  onClick={() => setShowMemberLookup(true)}
                  className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
              
              {selectedMember && (
                <div className="bg-blue-50 rounded p-2 border border-blue-200">
                  <p className="font-medium text-blue-900 text-sm">{selectedMember.name}</p>
                  <p className="text-xs text-blue-700">No: {selectedMember.memberNo}</p>
                  <p className="text-xs text-blue-600">Pay: {formatCurrency(selectedMember.basicPay)}</p>
                </div>
              )}
            </div>
          </div>

          {/* Account Selection - 4 columns */}
          <div className="col-span-4 bg-white rounded-lg shadow border">
            <div className="bg-green-600 px-3 py-2 rounded-t-lg">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-white" />
                <h2 className="text-sm font-medium text-white">RD Account</h2>
              </div>
            </div>
            
            <div className="p-3 space-y-3">
              {selectedMember && rdAccounts.length > 0 ? (
                <>
                  <select
                    value={selectedAccount?.accountNumber || ''}
                    onChange={(e) => handleAccountSelect(e.target.value)}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-green-500"
                  >
                    <option value="">Select Account</option>
                    {rdAccounts.map((account) => (
                      <option key={account.accountNumber} value={account.accountNumber}>
                        {account.accountNumber} - ₹{account.monthlyInstallment}/m
                      </option>
                    ))}
                  </select>
                  
                  {selectedAccount && (
                    <div className="bg-green-50 rounded p-2 border border-green-200 text-xs">
                      <div className="grid grid-cols-2 gap-1">
                        <div>
                          <span className="text-green-600">Start:</span>
                          <p className="text-green-900">{dayjs(selectedAccount.startDate).format('DD/MM/YY')}</p>
                        </div>
                        <div>
                          <span className="text-green-600">Rate:</span>
                          <p className="text-green-900">{selectedAccount.interestRate}%</p>
                        </div>
                        <div>
                          <span className="text-green-600">Monthly:</span>
                          <p className="text-green-900">₹{selectedAccount.monthlyInstallment}</p>
                        </div>
                        <div>
                          <span className="text-green-600">Maturity:</span>
                          <p className="text-green-900">{dayjs(selectedAccount.maturityDate).format('DD/MM/YY')}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-4 text-gray-500 text-sm">
                  {selectedMember ? 'No RD accounts found' : 'Select member first'}
                </div>
              )}
            </div>
          </div>

          {/* Results & Actions - 4 columns */}
          <div className="col-span-4 space-y-4">
            
            {/* Action Buttons */}
            <div className="bg-white rounded-lg shadow border">
              <div className="bg-orange-600 px-3 py-2 rounded-t-lg">
                <h2 className="text-sm font-medium text-white">Actions</h2>
              </div>
              <div className="p-3 space-y-2">
                <button
                  onClick={calculatePremature}
                  disabled={!selectedAccount || loading}
                  className="w-full px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 disabled:opacity-50 text-sm flex items-center justify-center gap-2"
                >
                  {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Calculator className="w-4 h-4" />}
                  {loading ? 'Calculating...' : 'Calculate'}
                </button>
                
                <button
                  onClick={resetForm}
                  className="w-full px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Reset
                </button>
              </div>
            </div>

            {/* Results */}
            {calculationResult && (
              <div className="bg-white rounded-lg shadow border">
                <div className="bg-green-600 px-3 py-2 rounded-t-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-white" />
                    <h2 className="text-sm font-medium text-white">Results</h2>
                  </div>
                </div>
                
                <div className="p-3 space-y-2">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-blue-50 rounded p-2 text-center">
                      <p className="text-blue-600 font-medium">Duration</p>
                      <p className="text-blue-900 font-bold">{calculationResult.duration}m</p>
                    </div>
                    <div className="bg-red-50 rounded p-2 text-center">
                      <p className="text-red-600 font-medium">Penalty</p>
                      <p className="text-red-900 font-bold">{calculationResult.penalty.toFixed(1)}%</p>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between py-1 border-b border-gray-100">
                      <span className="text-gray-600">Deposited</span>
                      <span className="font-semibold text-blue-600">{formatCurrency(calculationResult.balance)}</span>
                    </div>
                    
                    <div className="flex justify-between py-1 border-b border-gray-100">
                      <span className="text-gray-600">Rate</span>
                      <span className="font-semibold text-orange-600">{calculationResult.applicableInterestRate.toFixed(2)}%</span>
                    </div>
                    
                    <div className="flex justify-between py-1 border-b border-gray-100">
                      <span className="text-gray-600">Interest</span>
                      <span className="font-semibold text-green-600">{formatCurrency(calculationResult.interest)}</span>
                    </div>
                    
                    <div className="flex justify-between py-2 bg-green-50 rounded px-2 border-2 border-green-200">
                      <span className="font-semibold text-green-800">Total</span>
                      <span className="font-bold text-green-800">{formatCurrency(calculationResult.total)}</span>
                    </div>
                  </div>

                  <div className="bg-yellow-50 border border-yellow-200 rounded p-2">
                    <div className="flex items-start gap-1">
                      <AlertCircle className="w-3 h-3 text-yellow-600 flex-shrink-0 mt-0.5" />
                      <div className="text-xs text-yellow-800">
                        <p className="font-medium">Premature Withdrawal</p>
                        <p>Rate reduced by {calculationResult.penalty.toFixed(2)}% penalty.</p>
                      </div>
                    </div>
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