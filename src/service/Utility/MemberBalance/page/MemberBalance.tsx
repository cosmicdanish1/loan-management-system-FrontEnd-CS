import React, { useState, useEffect } from 'react';
import {
  FileText,
  User,
  AlertCircle,
  X,
  Search,
  RefreshCw,
  Calculator,
  TrendingUp,
  DollarSign,
  CreditCard,
  Building2,
  Database,
  ArrowRight,
  ShieldCheck,
  Info,
  Clock,
  Printer,
  ChevronRight,
  PieChart,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { ConfigProvider, Spin, message, Empty, Tooltip } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { API_ROUTES, API_BASE_URL } from '../../../../services/apiVersionConfig';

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

      const endpoint = API_ROUTES.members.balance(memberNoToSearch);
      const response = await fetch(`${API_BASE_URL}${endpoint}`);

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
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#4f46e5',
          borderRadius: 12,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">
        <Spin spinning={isLoading} tip="Syncing Ledger..." size="large">

          {/* Header */}
          <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between z-10 shadow-sm shrink-0">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-100 ring-2 ring-indigo-50">
                <Calculator size={18} />
              </div>
              <div>
                <h1 className="text-sm font-black text-slate-800 tracking-tight leading-none uppercase">Member Liquidity Analyzer</h1>
                <div className="flex items-center gap-1.5 mt-1 text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                  <Database size={10} className="text-indigo-500" /> Real-time Financial Recon
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={clearSearch}
                className="h-9 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-[10px] font-black transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest"
              >
                <RefreshCw size={14} />
                Reset Inquiry
              </button>
              <button
                onClick={() => window.close()}
                className="w-9 h-9 flex items-center justify-center bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-500 rounded-xl transition-all active:scale-95"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 overflow-hidden relative p-4 lg:p-6">
            <div className="max-w-7xl mx-auto h-full grid grid-cols-12 gap-6">

              {/* Sidebar - Context & Discovery */}
              <div className="col-span-12 lg:col-span-4 xl:col-span-3 space-y-4 overflow-y-auto scrollbar-hide pr-2">

                {/* Search Discovery Card */}
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-indigo-300 transition-all shadow-sm">
                  <div className="bg-slate-50 border-b border-slate-100 px-3 py-2 flex items-center gap-2">
                    <Search size={12} className="text-indigo-500" />
                    <h3 className="text-[10px] font-black text-slate-700 tracking-widest uppercase">Member Lookup</h3>
                  </div>
                  <div className="p-4 space-y-4">
                    <div className="relative">
                      <input
                        type="text"
                        value={memberNumber}
                        onChange={(e) => handleMemberNoChange(e.target.value)}
                        onKeyDown={handleMemberNoKeyDown}
                        onClick={handleMemberNoClick}
                        className="w-full h-10 pl-10 pr-10 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-indigo-500 transition-all shadow-inner tracking-tight"
                        placeholder="MEMBER UNIT ID..."
                      />
                      <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />

                      <button
                        onClick={handleMemberLookup}
                        className="absolute right-1 top-1 w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center hover:bg-indigo-700 transition-colors shadow-sm active:scale-90"
                      >
                        <Search size={12} />
                      </button>
                    </div>

                    <button
                      onClick={() => handleSearch()}
                      disabled={!memberNumber.trim() || isLoading}
                      className="w-full h-10 bg-slate-900 hover:bg-indigo-600 disabled:bg-slate-200 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-slate-100 flex items-center justify-center gap-2 transform active:scale-[0.98]"
                    >
                      <Database size={14} />
                      Scan Financial State
                    </button>
                  </div>
                </div>

                {/* Member Profile Intelligence */}
                <AnimatePresence>
                  {memberData && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm"
                    >
                      <div className="bg-indigo-900 px-4 py-4 flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-white border border-white/10 backdrop-blur-sm">
                          <User size={20} />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-[11px] font-black text-white uppercase truncate">{memberData.memberName}</h4>
                          <span className="text-[9px] font-bold text-indigo-300 uppercase tracking-widest italic">{memberData.memberNo}</span>
                        </div>
                      </div>
                      <div className="p-4 space-y-3">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-bold text-slate-400 uppercase">Operational Status</span>
                          <span className={`px-2 py-0.5 rounded-full font-black uppercase tracking-tighter ${memberData.isActive ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                            {memberData.isActive ? 'Active Node' : 'Suspended'}
                          </span>
                        </div>
                        <div className="h-px bg-slate-50" />
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Building2 size={12} className="text-slate-400" />
                            <span className="text-[10px] font-bold text-slate-600 uppercase truncate">{memberData.officeName}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <DollarSign size={12} className="text-emerald-500" />
                            <span className="text-[10px] font-black text-slate-800">
                              ₹{parseFloat(memberData.basicPay).toLocaleString('en-IN', { minimumFractionDigits: 0 })} Basic Payload
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Intelligence Metrics Card */}
                <AnimatePresence>
                  {balances.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 space-y-4 shadow-sm"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <PieChart size={12} className="text-indigo-600" />
                        <h3 className="text-[10px] font-black text-indigo-900 tracking-widest uppercase">Position Summary</h3>
                      </div>

                      <div className="space-y-3">
                        <div className="bg-white/50 p-2.5 rounded-xl border border-indigo-100/50">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[9px] font-black text-slate-400 uppercase">Gross Assets</span>
                            <ArrowUpRight size={14} className="text-emerald-500" />
                          </div>
                          <span className="text-sm font-black text-emerald-600">
                            ₹{getTotalAssets().toLocaleString('en-IN')}
                          </span>
                        </div>

                        <div className="bg-white/50 p-2.5 rounded-xl border border-indigo-100/50">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[9px] font-black text-slate-400 uppercase">Gross Liabilities</span>
                            <ArrowDownRight size={14} className="text-red-500" />
                          </div>
                          <span className="text-sm font-black text-red-600">
                            ₹{getTotalLiabilities().toLocaleString('en-IN')}
                          </span>
                        </div>

                        <div className={`p-3 rounded-xl border shadow-sm ${getTotalBalance() >= 0 ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-red-600 text-white border-red-700'}`}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[9px] font-black text-white/60 uppercase">Net Liquidity</span>
                            <ShieldCheck size={14} className="text-white/60" />
                          </div>
                          <div className="flex items-baseline gap-1">
                            <span className="text-lg font-black tracking-tight">
                              ₹{Math.abs(getTotalBalance()).toLocaleString('en-IN')}
                            </span>
                            <span className="text-[9px] font-bold opacity-70 italic">{getTotalBalance() >= 0 ? 'Surplus' : 'Deficit'}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Audit Capsule */}
                <div className="bg-white/50 border border-dashed border-slate-200 rounded-2xl p-4 flex items-start gap-3">
                  <Info size={14} className="text-slate-400 mt-0.5" />
                  <p className="text-[9px] text-slate-400 font-bold leading-relaxed uppercase tracking-tight">
                    Financial data is sourced from live transaction streams. Balances include accrued interest where applicable.
                  </p>
                </div>
              </div>

              {/* Main Workspace - Financial Ledger */}
              <div className="col-span-12 lg:col-span-8 xl:col-span-9 bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden flex flex-col relative">

                <div className="bg-slate-900 px-6 py-4 flex items-center justify-between border-b border-slate-800">
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-indigo-400" />
                    <div>
                      <h2 className="text-[11px] font-black text-white tracking-widest uppercase leading-none">Global Ledger Stream</h2>
                      {memberData && (
                        <p className="text-[9px] font-bold text-indigo-300 uppercase tracking-widest mt-1 italic">Snapshot as of {memberData.balanceDate}</p>
                      )}
                    </div>
                  </div>
                  {balances.length > 0 && (
                    <button
                      onClick={() => window.print()}
                      className="px-4 py-1.5 bg-white/5 hover:bg-white/10 text-white rounded-xl text-[9px] font-black uppercase tracking-widest border border-white/5 transition-all flex items-center gap-2 group"
                    >
                      <Printer size={12} className="text-indigo-400 group-hover:scale-110 transition-transform" />
                      Generate Statement
                    </button>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto scrollbar-hide">
                  <AnimatePresence mode="wait">
                    {balances.length > 0 ? (
                      <motion.div
                        key="ledger-content"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="p-6"
                      >
                        <table className="w-full text-left border-separate border-spacing-y-2">
                          <thead>
                            <tr>
                              <th className="px-5 pb-3 text-[9px] font-black text-slate-400 uppercase tracking-widest">Descriptor</th>
                              <th className="px-5 pb-3 text-[9px] font-black text-slate-400 uppercase tracking-widest">Account Structure</th>
                              <th className="px-5 pb-3 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">Class</th>
                              <th className="px-5 pb-3 text-[9px] font-black text-slate-400 uppercase tracking-widest text-right">Available Balance</th>
                            </tr>
                          </thead>
                          <tbody>
                            {balances.map((item, index) => (
                              <motion.tr
                                key={item.code}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="group bg-slate-50/50 hover:bg-white border-y border-transparent hover:border-indigo-100 hover:shadow-lg hover:shadow-indigo-50/50 transition-all cursor-default"
                              >
                                <td className="px-5 py-4 rounded-l-2xl border-l border-y border-transparent group-hover:border-indigo-100">
                                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-slate-100 group-hover:border-indigo-200 transition-colors shadow-sm">
                                    <span className="text-[10px] font-black text-indigo-600 font-mono">{item.code}</span>
                                  </div>
                                </td>
                                <td className="px-5 py-4 border-y border-transparent group-hover:border-indigo-100">
                                  <div className="flex flex-col">
                                    <span className="text-xs font-black text-slate-700 uppercase tracking-tight group-hover:text-indigo-700 transition-colors">{item.headName}</span>
                                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Reference_Node_{item.code}</span>
                                  </div>
                                </td>
                                <td className="px-5 py-4 border-y border-transparent group-hover:border-indigo-100 text-center">
                                  <span className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border transition-colors ${item.type === 'asset'
                                    ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                    : 'bg-red-50 text-red-600 border-red-100'}`}>
                                    {item.type}
                                  </span>
                                </td>
                                <td className="px-5 py-4 rounded-r-2xl border-r border-y border-transparent group-hover:border-indigo-100 text-right">
                                  <div className="flex flex-col items-end">
                                    <span className={`text-sm font-black tracking-tight ${item.balance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                      ₹{Math.abs(item.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                      {item.balance < 0 && <span className="text-[10px] ml-1 opacity-60">Dr</span>}
                                    </span>
                                    <div className="w-8 h-1 bg-slate-100 rounded-full mt-1 overflow-hidden">
                                      <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: '100%' }}
                                        className={`h-full ${item.balance >= 0 ? 'bg-emerald-400' : 'bg-red-400'}`}
                                      />
                                    </div>
                                  </div>
                                </td>
                              </motion.tr>
                            ))}
                          </tbody>
                        </table>

                        {/* Net Position Breakdown */}
                        <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-end gap-12 px-5">
                          <div className="text-right">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-1">Aggregate Interest Shield</label>
                            <span className="text-xs font-bold text-slate-600">Dynamic Calculation Active</span>
                          </div>
                          <div className="text-right border-l border-slate-100 pl-12 py-1">
                            <label className="text-[9px] font-black text-indigo-600 uppercase tracking-[0.2em] block mb-1">Final Clearance Position</label>
                            <div className="flex items-baseline gap-2 justify-end">
                              <span className={`text-xl font-black tracking-tighter ${getTotalBalance() >= 0 ? 'text-indigo-600' : 'text-red-600'}`}>
                                ₹{Math.abs(getTotalBalance()).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </span>
                              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{getTotalBalance() >= 0 ? 'CR' : 'DR'}</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ) : isSearched && !isLoading ? (
                      <motion.div
                        key="no-data"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="h-full flex flex-col items-center justify-center text-center p-12"
                      >
                        <div className="relative mb-6">
                          <div className="absolute inset-0 bg-red-600 blur-3xl opacity-10 animate-pulse rounded-full" />
                          <div className="bg-white p-6 rounded-[2.5rem] shadow-2xl relative border border-slate-100">
                            <Calculator className="w-12 h-12 text-slate-200" />
                            <AlertCircle className="w-5 h-5 text-red-400 absolute bottom-2 right-2" />
                          </div>
                        </div>
                        <h3 className="text-lg font-black text-slate-800 uppercase tracking-tighter mb-2">Zero Value Resonance</h3>
                        <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest max-w-xs leading-relaxed">
                          {error ? 'The system encountered an error decyphering this member unit.' : 'All account heads for this member are currently at absolute zero.'}
                        </p>
                        <button
                          onClick={clearSearch}
                          className="mt-8 px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
                        >
                          Select Another Unit
                        </button>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="ready-state"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="h-full flex flex-col items-center justify-center text-center p-12"
                      >
                        <motion.div
                          animate={{ rotate: [0, 2, -2, 0], scale: [1, 1.02, 1] }}
                          transition={{ repeat: Infinity, duration: 6 }}
                          className="mb-8 p-10 bg-slate-50 rounded-[3rem] border border-slate-100 relative"
                        >
                          <Calculator className="w-24 h-24 text-slate-200" />
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                            <ShieldCheck className="w-10 h-10 text-indigo-200 opacity-50" />
                          </div>
                        </motion.div>
                        <h3 className="text-xl font-black text-slate-800 uppercase tracking-[0.2em] mb-3">Sync Member Ledger</h3>
                        <p className="text-[11px] text-slate-400 font-black uppercase tracking-widest max-w-md leading-relaxed">
                          Ledger streams are standing by. <br />Broadcasting a <span className="text-indigo-600">Member Unit ID</span> will initialize real-time balance discovery and liquidity analysis.
                        </p>

                        <div className="grid grid-cols-2 gap-4 mt-12 max-w-xl w-full">
                          <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100 text-left hover:border-indigo-200 transition-all group">
                            <div className="bg-white w-10 h-10 rounded-xl flex items-center justify-center mb-3 shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-all text-indigo-500">
                              <TrendingUp size={18} />
                            </div>
                            <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest mb-1">Exposure Analysis</h4>
                            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tight">Real-time tracking of asset/liability ratio and net clearance position.</p>
                          </div>
                          <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100 text-left hover:border-indigo-200 transition-all group">
                            <div className="bg-white w-10 h-10 rounded-xl flex items-center justify-center mb-3 shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-all text-indigo-500">
                              <Printer size={18} />
                            </div>
                            <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest mb-1">Official Reporting</h4>
                            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tight">Generate certified liquidity statements for member unit dossiers.</p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Fixed Workspace Footer */}
                <div className="px-6 py-4 bg-white/80 backdrop-blur-md border-t border-slate-100 flex items-center justify-between z-20 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                  <div className="flex items-center gap-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" /> Recon Protocol Online</span>
                    <div className="w-px h-3 bg-slate-200" />
                    <span>Integrity: <span className="text-emerald-500">Verified</span></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-[9px] font-black text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100">
                      RECON_V12.1_LIVE
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Spin>

        <style>{`
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
          .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
           @media print {
            .h-screen { height: auto !important; overflow: visible !important; }
            .overflow-hidden { overflow: visible !important; }
            .col-span-12, .lg:col-span-4, .xl:col-span-3, .lg:col-span-8, .xl:col-span-9 { width: 100% !important; float: none !important; }
            .shrink-0, button, .sidebar-controls, .z-20 { display: none !important; }
            .bg-slate-50 { background-color: white !important; }
            .bg-slate-900 { background-color: #0f172a !important; color-adjust: exact; }
            .p-4, .p-6 { padding: 0 !important; }
            .max-w-7xl { max-width: 100% !important; margin: 0 !important; }
            .grid { display: block !important; }
            .rounded-[2rem], .rounded-2xl { border-radius: 0 !important; }
            .shadow-xl, .shadow-sm { shadow: none !important; }
            .border { border: 1px solid #e2e8f0 !important; }
          }
        `}</style>
      </div>
    </ConfigProvider>
  );
};

export default MemberBalance;
