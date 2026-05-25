import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Calculator,
  Download,
  TrendingUp,
  DollarSign,
  Calendar,
  User,
  FileText,
  CheckCircle,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  X,
  Search,
  PieChart,
  ArrowRight,
  ShieldCheck,
  Info,
  Building2,
  Database,
  ArrowUpRight,
  ArrowDownRight,
  Printer,
  RefreshCw
} from 'lucide-react';
import { ConfigProvider, Spin } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import {
  emiService,
  LoanData,
  EMIScheduleItem,
  EMIScheduleResponse
} from '../../../../services/emiService';

const showDialog = async (
  type: 'info' | 'warning' | 'error',
  msg: string,
  detail: string,
): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({
      type, title: 'electron-react-ts', message: msg, detail, buttons: ['OK'], defaultId: 0,
    });
  } else {
    alert(`[${type.toUpperCase()}] ${msg}\n\n${detail}`);
  }
};
import MemberLookup from '../../../../components/shared/MemberLookup/MemberLookup';

interface MemberData {
  memberNo: string;
  memberName: string;
  officeNo: number;
  wingNo?: string;
  officeName: string;
  basicPay?: string | number;
}

const EMIChart: React.FC = () => {
  const [selectedMember, setSelectedMember] = useState<MemberData | null>(null);
  const [memberLoans, setMemberLoans] = useState<LoanData[]>([]);
  const [selectedLoan, setSelectedLoan] = useState<LoanData | null>(null);
  const [emiSchedule, setEmiSchedule] = useState<EMIScheduleItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [memberNumber, setMemberNumber] = useState('');
  const [showMemberLookup, setShowMemberLookup] = useState(false);
  const [expandedSummary, setExpandedSummary] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const itemsPerPage = 12;

  // Handle member selection from MemberLookup modal
  const handleMemberSelect = useCallback(async (member: any) => {
    const memberData: MemberData = {
      memberNo: member.memberNo,
      memberName: member.memberName || member.name,
      officeNo: member.officeNo,
      wingNo: member.wingNo,
      officeName: member.officeName,
      basicPay: member.basicPay
    };

    setSelectedMember(memberData);
    setMemberNumber(member.memberNo);
    setShowMemberLookup(false);
    setSelectedLoan(null);
    setEmiSchedule([]);
    setError(null);

    await fetchMemberLoans(member.memberNo);
  }, []);

  // Handle member number input change
  const handleMemberNumberChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    setMemberNumber(value);

    if (!value) {
      setSelectedMember(null);
      setMemberLoans([]);
      setSelectedLoan(null);
      setEmiSchedule([]);
      setError(null);
    }
  }, []);

  // Fetch member loans using the API
  const fetchMemberLoans = useCallback(async (memberNo: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await emiService.getMemberLoans(memberNo);
      const allLoans = [...response.activeLoans, ...response.pendingLoans];
      setMemberLoans(allLoans);

      if (allLoans.length === 0) {
        setError(`No active or pending loans found for member ${memberNo}.`);
      }
    } catch (error) {
      setError('Failed to fetch member loans. Please verify member credentials.');
      setMemberLoans([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Generate EMI schedule using the API
  const generateEMISchedule = useCallback(async (loan: LoanData) => {
    setLoading(true);
    setError(null);
    try {
      const response: EMIScheduleResponse = await emiService.getEMISchedule(loan.loanCaseNo);
      setEmiSchedule(response.schedule);

      setSelectedLoan({
        ...loan,
        ...response.loanDetails,
      });
    } catch (error) {
      setError(`Consultation for ${loan.loanCaseNo} timed out. Please try again later.`);
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle loan selection
  const handleLoanSelect = useCallback(async (loan: LoanData) => {
    setSelectedLoan(loan);
    setError(null);
    await generateEMISchedule(loan);
    setCurrentPage(1);
  }, [generateEMISchedule]);

  // Format currency
  const formatCurrency = useMemo(() => {
    return (amount: number): string => {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(amount);
    };
  }, []);

  // Get loan type display name
  const getLoanTypeName = useCallback((type: string): string => {
    const types: { [key: string]: string } = {
      'ALN': 'Advance Loan',
      'RLN': 'Regular Loan',
      'ELN': 'Emergency Loan',
      'MLN': 'Medical Loan',
    };
    return types[type] || type;
  }, []);

  // Calculate summary statistics
  const getSummaryStats = useMemo(() => {
    if (!selectedLoan || !emiSchedule.length) return null;

    const paidInstallments = emiSchedule.filter(item => item.status === 'Paid').length;
    const pendingInstallments = emiSchedule.filter(item => item.status === 'Pending').length;
    const overdueInstallments = emiSchedule.filter(item => item.status === 'Overdue').length;

    const totalPaid = emiSchedule
      .filter(item => item.status === 'Paid')
      .reduce((sum, item) => sum + item.emiAmount, 0);

    const totalInterestPaid = emiSchedule
      .filter(item => item.status === 'Paid')
      .reduce((sum, item) => sum + item.interestAmount, 0);

    const totalPrincipalPaid = emiSchedule
      .filter(item => item.status === 'Paid')
      .reduce((sum, item) => sum + item.principalAmount, 0);

    const totalEligibleAmount = selectedLoan.loanAmount;
    const completionPercentage = selectedLoan.noOfInstallments > 0
      ? (paidInstallments / selectedLoan.noOfInstallments) * 100
      : 0;

    return {
      paidInstallments,
      pendingInstallments,
      overdueInstallments,
      totalPaid,
      totalInterestPaid,
      totalPrincipalPaid,
      totalEligibleAmount,
      completionPercentage,
    };
  }, [selectedLoan, emiSchedule]);

  // Pagination
  const paginatedSchedule = useMemo(() => {
    return emiSchedule.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
    );
  }, [emiSchedule, currentPage]);

  const totalPages = useMemo(() => {
    return Math.ceil(emiSchedule.length / itemsPerPage);
  }, [emiSchedule.length]);

  // Handle PDF export
  const handleExportPDF = useCallback(async () => {
    if (!selectedLoan) return;
    try {
      const blob = await emiService.exportEMISchedulePDF(selectedLoan.loanCaseNo);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `EMI_Schedule_${selectedLoan.loanCaseNo}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      await showDialog('error', 'Export Failed', 'Export service is temporarily unavailable. Please try again later.');
    }
  }, [selectedLoan]);

  const summaryStats = getSummaryStats;

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#6366f1',
          borderRadius: 12,
          fontFamily: 'Inter, system-ui, sans-serif',
        },
      }}
    >
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-700">
        {/* Ultra-Compact Header */}
        <header className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 border-b border-slate-700 px-2 py-1 sticky top-0 z-30 shadow-lg">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-6 bg-white/10 rounded-lg flex items-center justify-center backdrop-blur-sm">
                <Calculator className="text-white w-3 h-3" />
              </div>
              <div>
                <h1 className="text-[10px] font-black text-white tracking-tight flex items-center gap-1">
                  EMI Intelligence <span className="px-1 py-0.5 bg-white/10 text-white text-[7px] rounded-full border border-white/20">PRO</span>
                </h1>
                <p className="text-[7px] font-bold text-slate-300 uppercase tracking-widest">Amortization & Recovery Protocol</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <div className="hidden md:flex items-center gap-1 bg-slate-700/50 px-1.5 py-0.5 rounded-lg border border-white/10">
                <div className="w-1 h-1 bg-slate-400 rounded-full animate-pulse"></div>
                <span className="text-[7px] font-black text-slate-300 uppercase">System Online</span>
              </div>
              <button
                onClick={() => window.close()}
                className="p-1 text-slate-300 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all duration-200"
              >
                <X size={12} />
              </button>
            </div>
          </div>
        </header>

        {/* Main Interface */}
        <main className="flex-1 p-2">
          <div className="max-w-7xl mx-auto grid grid-cols-12 gap-2">

            {/* Sidebar Controls */}
            <aside className="col-span-12 lg:col-span-4 xl:col-span-3 space-y-2">

              {/* Member Control Card */}
              <div className="bg-slate-900 rounded-lg p-2 shadow-xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-16 h-16 bg-white/5 rounded-full -mr-8 -mt-8 blur-2xl group-hover:bg-white/10 transition-all duration-500"></div>

                <div className="flex items-center gap-1.5 mb-2 relative z-10">
                  <div className="p-1 bg-white/10 rounded-lg">
                    <User className="text-indigo-400 w-3 h-3" />
                  </div>
                  <h2 className="text-white font-bold text-[8px] tracking-tight">Member Terminal</h2>
                </div>

                <div className="space-y-2 relative z-10">
                  <div className="group/input relative">
                    <input
                      type="text"
                      value={memberNumber}
                      onChange={handleMemberNumberChange}
                      placeholder="ENTER MB NO"
                      className="w-full bg-slate-800 border-2 border-slate-700 rounded-lg px-2 py-1.5 text-white font-bold text-[8px] outline-none focus:border-slate-600 transition-all placeholder:text-slate-600 uppercase tracking-widest leading-none h-6"
                    />
                    <button
                      onClick={() => setShowMemberLookup(true)}
                      className="absolute right-1 top-1 p-1 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-all active:scale-95"
                    >
                      <Search size={10} />
                    </button>
                  </div>

                  <AnimatePresence mode="wait">
                    {selectedMember ? (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-slate-700 text-white p-2 rounded-lg space-y-1.5"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Identified Member</p>
                            <h3 className="font-black text-[9px] leading-tight mt-0.5">{selectedMember.memberName}</h3>
                          </div>
                          <div className="w-5 h-5 bg-white/10 rounded-lg flex items-center justify-center">
                            <ShieldCheck size={10} className="text-white" />
                          </div>
                        </div>
                        <div className="pt-1 border-t border-white/10 flex justify-between items-center text-[7px] font-bold">
                          <span className="text-slate-400">ID: {selectedMember.memberNo}</span>
                          <span className="px-1 py-0.5 bg-white/10 rounded-md uppercase tracking-tighter">Active</span>
                        </div>
                      </motion.div>
                    ) : (
                      <div className="bg-slate-800/50 border border-slate-700/50 border-dashed rounded-lg p-2 text-center">
                        <p className="text-[7px] font-black text-slate-500 uppercase tracking-widest italic leading-relaxed">System awaiting member<br />authentication...</p>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Loan Matrix */}
              {selectedMember && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-2">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Liabilities</h3>
                    <span className="px-2 py-0.5 bg-slate-200 text-slate-600 text-[9px] font-black rounded-full uppercase tracking-widest">{memberLoans.length} Cases</span>
                  </div>

                  <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
                    <AnimatePresence>
                      {memberLoans.map((loan, idx) => (
                        <motion.div
                          key={loan.loanCaseNo}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          onClick={() => handleLoanSelect(loan)}
                          className={`p-4 rounded-[1.5rem] cursor-pointer transition-all border-2 relative group overflow-hidden ${selectedLoan?.loanCaseNo === loan.loanCaseNo
                            ? 'bg-white border-indigo-600 shadow-xl shadow-indigo-100 ring-4 ring-indigo-50'
                            : 'bg-white border-transparent hover:border-slate-200 hover:bg-slate-50 shadow-sm'
                            }`}
                        >
                          <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-50 rounded-full -mr-8 -mt-8 opacity-0 group-hover:opacity-100 transition-all duration-500"></div>

                          <div className="flex items-center justify-between mb-3 relative z-10">
                            <span className="text-xs font-black text-slate-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{loan.loanCaseNo}</span>
                            <div className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${loan.loanType === 'RLN' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                              }`}>
                              {loan.loanType}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-y-2 relative z-10">
                            <div>
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-tight">Liability</p>
                              <p className="text-xs font-bold text-slate-700">{formatCurrency(loan.loanAmount)}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-tight">Net Balance</p>
                              <p className="text-xs font-bold text-rose-600">{formatCurrency(loan.balance)}</p>
                            </div>
                            <div className="col-span-2 pt-2 border-t border-slate-50 flex items-center justify-between text-[10px] font-black text-slate-500 group-hover:text-indigo-400 transition-colors uppercase">
                              <span>Instal: {formatCurrency(loan.installmentAmount)}</span>
                              <ArrowRight size={12} />
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              )}
            </aside>

            {/* Main Insights Panel */}
            <section className="col-span-12 lg:col-span-8 xl:col-span-9 space-y-6">

              {selectedLoan && summaryStats ? (
                <div className="space-y-6">
                  {/* Performance Metrics Dashboard */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100 shadow-inner">
                          <PieChart size={18} />
                        </div>
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Debt Clearance</h4>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-end justify-between">
                          <p className="text-3xl font-black text-slate-800 tracking-tight leading-none">{summaryStats.completionPercentage.toFixed(1)}<span className="text-sm font-black text-slate-400">%</span></p>
                          <p className="text-[10px] font-extrabold text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-md uppercase">Cleared</p>
                        </div>
                        <div className="h-4 bg-slate-50 rounded-full border border-slate-100 p-1 flex shadow-inner">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${summaryStats.completionPercentage}%` }}
                            transition={{ duration: 1, ease: 'easeOut' }}
                            className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full shadow-lg shadow-indigo-200"
                          ></motion.div>
                        </div>
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100 shadow-inner">
                          <TrendingUp size={18} />
                        </div>
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cleared Principal</h4>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-end justify-between">
                          <p className="text-2xl font-black text-slate-800 tracking-tight leading-none">{formatCurrency(summaryStats.totalPrincipalPaid)}</p>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-black text-emerald-600 uppercase">
                          <ArrowUpRight size={12} />
                          <span>Reduction relative to gross</span>
                        </div>
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="bg-slate-900 rounded-3xl p-6 shadow-xl relative overflow-hidden group"
                    >
                      <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 rounded-full -mr-12 -mt-12 blur-2xl group-hover:bg-rose-500/20 transition-all"></div>
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2.5 bg-slate-800 text-rose-400 rounded-2xl border border-slate-700 shadow-inner">
                          <Clock size={18} />
                        </div>
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Residual Exposure</h4>
                      </div>
                      <div className="space-y-3 relative z-10">
                        <div className="flex items-end justify-between">
                          <p className="text-2xl font-black text-white tracking-tight leading-none">{formatCurrency(selectedLoan.balance)}</p>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-tight">
                          <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></div>
                          <span>Awaiting Recovery (Installments: {summaryStats.pendingInstallments})</span>
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  {/* Amortization Ledger */}
                  <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-2xl shadow-indigo-100/20 flex flex-col min-h-[500px]">
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center border border-slate-200 shadow-inner">
                          <FileText className="text-slate-600" size={24} />
                        </div>
                        <div>
                          <h3 className="text-lg font-black text-slate-800 tracking-tight leading-none">Amortization Ledger</h3>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Official Payment Manifest</p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={handleExportPDF}
                          className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-2xl font-bold text-xs hover:bg-slate-800 transition-all hover:-translate-y-1 shadow-lg shadow-slate-200 active:translate-y-0"
                        >
                          <Printer size={14} />
                          Official Printout
                        </button>
                      </div>
                    </div>

                    <div className="flex-1 overflow-x-auto scrollbar-hide">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="border-b border-slate-50">
                            <th className="pb-4 text-[9px] font-black text-slate-400 uppercase tracking-widest pl-2">Seq</th>
                            <th className="pb-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Due Date</th>
                            <th className="pb-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-right">Installment</th>
                            <th className="pb-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-right">Principal</th>
                            <th className="pb-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-right">Service Fee</th>
                            <th className="pb-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-right">Balance</th>
                            <th className="pb-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {paginatedSchedule.map((item) => (
                            <tr key={item.month} className="group hover:bg-indigo-50/30 transition-colors">
                              <td className="py-4 text-[11px] font-bold text-slate-400 pl-2">#{item.month.toString().padStart(2, '0')}</td>
                              <td className="py-4 text-[11px] font-black text-slate-700">{item.dueDate}</td>
                              <td className="py-4 text-xs font-black text-slate-900 text-right">{formatCurrency(item.emiAmount)}</td>
                              <td className="py-4 text-xs font-bold text-indigo-600 text-right">{formatCurrency(item.principalAmount)}</td>
                              <td className="py-4 text-xs font-bold text-amber-600 text-right">{formatCurrency(item.interestAmount)}</td>
                              <td className="py-4 text-[11px] font-black text-slate-900 text-right">{formatCurrency(item.balance)}</td>
                              <td className="py-4 text-center">
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${item.status === 'Paid'
                                  ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                  : item.status === 'Overdue'
                                    ? 'bg-rose-50 text-rose-600 border-rose-100'
                                    : 'bg-slate-100 text-slate-500 border-slate-200'
                                  }`}>
                                  {item.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Matrix Navigation */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-50">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          Matrix View: {((currentPage - 1) * itemsPerPage) + 1} — {Math.min(currentPage * itemsPerPage, emiSchedule.length)} of {emiSchedule.length}
                        </p>
                        <div className="flex items-center gap-4">
                          <button
                            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                            disabled={currentPage === 1}
                            className="p-2 text-slate-400 hover:text-indigo-600 disabled:opacity-30 disabled:hover:text-slate-400 transition-all border border-slate-200 rounded-xl hover:bg-white shadow-sm"
                          >
                            <ChevronDown className="rotate-90" size={18} />
                          </button>
                          <span className="text-sm font-black text-slate-800">
                            {currentPage} <span className="text-slate-300 mx-1">/</span> {totalPages}
                          </span>
                          <button
                            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                            disabled={currentPage === totalPages}
                            className="p-2 text-slate-400 hover:text-indigo-600 disabled:opacity-30 disabled:hover:text-slate-400 transition-all border border-slate-200 rounded-xl hover:bg-white shadow-sm"
                          >
                            <ChevronDown className="-rotate-90" size={18} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center py-20 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="w-24 h-24 bg-indigo-50 rounded-[2rem] flex items-center justify-center mb-6 shadow-inner border border-indigo-100"
                  >
                    <Calculator className="text-indigo-600 w-10 h-10" />
                  </motion.div>
                  <h3 className="text-xl font-black text-slate-800 tracking-tight">Intelligence Module Idle</h3>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2 px-12 text-center leading-relaxed">Select specialized member profile and liability case to generate official amortization schedules</p>

                  <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 px-12 w-full max-w-2xl">
                    <div className="p-4 bg-slate-50 rounded-2xl text-center border border-slate-100 group hover:bg-white hover:shadow-xl transition-all">
                      <User size={16} className="mx-auto mb-2 text-indigo-400" />
                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-tighter leading-tight">Member<br />Profile</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl text-center border border-slate-100 group hover:bg-white hover:shadow-xl transition-all">
                      <Database size={16} className="mx-auto mb-2 text-amber-400" />
                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-tighter leading-tight">Master<br />Sync</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl text-center border border-slate-100 group hover:bg-white hover:shadow-xl transition-all">
                      <TrendingUp size={16} className="mx-auto mb-2 text-emerald-400" />
                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-tighter leading-tight">Projection<br />Logic</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl text-center border border-slate-100 group hover:bg-white hover:shadow-xl transition-all">
                      <Download size={16} className="mx-auto mb-2 text-indigo-400" />
                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-tighter leading-tight">Secure<br />Export</p>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-rose-50 border-2 border-rose-100 rounded-3xl p-6 flex items-start gap-4 shadow-xl shadow-rose-100/30"
                >
                  <div className="p-3 bg-rose-500 text-white rounded-2xl shadow-lg shadow-rose-200">
                    <AlertCircle size={20} />
                  </div>
                  <div>
                    <h5 className="text-xs font-black text-rose-900 uppercase tracking-widest">Access Interrupted</h5>
                    <p className="text-sm font-bold text-rose-700 mt-1">{error}</p>
                    <button
                      onClick={() => selectedMember && fetchMemberLoans(selectedMember.memberNo)}
                      className="mt-3 flex items-center gap-2 text-[10px] font-black text-rose-500 uppercase group"
                    >
                      <RefreshCw size={12} className="group-hover:rotate-180 transition-all duration-500" />
                      Retry Protocol
                    </button>
                  </div>
                </motion.div>
              )}
            </section>
          </div>
        </main>

        <footer className="px-2 py-1 border-t border-slate-200 bg-white">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <p className="text-[7px] font-black text-slate-300 uppercase tracking-wider">Matrix v4.2.0 • Secured Amortization Engine</p>
            <div className="flex items-center gap-2 text-[7px] font-black text-slate-400 uppercase tracking-widest">
              <span className="hover:text-slate-600 cursor-pointer transition-colors">Documentation</span>
              <span className="w-0.5 h-0.5 bg-slate-300 rounded-full"></span>
              <span className="hover:text-slate-600 cursor-pointer transition-colors">Support</span>
            </div>
          </div>
        </footer>

        {/* Modal Overlay Implementation */}
        <AnimatePresence>
          {showMemberLookup && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 backdrop-blur-sm bg-slate-900/60 transition-all duration-500">
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 30 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 30 }}
                className="bg-white rounded-[3rem] shadow-3xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-200"
              >
                <div className="bg-slate-900 px-8 py-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-500/20 rounded-2xl border border-indigo-500/10">
                      <User size={20} className="text-indigo-400" />
                    </div>
                    <div>
                      <h3 className="text-white font-black tracking-tight text-lg">Member No</h3>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em] mt-1">Cross-referencing Global Ledger</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowMemberLookup(false)}
                    className="p-3 bg-slate-800 text-slate-400 hover:text-white rounded-2xl transition-all active:scale-95"
                  >
                    <X size={20} />
                  </button>
                </div>
                <div className="flex-1 overflow-auto bg-slate-50 p-2 scrollbar-hide">
                  <MemberLookup
                    isModal={true}
                    onSelect={handleMemberSelect}
                    onClose={() => setShowMemberLookup(false)}
                  />
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <style>{`
          .scrollbar-hide::-webkit-scrollbar { display: none; }
          .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
          
          @media print {
            .col-span-12, aside, header, footer, button { display: none !important; }
            main { padding: 0 !important; }
            .col-span-12.lg\\:col-span-8 { width: 100% !important; display: block !important; }
            .bg-white { border: none !important; box-shadow: none !important; }
            table { font-size: 10px !important; }
            tr { page-break-inside: avoid; }
          }
        `}</style>
      </div>
    </ConfigProvider>
  );
};

export default EMIChart;
