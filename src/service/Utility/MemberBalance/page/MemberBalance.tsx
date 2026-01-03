import React, { useState, useEffect } from 'react';
import { FileText, User, AlertCircle, X, Search, RefreshCw, Calculator, TrendingUp, DollarSign, CreditCard } from 'lucide-react';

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
    console.log('Opening member lookup window...');
    if (window.electronAPI && window.electronAPI.openNewWindow) {
      window.electronAPI.openNewWindow('/common/member-lookup');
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

    if (e.key === ' ') {
      if (currentTime - lastSpaceTime < 500) {
        e.preventDefault();
        handleMemberLookup();
        setLastSpaceTime(0);
      } else {
        setLastSpaceTime(currentTime);
      }
    } else if (e.key === 'Enter' && memberNumber.trim()) {
      handleSearch();
    }
  };

  const handleMemberNoChange = (value: string) => {
    const numbersOnly = value.replace(/[^0-9]/g, '');
    setMemberNumber(numbersOnly);
    setMemberData(null);
    setBalances([]);
    setError(null);
    setIsSearched(false);
  };

  const clearSearch = () => {
    setMemberNumber('');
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

      const response = await fetch(`http://localhost:3001/api/v1/members/balance/${memberNoToSearch}`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('🎯 [FRONTEND] Raw API response:', result);

      // Handle wrapped response format
      let balanceData: MemberBalanceData;
      if (result.success && result.data) {
        const data = result.data;
        balanceData = {
          memberNo: data.memberInfo.memberNo,
          memberName: data.memberInfo.memberName,
          officeName: data.memberInfo.officeName,
          divisionRo: data.memberInfo.officeName || '',
          branch: data.memberInfo.officeName || '',
          basicPay: data.memberInfo.basicPay?.toString() || '0',
          isActive: data.memberInfo.isActive,
          membershipDeposit: '0', // Will be calculated from balance items
          compulsoryDeposit: '0', // Will be calculated from balance items
          shareAmount: '0', // Will be calculated from balance items
          mdOpeningBalance: '0',
          cdOpeningBalance: '0',
          shareOpeningBalance: '0',
          regularLoanBalance: data.loans?.balances?.RLN?.toString() || '0',
          emergencyLoanBalance: data.loans?.balances?.ELN?.toString() || '0',
          totalLoanBalance: data.loans?.totalBalance?.toString() || '0',
          fixedDepositBalance: '0',
          recurringDepositBalance: '0',
          savingsBankBalance: '0',
          loanExecRec: '0',
          suspenseBalance: '0',
          totalAssets: data.summary?.totalAssets?.toString() || '0',
          totalLiabilities: data.summary?.totalLiabilities?.toString() || '0',
          netBalance: data.summary?.netBalance?.toString() || '0',
          balanceItems: data.balanceItems || [],
          lastUpdated: new Date().toISOString(),
          balanceDate: new Date().toISOString().split('T')[0] || ''
        };
      } else {
        balanceData = result;
      }

      console.log('🎯 [FRONTEND] Processed balance data:', balanceData);
      setMemberData(balanceData);

      // Use balance items from API if available, otherwise create from available data
      let balanceItems: BalanceItem[] = [];

      if (balanceData.balanceItems && balanceData.balanceItems.length > 0) {
        // Use the comprehensive balance items from the enhanced API
        balanceItems = balanceData.balanceItems.filter(item => item.balance !== 0);
        
        // Update the balance data with calculated values from balance items
        const assets = balanceItems.filter(item => item.type === 'asset');
        const liabilities = balanceItems.filter(item => item.type === 'liability');
        
        // Update specific balance fields based on balance items
        assets.forEach(item => {
          switch (item.code) {
            case 'SH':
              balanceData.shareAmount = Math.abs(item.balance).toString();
              break;
            case 'CD':
              balanceData.compulsoryDeposit = Math.abs(item.balance).toString();
              break;
            case 'RD':
              balanceData.recurringDepositBalance = Math.abs(item.balance).toString();
              break;
            case 'FRS':
              balanceData.suspenseBalance = Math.abs(item.balance).toString();
              break;
          }
        });
        
        liabilities.forEach(item => {
          switch (item.code) {
            case 'RLN':
              balanceData.regularLoanBalance = Math.abs(item.balance).toString();
              break;
            case 'ELN':
              balanceData.emergencyLoanBalance = Math.abs(item.balance).toString();
              break;
          }
        });
      } else {
        // Fallback: Create balance items from available data
        const items = [
          { code: 'MD', headName: 'Membership Deposit', balance: parseFloat(balanceData.membershipDeposit), type: 'asset' as const },
          { code: 'CD', headName: 'Compulsory Deposit', balance: parseFloat(balanceData.compulsoryDeposit), type: 'asset' as const },
          { code: 'SH', headName: 'Share Amount', balance: parseFloat(balanceData.shareAmount), type: 'asset' as const },
          { code: 'FD', headName: 'Fixed Deposit', balance: parseFloat(balanceData.fixedDepositBalance), type: 'asset' as const },
          { code: 'RD', headName: 'Recurring Deposit', balance: parseFloat(balanceData.recurringDepositBalance), type: 'asset' as const },
          { code: 'SB', headName: 'Savings Bank', balance: parseFloat(balanceData.savingsBankBalance || '0'), type: 'asset' as const },
          { code: 'RLN', headName: 'Regular Loan', balance: -parseFloat(balanceData.regularLoanBalance), type: 'liability' as const },
          { code: 'ELN', headName: 'Emergency Loan', balance: -parseFloat(balanceData.emergencyLoanBalance), type: 'liability' as const },
          { code: 'SUSP', headName: 'Suspense Balance', balance: parseFloat(balanceData.suspenseBalance), type: 'asset' as const }
        ];

        // Add non-zero balances
        balanceItems = items.filter(item => item.balance !== 0);
        
        // If no balances found, add loan data if available
        if (balanceItems.length === 0 && parseFloat(balanceData.totalLoanBalance) > 0) {
          balanceItems.push({
            code: 'LOAN',
            headName: 'Total Loans',
            balance: -parseFloat(balanceData.totalLoanBalance),
            type: 'liability'
          });
        }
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
      const handleMemberSelected = (_event: any, memberData: any) => {
        console.log('🎯 [BALANCE] Received member data from lookup:', memberData);
        setMemberNumber(memberData.memberNo);
        handleSearch(memberData.memberNo);
      };

      window.electronAPI.ipcRenderer?.on('member-selected', handleMemberSelected);

      return () => {
        window.electronAPI.ipcRenderer?.removeAllListeners('member-selected');
      };
    }
  }, []);

  return (
    <div className="h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex flex-col overflow-hidden">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-2 py-1.5 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="p-1 bg-white/20 rounded-md backdrop-blur-sm">
              <Calculator className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white">Member Balance</h1>
              <p className="text-blue-100 text-xs">Real-time balance inquiry</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={clearSearch}
              className="px-2 py-1 bg-white/20 text-white rounded-md hover:bg-white/30 transition-all duration-200 backdrop-blur-sm flex items-center gap-1 text-xs"
            >
              <RefreshCw className="w-3 h-3" />
              Clear
            </button>
            <button
              onClick={() => window.close()}
              className="p-1 bg-white/20 text-white rounded-md hover:bg-white/30 transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden p-1.5">
        <div className="max-w-6xl mx-auto h-full">
          <div className="grid grid-cols-12 gap-1.5 h-full">
            
            {/* Left Panel - Search Controls */}
            <div className="col-span-12 lg:col-span-4 xl:col-span-3 space-y-1.5">
              
              {/* Member Search Section */}
              <div className="bg-white rounded-md shadow-md border border-blue-100 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-2 py-1.5">
                  <div className="flex items-center gap-1">
                    <Search className="w-3 h-3 text-white" />
                    <h2 className="text-white font-semibold text-xs">Member Search</h2>
                  </div>
                </div>
                
                <div className="p-2 space-y-1.5">
                  <div className="relative">
                    <input
                      type="text"
                      value={memberNumber}
                      onChange={(e) => handleMemberNoChange(e.target.value)}
                      onKeyDown={handleMemberNoKeyDown}
                      onClick={handleMemberNoClick}
                      placeholder="Enter member number"
                      className="w-full px-2 py-1.5 pl-6 pr-6 border border-blue-200 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-xs transition-all"
                    />
                    <User className="w-3 h-3 text-blue-400 absolute left-2 top-1/2 transform -translate-y-1/2" />
                    {memberNumber && (
                      <button
                        onClick={clearSearch}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-blue-400 hover:text-blue-600 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-1">
                    <button
                      onClick={handleMemberLookup}
                      className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs transition-colors shadow-sm flex items-center gap-1"
                    >
                      <Search className="w-3 h-3" />
                      Lookup
                    </button>
                    <button
                      onClick={() => handleSearch()}
                      disabled={!memberNumber.trim() || isLoading}
                      className="px-2 py-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white rounded text-xs transition-colors shadow-sm flex items-center gap-1"
                    >
                      <Calculator className="w-3 h-3" />
                      Search
                    </button>
                  </div>

                  {/* Search Status */}
                  <div className="flex items-center gap-1">
                    {isLoading && (
                      <>
                        <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
                        <span className="text-xs text-blue-600">Loading...</span>
                      </>
                    )}
                    {error && (
                      <>
                        <AlertCircle className="w-3 h-3 text-red-500" />
                        <span className="text-xs text-red-600">{error}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Member Info Card */}
              {memberData && (
                <div className="bg-white rounded-md shadow-md border border-blue-100 overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-2 py-1.5">
                    <div className="flex items-center gap-1">
                      <User className="w-3 h-3 text-white" />
                      <h2 className="text-white font-semibold text-xs">Member Details</h2>
                    </div>
                  </div>
                  
                  <div className="p-2 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-blue-900 text-xs">{memberData.memberName}</h3>
                        <p className="text-blue-600 text-xs">#{memberData.memberNo}</p>
                      </div>
                      <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                        memberData.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {memberData.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 gap-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-blue-600">Office:</span>
                        <span className="font-medium text-blue-900">{memberData.officeName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-blue-600">Basic Pay:</span>
                        <span className="font-medium text-green-600">₹{parseFloat(memberData.basicPay).toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Balance Summary */}
              {balances.length > 0 && (
                <div className="bg-white rounded-md shadow-md border border-blue-100 overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-2 py-1.5">
                    <div className="flex items-center gap-1">
                      <TrendingUp className="w-3 h-3 text-white" />
                      <h2 className="text-white font-semibold text-xs">Balance Summary</h2>
                    </div>
                  </div>
                  
                  <div className="p-2 space-y-1.5">
                    <div className="grid grid-cols-1 gap-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-green-600 flex items-center gap-1">
                          <DollarSign className="w-3 h-3" />
                          Assets:
                        </span>
                        <span className="font-semibold text-green-600">
                          ₹{getTotalAssets().toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-red-600 flex items-center gap-1">
                          <CreditCard className="w-3 h-3" />
                          Liabilities:
                        </span>
                        <span className="font-semibold text-red-600">
                          ₹{getTotalLiabilities().toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-blue-200">
                        <span className="text-blue-800 font-semibold">Net Balance:</span>
                        <span className={`font-bold ${getTotalBalance() >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          ₹{Math.abs(getTotalBalance()).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          {getTotalBalance() < 0 ? ' Dr' : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Panel - Balance Details */}
            <div className="col-span-12 lg:col-span-8 xl:col-span-9">
              <div className="bg-white rounded-md shadow-md border border-blue-100 h-full flex flex-col overflow-hidden">
                
                {/* Balance Header */}
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-2 py-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <FileText className="w-3 h-3 text-white" />
                      <h2 className="text-white font-semibold text-xs">
                        {balances.length > 0 ? `Balance Details (${balances.length})` : 'Balance Details'}
                      </h2>
                    </div>
                    {memberData && (
                      <button
                        onClick={() => window.print()}
                        className="px-2 py-1 bg-white/20 text-white rounded text-xs hover:bg-white/30 transition-colors flex items-center gap-1"
                      >
                        <FileText className="w-3 h-3" />
                        Print
                      </button>
                    )}
                  </div>
                </div>

                {/* Balance Content */}
                <div className="flex-1 overflow-y-auto">
                  {balances.length > 0 ? (
                    <div className="divide-y divide-blue-100">
                      {/* Table Header */}
                      <div className="bg-blue-50 px-2 py-1.5">
                        <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-blue-800">
                          <div className="col-span-2">Code</div>
                          <div className="col-span-6">Account Head</div>
                          <div className="col-span-2 text-center">Type</div>
                          <div className="col-span-2 text-right">Balance</div>
                        </div>
                      </div>

                      {/* Balance Items */}
                      {balances.map((item, index) => (
                        <div
                          key={index}
                          className="px-2 py-1.5 hover:bg-blue-50 transition-colors"
                        >
                          <div className="grid grid-cols-12 gap-2 text-xs">
                            <div className="col-span-2">
                              <span className="font-mono font-semibold text-blue-800 bg-blue-100 px-1 py-0.5 rounded">
                                {item.code}
                              </span>
                            </div>
                            <div className="col-span-6">
                              <span className="text-blue-900 font-medium">{item.headName}</span>
                            </div>
                            <div className="col-span-2 text-center">
                              <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                                item.type === 'asset' 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {item.type === 'asset' ? 'Asset' : 'Liability'}
                              </span>
                            </div>
                            <div className="col-span-2 text-right">
                              <span className={`font-semibold ${
                                item.balance >= 0 ? 'text-green-600' : 'text-red-600'
                              }`}>
                                ₹{Math.abs(item.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                {item.balance < 0 ? ' Dr' : ''}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}

                      {/* Summary Footer */}
                      <div className="bg-blue-50 px-2 py-2">
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="flex justify-between">
                            <span className="text-green-700 font-semibold">Total Assets:</span>
                            <span className="font-bold text-green-700">
                              ₹{getTotalAssets().toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-red-700 font-semibold">Total Liabilities:</span>
                            <span className="font-bold text-red-700">
                              ₹{getTotalLiabilities().toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                        </div>
                        <div className="border-t border-blue-200 mt-1.5 pt-1.5">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-blue-800 text-sm">Net Balance:</span>
                            <span className={`font-bold text-sm ${
                              getTotalBalance() >= 0 ? 'text-green-700' : 'text-red-700'
                            }`}>
                              ₹{Math.abs(getTotalBalance()).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              {getTotalBalance() < 0 ? ' (Deficit)' : ' (Surplus)'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : isSearched && !isLoading ? (
                    <div className="flex flex-col items-center justify-center h-full text-center p-4">
                      <div className="p-3 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full mb-3">
                        <Calculator className="w-8 h-8 text-blue-600" />
                      </div>
                      <h3 className="text-blue-900 font-semibold text-sm mb-1">
                        {error ? 'No Balance Data' : 'No Active Balances'}
                      </h3>
                      <p className="text-blue-600 text-xs mb-3">
                        {error ? 'Unable to retrieve balance information' : 'All account balances are zero'}
                      </p>
                      <button
                        onClick={clearSearch}
                        className="px-3 py-1.5 bg-blue-600 text-white rounded-md text-xs hover:bg-blue-700 transition-colors"
                      >
                        Search Another Member
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center p-4">
                      <div className="p-3 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full mb-3">
                        <Calculator className="w-8 h-8 text-blue-600" />
                      </div>
                      <h3 className="text-blue-900 font-semibold text-sm mb-1">Member Balance Inquiry</h3>
                      <p className="text-blue-600 text-xs mb-3">
                        Enter a member number to view detailed balance information
                      </p>
                      <div className="grid grid-cols-1 gap-2 text-xs max-w-xs">
                        <div className="bg-blue-50 p-2 rounded border border-blue-200">
                          <strong className="text-blue-800">Features:</strong>
                          <br />• Real-time balance inquiry
                          <br />• Asset & liability breakdown
                          <br />• Printable balance report
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      {memberData && (
        <div className="bg-blue-50 border-t border-blue-200 px-2 py-1">
          <div className="flex justify-between items-center text-xs text-blue-600">
            <span>Last Updated: {memberData.balanceDate}</span>
            <span>Basic Pay: ₹{parseFloat(memberData.basicPay).toLocaleString('en-IN')}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemberBalance;
