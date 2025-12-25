import React, { useState, useEffect } from 'react';
import { FileText, User, AlertCircle, X } from 'lucide-react';

interface BalanceItem {
  code: string;
  headName: string;
  balance: number;
  type: 'asset' | 'liability';
}

interface MemberBalanceData {
  memberNo: string;
  memberName: string;
  officeName: string;
  divisionRo: string;
  branch: string;
  basicPay: string;
  isActive: boolean;
  membershipDeposit: string;
  compulsoryDeposit: string;
  shareAmount: string;
  mdOpeningBalance: string;
  cdOpeningBalance: string;
  shareOpeningBalance: string;
  regularLoanBalance: string;
  emergencyLoanBalance: string;
  totalLoanBalance: string;
  fixedDepositBalance: string;
  recurringDepositBalance: string;
  savingsBankBalance: string;
  loanExecRec: string;
  suspenseBalance: string;
  totalAssets: string;
  totalLiabilities: string;
  netBalance: string;
  balanceItems?: BalanceItem[];
  lastUpdated: string;
  balanceDate: string;
}

const MemberBalance: React.FC = () => {
  const [memberNumber, setMemberNumber] = useState('');
  const [memberData, setMemberData] = useState<MemberBalanceData | null>(null);
  const [balances, setBalances] = useState<BalanceItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSearched, setIsSearched] = useState(false);
  const [lastSpaceTime, setLastSpaceTime] = useState<number>(0);

  const handleMemberLookup = () => {
    // Open member lookup window
    console.log('Opening member lookup window...');
    if (window.electronAPI && window.electronAPI.openNewWindow) {
      window.electronAPI.openNewWindow('/utility/member-balance/member-lookup');
      console.log('Member lookup window opened');
    } else {
      console.error('window.electronAPI.openNewWindow is not available');
    }
  };

  const handleMemberNoClick = () => {
    handleMemberLookup();
  };

  const handleMemberNoKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const currentTime = Date.now();

    // Check for double space (two spaces within 500ms)
    if (e.key === ' ') {
      if (currentTime - lastSpaceTime < 500) {
        e.preventDefault();
        handleMemberLookup();
        setLastSpaceTime(0); // Reset
      } else {
        setLastSpaceTime(currentTime);
      }
    } else if (e.key === 'Enter' && memberNumber.trim()) {
      handleSearch();
    }
  };

  const handleMemberNoChange = (value: string) => {
    // Only allow numbers (no decimals, no letters)
    const numbersOnly = value.replace(/[^0-9]/g, '');
    setMemberNumber(numbersOnly);
    
    // Clear previous data when member number changes
    setMemberData(null);
    setBalances([]);
    setError(null);
    setIsSearched(false);
  };

  const handleSearch = async (searchMemberNo?: string) => {
    const memberNoToSearch = searchMemberNo || memberNumber;
    
    if (!memberNoToSearch.trim()) {
      setError('Please enter a member number');
      return;
    }

    setIsLoading(true);
    setError(null);
    setIsSearched(true);

    try {
      console.log(`🔍 [FRONTEND] Searching for member: ${memberNoToSearch}`);
      
      const response = await fetch(`http://localhost:3000/api/v1/members/balance/${memberNoToSearch}`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('🎯 [FRONTEND] Raw API response:', result);

      // Handle wrapped response format: {success: true, data: {...}}
      let balanceData: MemberBalanceData;
      if (result.success && result.data) {
        balanceData = result.data;
      } else if (result.memberInfo) {
        // Handle the actual API response format from member.service.ts
        balanceData = {
          memberNo: result.memberInfo.memberNo,
          memberName: result.memberInfo.memberName,
          officeName: result.memberInfo.officeName,
          divisionRo: '',
          branch: '',
          basicPay: result.memberInfo.basicPay?.toString() || '0',
          isActive: result.memberInfo.isActive,
          membershipDeposit: '0',
          compulsoryDeposit: '0',
          shareAmount: '0',
          mdOpeningBalance: '0',
          cdOpeningBalance: '0',
          shareOpeningBalance: '0',
          regularLoanBalance: result.loans?.balances?.Regular?.toString() || '0',
          emergencyLoanBalance: result.loans?.balances?.Emergency?.toString() || '0',
          totalLoanBalance: result.loans?.totalBalance?.toString() || '0',
          fixedDepositBalance: '0',
          recurringDepositBalance: '0',
          savingsBankBalance: '0',
          loanExecRec: '0',
          suspenseBalance: '0',
          totalAssets: '0',
          totalLiabilities: result.loans?.totalBalance?.toString() || '0',
          netBalance: (-(result.loans?.totalBalance || 0)).toString(),
          lastUpdated: new Date().toISOString(),
          balanceDate: new Date().toISOString().split('T')[0]
        };
      } else {
        // Fallback to direct response
        balanceData = result;
      }
      
      console.log('🎯 [FRONTEND] Processed balance data:', balanceData);

      setMemberData(balanceData);

      // Use balanceItems from backend if available, otherwise convert legacy format
      let balanceItems: BalanceItem[] = [];
      
      if (balanceData.balanceItems && balanceData.balanceItems.length > 0) {
        // Use the detailed balance items from backend
        balanceItems = balanceData.balanceItems.filter(item => item.balance !== 0);
      } else {
        // Fallback to legacy format conversion
        balanceItems = [
          { code: 'MD', headName: 'Membership Deposit', balance: parseFloat(balanceData.membershipDeposit), type: 'asset' as const },
          { code: 'CD', headName: 'Compulsory Deposit', balance: parseFloat(balanceData.compulsoryDeposit), type: 'asset' as const },
          { code: 'SH', headName: 'Share Amount', balance: parseFloat(balanceData.shareAmount), type: 'asset' as const },
          { code: 'FD', headName: 'Fixed Deposit', balance: parseFloat(balanceData.fixedDepositBalance), type: 'asset' as const },
          { code: 'RD', headName: 'Recurring Deposit', balance: parseFloat(balanceData.recurringDepositBalance), type: 'asset' as const },
          { code: 'SB', headName: 'Savings Bank', balance: parseFloat(balanceData.savingsBankBalance || '0'), type: 'asset' as const },
          { code: 'RLN', headName: 'Regular Loan', balance: -parseFloat(balanceData.regularLoanBalance), type: 'liability' as const },
          { code: 'ELN', headName: 'Emergency Loan', balance: -parseFloat(balanceData.emergencyLoanBalance), type: 'liability' as const },
          { code: 'SUSP', headName: 'Suspense Balance', balance: parseFloat(balanceData.suspenseBalance), type: 'asset' as const }
        ].filter(item => item.balance !== 0); // Only show non-zero balances
      }

      setBalances(balanceItems);
      
    } catch (error) {
      console.error('❌ [FRONTEND] Error fetching balance:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch member balance');
      setMemberData(null);
      setBalances([]);
    } finally {
      setIsLoading(false);
    }
  };



  const getTotalBalance = () => {
    return balances.reduce((total, item) => total + item.balance, 0);
  };

  const getTotalAssets = () => {
    return balances.filter(item => item.type === 'asset').reduce((total, item) => total + item.balance, 0);
  };

  const getTotalLiabilities = () => {
    return Math.abs(balances.filter(item => item.type === 'liability').reduce((total, item) => total + item.balance, 0));
  };

  // Listen for member selection from lookup window
  useEffect(() => {
    if (window.electronAPI) {
      const handleMemberSelected = (memberData: any) => {
        console.log('🎯 [BALANCE] Received member data from lookup:', memberData);
        // Update the member number
        setMemberNumber(memberData.memberNo);
        // Automatically search for balance
        handleSearch(memberData.memberNo);
      };

      // Subscribe to member-selected events
      window.electronAPI.ipcRenderer?.on('member-selected', handleMemberSelected);

      // Cleanup on unmount
      return () => {
        window.electronAPI.ipcRenderer?.removeAllListeners('member-selected');
      };
    }
  }, []);

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-3 py-2 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-blue-600" />
          <h1 className="text-sm font-semibold text-gray-900">Member Balance</h1>
        </div>
        <button 
          onClick={() => window.close()}
          className="p-1 hover:bg-gray-100 rounded transition-colors"
        >
          <X className="w-4 h-4 text-gray-500" />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-2">
        {/* Member Search Section */}
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-3 mb-2">
          <div className="flex flex-col sm:flex-row gap-2 mb-2">
            <div className="flex-1">
              <label className="text-xs font-medium text-gray-700 mb-1 block">
                Member Number <span className="text-blue-600 text-xs">(PgUp for list)</span>
              </label>
              <div className="flex">
                <input
                  type="text"
                  value={memberNumber}
                  onChange={(e) => handleMemberNoChange(e.target.value)}
                  onKeyDown={handleMemberNoKeyDown}
                  onClick={handleMemberNoClick}
                  placeholder="Enter member number (Double-space for lookup)"
                  className="flex-1 px-2 py-2 border border-gray-300 rounded-l focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors text-xs"
                />
                <button
                  onClick={handleMemberLookup}
                  className="px-2 py-2 bg-blue-600 hover:bg-blue-700 text-white border border-blue-600 rounded-r transition-colors flex items-center"
                  title="Open Member Lookup"
                >
                  <User className="w-3 h-3" />
                </button>
              </div>
            </div>
            <div className="flex sm:items-end">
              <button
                onClick={() => window.print()}
                disabled={!memberData || balances.length === 0}
                className="px-3 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white text-xs font-medium rounded shadow-sm transition-colors"
                title="Print Balance Report"
              >
                <FileText className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Member Details */}
          {memberData && (
            <div className="bg-blue-50 border border-blue-200 rounded p-3 text-xs">
              {/* Member Name and Status Row */}
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="font-semibold text-gray-900 text-sm">{memberData.memberName}</span>
                  <span className="text-gray-600 ml-2 font-medium">({memberData.memberNo})</span>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  memberData.isActive 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {memberData.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              
              {/* Organization Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-gray-700">
                <div>
                  <span className="font-medium text-gray-800">Division/RO:</span>
                  <span className="ml-1">{memberData.divisionRo}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-800">Branch:</span>
                  <span className="ml-1">{memberData.branch}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-800">Basic Pay:</span>
                  <span className="ml-1 font-semibold text-green-700">₹{parseFloat(memberData.basicPay).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          )}

          {/* Loading/Error States */}
          {isLoading && (
            <div className="flex items-center gap-2 text-blue-600 text-xs p-2">
              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
              <span>Loading member details...</span>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 text-red-600 text-xs p-2">
              <AlertCircle className="w-3 h-3" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Balance Table */}
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
          {/* Table Header */}
          <div className="bg-gray-50 border-b border-gray-200">
            <div className="grid grid-cols-12 gap-0 text-xs font-medium text-gray-700">
              <div className="col-span-2 px-2 py-2 border-r border-gray-200">Code</div>
              <div className="col-span-7 px-2 py-2 border-r border-gray-200">Account Head</div>
              <div className="col-span-3 px-2 py-2 text-right">Balance</div>
            </div>
          </div>

          {/* Table Body */}
          <div className="max-h-64 overflow-y-auto">
            {isSearched && balances.length === 0 && !isLoading ? (
              <div className="p-6 text-center text-gray-500">
                <User className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p className="text-xs font-medium">
                  {error ? 'No balance data available' : 'No active balances found'}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {error ? 'Check member number and try again' : 'All balances are zero'}
                </p>
              </div>
            ) : (
              balances.map((item, index) => (
                <div
                  key={index}
                  className="grid grid-cols-12 gap-0 border-b border-gray-100 hover:bg-gray-50 transition-colors text-xs"
                >
                  <div className="col-span-2 px-2 py-2 border-r border-gray-100">
                    <span className="font-mono font-semibold text-gray-800">{item.code}</span>
                  </div>
                  <div className="col-span-7 px-2 py-2 border-r border-gray-100">
                    <span className="text-gray-700">{item.headName}</span>
                  </div>
                  <div className="col-span-3 px-2 py-2 text-right">
                    <span className={`font-semibold ${
                      item.balance >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      ₹{Math.abs(item.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      {item.balance < 0 ? ' Dr' : ''}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Summary Section */}
          {balances.length > 0 && (
            <div className="border-t border-gray-200 bg-gray-50">
              {/* Assets & Liabilities Summary */}
              <div className="grid grid-cols-2 gap-0 text-xs">
                <div className="px-2 py-2 border-r border-gray-200">
                  <div className="flex justify-between">
                    <span className="text-green-700 font-medium">Assets:</span>
                    <span className="font-semibold text-green-700">
                      ₹{getTotalAssets().toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
                <div className="px-2 py-2">
                  <div className="flex justify-between">
                    <span className="text-red-700 font-medium">Liabilities:</span>
                    <span className="font-semibold text-red-700">
                      ₹{getTotalLiabilities().toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Net Balance */}
              <div className="border-t border-gray-200 px-2 py-2 bg-blue-50">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-blue-800 text-sm">Net Balance:</span>
                  <span className={`font-bold text-sm ${
                    getTotalBalance() >= 0 ? 'text-green-700' : 'text-red-700'
                  }`}>
                    ₹{Math.abs(getTotalBalance()).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    {getTotalBalance() < 0 ? ' (Deficit)' : ' (Surplus)'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Info */}
        {memberData && (
          <div className="mt-2 p-2 bg-gray-50 border border-gray-200 rounded text-xs text-gray-600">
            <div className="flex justify-between items-center">
              <span>Last Updated: {memberData.balanceDate}</span>
              <span>Basic Pay: ₹{parseFloat(memberData.basicPay).toLocaleString('en-IN')}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MemberBalance;
