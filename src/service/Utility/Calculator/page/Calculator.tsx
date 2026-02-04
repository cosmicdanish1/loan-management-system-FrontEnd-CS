import React, { useState, useEffect } from 'react';
import {
  Calculator as CalcIcon,
  DollarSign,
  Percent,
  Calendar,
  TrendingUp,
  User,
  Search,
  RefreshCw,
  BarChart3,
  PieChart,
  Target,
  AlertCircle,
  CheckCircle,
  X,
  Settings,
  Building2,
  ShieldCheck,
  Info,
  Database,
  ArrowRight
} from 'lucide-react';
import { ConfigProvider, Spin, message } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../store';
import { apiService } from '../../../../services/api';
import MemberLookup from '../../../../components/shared/MemberLookup/MemberLookup';

interface LoanCalculation {
  emi: number;
  totalAmount: number;
  totalInterest: number;
  monthlyBreakdown: Array<{
    month: number;
    emi: number;
    principal: number;
    interest: number;
    balance: number;
  }>;
}

interface LoanType {
  name: string;
  code: string;
  rate: number;
  maxAmount: number;
  maxTenure: number;
  description: string;
}

interface MemberData {
  memberNo: string;
  name: string;
  basicPay: number;
  activeLoans: number;
  totalOutstanding: number;
  eligibleAmount: number;
}

const Calculator: React.FC = () => {
  const theme = useSelector((state: RootState) => state.theme);
  const [principal, setPrincipal] = useState<string>('500000');
  const [annualRate, setAnnualRate] = useState<string>('12');
  const [tenure, setTenure] = useState<string>('24');
  const [calculation, setCalculation] = useState<LoanCalculation | null>(null);
  const [activeTab, setActiveTab] = useState('input');

  // Enhanced features
  const [selectedLoanType, setSelectedLoanType] = useState<string>('custom');
  const [loanTypes, setLoanTypes] = useState<LoanType[]>([]);
  const [memberNo, setMemberNo] = useState<string>('');
  const [selectedMember, setSelectedMember] = useState<MemberData | null>(null);
  const [showMemberLookup, setShowMemberLookup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [comparisonLoans, setComparisonLoans] = useState<LoanCalculation[]>([]);

  // Load loan types on component mount
  useEffect(() => {
    loadLoanTypes();
  }, []);

  // Load loan types from database
  const loadLoanTypes = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiService.getLoanRates();

      if (response.success && response.data) {
        const loanTypesData: LoanType[] = response.data.map((loan: any) => ({
          name: loan.name,
          code: loan.code,
          rate: parseFloat(loan.rate),
          maxAmount: parseFloat(loan.maxAmount || loan.max_amount || 0),
          maxTenure: parseInt(loan.maxTenure || loan.max_tenure || 60),
          description: loan.description || `${loan.name} with ${loan.rate}% interest rate`
        }));

        setLoanTypes(loanTypesData);
        console.log('Loaded loan types from database:', loanTypesData);
      } else {
        console.error('Failed to load loan types:', response.error);
        setError('Failed to load loan types from database');

        // Fallback to default loan types
        const fallbackLoanTypes: LoanType[] = [
          {
            name: 'Regular Loan',
            code: 'RLN',
            rate: 12.0,
            maxAmount: 500000,
            maxTenure: 60,
            description: 'Standard personal loan with competitive rates'
          },
          {
            name: 'Emergency Loan',
            code: 'ELN',
            rate: 15.0,
            maxAmount: 100000,
            maxTenure: 24,
            description: 'Quick approval for urgent financial needs'
          }
        ];
        setLoanTypes(fallbackLoanTypes);
      }
    } catch (error) {
      console.error('Error loading loan types:', error);
      setError('Failed to connect to database');

      // Fallback to default loan types
      const fallbackLoanTypes: LoanType[] = [
        {
          name: 'Regular Loan',
          code: 'RLN',
          rate: 12.0,
          maxAmount: 500000,
          maxTenure: 60,
          description: 'Standard personal loan with competitive rates'
        }
      ];
      setLoanTypes(fallbackLoanTypes);
    } finally {
      setLoading(false);
    }
  };

  // Handle loan type selection
  const handleLoanTypeChange = (loanTypeCode: string) => {
    setSelectedLoanType(loanTypeCode);
    if (loanTypeCode !== 'custom') {
      const loanType = loanTypes.find(lt => lt.code === loanTypeCode);
      if (loanType) {
        setAnnualRate(loanType.rate.toString());
        // Auto-adjust principal if it exceeds max amount
        if (parseFloat(principal) > loanType.maxAmount) {
          setPrincipal(loanType.maxAmount.toString());
        }
        // Auto-adjust tenure if it exceeds max tenure
        if (parseInt(tenure) > loanType.maxTenure) {
          setTenure(loanType.maxTenure.toString());
        }
      }
    }
  };

  // Handle member selection
  const handleMemberSelect = async (member: any) => {
    const memberData: MemberData = {
      memberNo: member.memberNo,
      name: member.memberName || member.name,
      basicPay: parseFloat(member.basicPay || '0'),
      activeLoans: 0,
      totalOutstanding: 0,
      eligibleAmount: 0
    };

    setSelectedMember(memberData);
    setMemberNo(member.memberNo);
    setShowMemberLookup(false);

    // In real implementation, fetch member loan eligibility
    await fetchMemberEligibility(member.memberNo);
  };

  // Fetch member eligibility (real implementation)
  const fetchMemberEligibility = async (memberNumber: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiService.getMemberEligibility(memberNumber);

      if (response.success && response.data) {
        const eligibilityData = response.data;

        if (selectedMember) {
          setSelectedMember({
            ...selectedMember,
            basicPay: parseFloat(eligibilityData.basicPay || 0),
            activeLoans: parseInt(eligibilityData.activeLoans || 0),
            totalOutstanding: parseFloat(eligibilityData.totalOutstanding || 0),
            eligibleAmount: parseFloat(eligibilityData.availableEligibility || 0)
          });
        }

        console.log('Member eligibility loaded:', eligibilityData);
      } else {
        console.error('Failed to load member eligibility:', response.error);
        setError('Failed to load member eligibility data');
      }
    } catch (error) {
      console.error('Error fetching member eligibility:', error);
      setError('Failed to connect to database for eligibility check');
    } finally {
      setLoading(false);
    }
  };

  // Loan calculation functions
  const calculateEMI = (p: number, r: number, n: number): number => {
    const monthlyRate = r / (12 * 100);
    if (monthlyRate === 0) return p / n;

    const emi = (p * monthlyRate * Math.pow(1 + monthlyRate, n)) /
      (Math.pow(1 + monthlyRate, n) - 1);
    return Math.round(emi * 100) / 100;
  };

  const generateAmortizationSchedule = (p: number, r: number, n: number, emi: number) => {
    const monthlyRate = r / (12 * 100);
    const schedule: Array<{
      month: number;
      emi: number;
      principal: number;
      interest: number;
      balance: number;
    }> = [];
    let balance = p;

    for (let month = 1; month <= n; month++) {
      const interestPayment = Math.round(balance * monthlyRate * 100) / 100;
      const principalPayment = Math.round((emi - interestPayment) * 100) / 100;
      balance = Math.round((balance - principalPayment) * 100) / 100;

      schedule.push({
        month,
        emi: emi,
        principal: principalPayment,
        interest: interestPayment,
        balance: Math.max(0, balance)
      });
    }

    return schedule;
  };

  const calculateLoan = () => {
    const p = parseFloat(principal);
    const r = parseFloat(annualRate);
    const n = parseInt(tenure);

    if (isNaN(p) || isNaN(r) || isNaN(n) || p <= 0 || r < 0 || n <= 0) {
      setCalculation(null);
      return;
    }

    const emi = calculateEMI(p, r, n);
    const totalAmount = Math.round(emi * n * 100) / 100;
    const totalInterest = Math.round((totalAmount - p) * 100) / 100;
    const monthlyBreakdown = generateAmortizationSchedule(p, r, n, emi);

    setCalculation({
      emi,
      totalAmount,
      totalInterest,
      monthlyBreakdown
    });
  };

  // Generate loan comparison
  const generateComparison = () => {
    const p = parseFloat(principal);
    const n = parseInt(tenure);

    if (isNaN(p) || isNaN(n) || p <= 0 || n <= 0) {
      setComparisonLoans([]);
      return;
    }

    const comparisons = loanTypes.map(loanType => {
      const adjustedAmount = Math.min(p, loanType.maxAmount);
      const adjustedTenure = Math.min(n, loanType.maxTenure);
      const emi = calculateEMI(adjustedAmount, loanType.rate, adjustedTenure);
      const totalAmount = Math.round(emi * adjustedTenure * 100) / 100;
      const totalInterest = Math.round((totalAmount - adjustedAmount) * 100) / 100;

      return {
        emi,
        totalAmount,
        totalInterest,
        monthlyBreakdown: [],
        loanType: loanType.name,
        rate: loanType.rate,
        adjustedAmount,
        adjustedTenure
      };
    });

    setComparisonLoans(comparisons as any);
  };

  useEffect(() => {
    calculateLoan();
    if (activeTab === 'comparison') {
      generateComparison();
    }
  }, [principal, annualRate, tenure, activeTab]);

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const resetForm = () => {
    setPrincipal('100000');
    setAnnualRate('12');
    setTenure('24');
    setSelectedLoanType('custom');
    setSelectedMember(null);
    setMemberNo('');
    setError(null);
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: theme.accentColor,
          borderRadius: theme.cornerRadius,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">
        <Spin spinning={loading} tip="Calculating..." size="large">

          {/* Header */}
          <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between z-10 shadow-sm shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl text-white shadow-lg shadow-indigo-100 ring-2 ring-indigo-50" style={{ backgroundColor: 'var(--accent-color)', borderRadius: 'var(--corner-radius)' }}>
                <CalcIcon size={18} />
              </div>
              <div>
                <h1 className="text-sm font-black text-slate-800 tracking-tight leading-none uppercase">Advanced Loan Calculator</h1>
                <div className="flex items-center gap-1.5 mt-1 text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                  <Building2 size={10} style={{ color: 'var(--accent-color)' }} /> Professional Financial Analyzer
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={resetForm}
                className="h-9 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-[10px] font-black transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest"
              >
                <RefreshCw size={14} />
                Reset Parameters
              </button>
            </div>
          </div>

          {/* Tab Control */}
          <div className="bg-white border-b border-slate-200 px-4 flex gap-1 shrink-0 overflow-x-auto scrollbar-hide">
            {[
              { id: 'calculator', label: '1. Analysis Results', icon: CalcIcon },
              { id: 'schedule', label: '2. Repayment Schedule', icon: BarChart3 },
              { id: 'comparison', label: '3. Comparative Analysis', icon: PieChart }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-3 text-[10px] font-black uppercase tracking-widest transition-all relative whitespace-nowrap ${activeTab === tab.id
                  ? 'text-indigo-600'
                  : 'text-slate-400 hover:text-slate-600'
                  }`}
                style={activeTab === tab.id ? { color: 'var(--accent-color)' } : {}}
              >
                <div className="flex items-center gap-2">
                  <tab.icon size={14} />
                  {tab.label}
                </div>
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute bottom-0 left-0 w-full h-0.5"
                    style={{ backgroundColor: 'var(--accent-color)' }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* Main Content Area */}
          <div className="flex-1 overflow-hidden relative p-4 lg:p-6">
            <div className="max-w-7xl mx-auto h-full grid grid-cols-12 gap-6">

              {/* Sidebar - Parameter Controls */}
              <div className="col-span-12 lg:col-span-4 xl:col-span-3 space-y-4 overflow-y-auto scrollbar-hide pr-2">

                {/* Member Intelligence Card */}
                <div className="bg-white border border-slate-200 overflow-hidden hover:border-indigo-300 transition-all shadow-sm" style={{ borderRadius: 'var(--corner-radius)' }}>
                  <div className="bg-slate-50 border-b border-slate-100 px-3 py-2 flex items-center gap-2">
                    <User size={12} style={{ color: 'var(--accent-color)' }} />
                    <h3 className="text-[10px] font-black text-slate-700 tracking-widest uppercase">Member Context</h3>
                  </div>
                  <div className="p-3 space-y-3">
                    <div className="relative">
                      <input
                        type="text"
                        value={memberNo}
                        onChange={(e) => setMemberNo(e.target.value.replace(/[^0-9]/g, ''))}
                        placeholder="MEMBER UNIT ID"
                        className="w-full h-9 pl-3 pr-10 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold text-slate-700 outline-none focus:bg-white transition-all shadow-inner uppercase tracking-wider"
                        style={{ borderRadius: 'var(--corner-radius)' }}
                      />
                      <button
                        onClick={() => setShowMemberLookup(true)}
                        className="absolute right-1 top-1 w-7 h-7 text-white flex items-center justify-center hover:opacity-90 transition-colors shadow-sm"
                        style={{ backgroundColor: 'var(--accent-color)', borderRadius: 'calc(var(--corner-radius) / 1.5)' }}
                      >
                        <Search size={12} />
                      </button>
                    </div>

                    {selectedMember ? (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="border rounded-xl p-3 space-y-2"
                        style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent-color)22' }}
                      >
                        <p className="text-[10px] font-black uppercase tracking-tight truncate" style={{ color: 'var(--accent-color)' }}>{selectedMember.name}</p>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="bg-white/50 p-1.5 rounded-lg border" style={{ borderColor: 'var(--accent-color)11' }}>
                            <label className="text-[8px] font-black uppercase block leading-none mb-1" style={{ color: 'var(--accent-color)', opacity: 0.6 }}>Salary</label>
                            <span className="text-[10px] font-bold" style={{ color: 'var(--accent-color)' }}>{formatCurrency(selectedMember.basicPay)}</span>
                          </div>
                          <div className="bg-white/50 p-1.5 rounded-lg border border-emerald-100/50">
                            <label className="text-[8px] font-black text-emerald-400 uppercase block leading-none mb-1">Eligibility</label>
                            <span className="text-[10px] font-bold text-emerald-600">{formatCurrency(selectedMember.eligibleAmount)}</span>
                          </div>
                        </div>
                      </motion.div>
                    ) : (
                      <div className="py-2 px-3 border border-dashed border-slate-200 rounded-xl flex items-center gap-2 text-slate-400">
                        <Info size={12} />
                        <span className="text-[9px] font-bold uppercase tracking-widest">No member context</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Policy Framework Card */}
                <div className="bg-white border border-slate-200 overflow-hidden hover:border-indigo-300 transition-all shadow-sm" style={{ borderRadius: 'var(--corner-radius)' }}>
                  <div className="bg-slate-50 border-b border-slate-100 px-3 py-2 flex items-center gap-2">
                    <ShieldCheck size={12} style={{ color: 'var(--accent-color)' }} />
                    <h3 className="text-[10px] font-black text-slate-700 tracking-widest uppercase">Policy Framework</h3>
                  </div>
                  <div className="p-3 space-y-3">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">Loan Instrument Type</label>
                      <select
                        value={selectedLoanType}
                        onChange={(e) => handleLoanTypeChange(e.target.value)}
                        className="w-full h-9 px-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold text-slate-700 outline-none focus:bg-white transition-all shadow-inner appearance-none cursor-pointer"
                        style={{ borderRadius: 'var(--corner-radius)' }}
                      >
                        <option value="custom">CUSTOM CONFIGURATION</option>
                        {loanTypes.map((loanType) => (
                          <option key={loanType.code} value={loanType.code}>
                            {loanType.name.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedLoanType !== 'custom' && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-slate-50 border border-slate-100 p-3"
                        style={{ borderRadius: 'var(--corner-radius)' }}
                      >
                        <p className="text-[9px] font-bold text-slate-500 uppercase leading-relaxed mb-2 italic">
                          "{loanTypes.find(lt => lt.code === selectedLoanType)?.description}"
                        </p>
                        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-tighter" style={{ color: 'var(--accent-color)' }}>
                          <span>Max: {formatCurrency(loanTypes.find(lt => lt.code === selectedLoanType)?.maxAmount || 0)}</span>
                          <div className="w-1 h-1 bg-slate-300 rounded-full" />
                          <span>Term: {loanTypes.find(lt => lt.code === selectedLoanType)?.maxTenure}M</span>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>

                {/* Calculation Parameters Card */}
                <div className="border overflow-hidden shadow-xl ring-4 ring-indigo-50" style={{ backgroundColor: 'var(--accent-color)', borderColor: 'var(--accent-color)', borderRadius: 'var(--corner-radius)' }}>
                  <div className="bg-white/10 px-3 py-2 flex items-center gap-2 border-b border-white/5">
                    <Settings size={12} className="text-indigo-100" style={{ opacity: 0.7 }} />
                    <h3 className="text-[10px] font-black text-indigo-100 tracking-widest uppercase">Parameters</h3>
                  </div>
                  <div className="p-4 space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black text-indigo-100/70 uppercase tracking-tight ml-1">Principal (₹)</label>
                      <div className="relative">
                        <DollarSign size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
                        <input
                          type="number"
                          value={principal}
                          onChange={(e) => setPrincipal(e.target.value)}
                          className="w-full h-10 pl-8 pr-3 bg-white/10 border border-white/20 rounded-xl text-sm font-black text-white outline-none focus:bg-white/20 transition-all shadow-inner"
                          style={{ borderRadius: 'calc(var(--corner-radius) / 1.5)' }}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black text-indigo-100/70 uppercase tracking-tight ml-1">Interest Rate (%)</label>
                      <div className="relative">
                        <Percent size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
                        <input
                          type="number"
                          value={annualRate}
                          onChange={(e) => setAnnualRate(e.target.value)}
                          disabled={selectedLoanType !== 'custom'}
                          className="w-full h-10 pl-8 pr-3 bg-white/10 border border-white/20 rounded-xl text-sm font-black text-white outline-none focus:bg-white/20 transition-all shadow-inner disabled:opacity-50"
                          style={{ borderRadius: 'calc(var(--corner-radius) / 1.5)' }}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black text-indigo-100/70 uppercase tracking-tight ml-1">Tenure (Months)</label>
                      <div className="relative">
                        <Calendar size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
                        <input
                          type="number"
                          value={tenure}
                          onChange={(e) => setTenure(e.target.value)}
                          className="w-full h-10 pl-8 pr-3 bg-white/10 border border-white/20 rounded-xl text-sm font-black text-white outline-none focus:bg-white/20 transition-all shadow-inner"
                          style={{ borderRadius: 'calc(var(--corner-radius) / 1.5)' }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Main Workspace - Dynamic Content */}
              <div className="col-span-12 lg:col-span-8 xl:col-span-9 bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden flex flex-col relative">

                <AnimatePresence mode="wait">
                  {calculation ? (
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, alpha: 0, y: 10 }}
                      animate={{ opacity: 1, alpha: 1, y: 0 }}
                      exit={{ opacity: 0, alpha: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                      className="flex-1 overflow-auto p-6 scrollbar-hide"
                    >
                      {activeTab === 'calculator' && (
                        <div className="space-y-8 max-w-4xl mx-auto">

                          {/* Top Metric Cards */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {[
                              { label: 'Monthly Repayment', value: formatCurrency(calculation.emi), icon: TrendingUp, color: 'var(--accent-color)' },
                              { label: 'Total Obligations', value: formatCurrency(calculation.totalAmount), icon: ShieldCheck, color: 'emerald' },
                              { label: 'Interest Payload', value: formatCurrency(calculation.totalInterest), icon: Percent, color: 'amber' }
                            ].map((metric) => (
                              <div key={metric.label} className="bg-slate-50 border border-slate-200 p-5 group transition-all shadow-sm" style={{ borderRadius: 'var(--corner-radius)' }}>
                                <div className="flex items-center justify-between mb-4">
                                  <div className="p-2 rounded-xl text-white shadow-lg" style={{ backgroundColor: metric.color === 'emerald' ? '#10b981' : metric.color === 'amber' ? '#f59e0b' : 'var(--accent-color)', borderRadius: 'calc(var(--corner-radius) / 1.5)' }}>
                                    <metric.icon size={18} />
                                  </div>
                                  <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest">METRIC_01</div>
                                </div>
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{metric.label}</h4>
                                <div className="text-xl font-black text-slate-800 tracking-tight leading-none transition-colors" style={{ color: metric.color === 'var(--accent-color)' ? 'var(--accent-color)' : '' }}>
                                  {metric.value}
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Loan Composition Chart */}
                          <div className="bg-white border border-slate-100 p-6 shadow-sm" style={{ borderRadius: 'var(--corner-radius)' }}>
                            <div className="flex items-center justify-between mb-6">
                              <h3 className="text-[11px] font-black text-slate-800 tracking-widest uppercase flex items-center gap-2">
                                <PieChart size={16} style={{ color: 'var(--accent-color)' }} />
                                Repayment Composition
                              </h3>
                              <div className="flex items-center gap-4 text-[9px] font-black uppercase tracking-widest">
                                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--accent-color)' }} /> Principal</div>
                                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--accent-soft)' }} /> Interest</div>
                              </div>
                            </div>

                            <div className="relative h-4 bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${(parseFloat(principal) / calculation.totalAmount) * 100}%` }}
                                className="h-full"
                                style={{ backgroundColor: 'var(--accent-color)' }}
                              />
                              <div className="flex-1 h-full" style={{ backgroundColor: 'var(--accent-soft)' }} />
                            </div>

                            <div className="grid grid-cols-2 gap-8 mt-6">
                              <div className="space-y-4">
                                <div className="flex items-center justify-between pb-3 border-b border-slate-50">
                                  <span className="text-[10px] font-bold text-slate-500 uppercase">Original Principal</span>
                                  <span className="text-sm font-black text-slate-700">{formatCurrency(parseFloat(principal))}</span>
                                </div>
                                <div className="flex items-center justify-between pb-3 border-b border-slate-50">
                                  <span className="text-[10px] font-bold text-slate-500 uppercase">Interest Quotient</span>
                                  <span className="text-sm font-black text-slate-700">{formatCurrency(calculation.totalInterest)}</span>
                                </div>
                              </div>
                              <div className="space-y-4">
                                <div className="flex items-center justify-between pb-3 border-b border-slate-50">
                                  <span className="text-[10px] font-bold text-slate-500 uppercase">Effective Rate</span>
                                  <span className="text-sm font-black" style={{ color: 'var(--accent-color)' }}>{annualRate}% P.A.</span>
                                </div>
                                <div className="flex items-center justify-between pb-3 border-b border-slate-50">
                                  <span className="text-[10px] font-bold text-slate-500 uppercase">Repayment Multiplier</span>
                                  <span className="text-sm font-black text-slate-700">{(calculation.totalAmount / parseFloat(principal)).toFixed(2)}x</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Advisory Capsule */}
                          <div className="rounded-[2rem] p-5 flex items-start gap-4 shadow-sm border-l-8" style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent-color)22', borderLeftColor: 'var(--accent-color)', borderRadius: 'var(--corner-radius)' }}>
                            <div className="bg-white p-2.5 rounded-2xl shadow-sm shrink-0" style={{ color: 'var(--accent-color)' }}>
                              <ShieldCheck size={24} />
                            </div>
                            <div>
                              <p className="text-[11px] font-bold leading-relaxed" style={{ color: 'var(--accent-color)' }}>
                                <strong className="uppercase tracking-widest font-black mr-2 underline decoration-2 underline-offset-4" style={{ color: 'var(--accent-color)' }}>Calculation Audit:</strong>
                                This forecast is derived from a standard reducing balance methodology. For a principal sum of <span className="font-extrabold">{formatCurrency(parseFloat(principal))}</span> over <span className="font-extrabold">{tenure} months</span> at <span className="font-extrabold">{annualRate}%</span>, your optimized monthly commitment is <span className="font-extrabold">{formatCurrency(calculation.emi)}</span>.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeTab === 'schedule' && (
                        <div className="space-y-6">
                          <div className="bg-white border border-slate-100 overflow-hidden shadow-sm" style={{ borderRadius: 'var(--corner-radius)' }}>
                            <div className="bg-slate-900 px-6 py-4 flex items-center justify-between">
                              <h3 className="text-[11px] font-black text-white tracking-widest uppercase flex items-center gap-2">
                                <BarChart3 size={14} style={{ color: 'var(--accent-color)' }} />
                                Fully Amortized Repayment Schedule
                              </h3>
                              <div className="text-[9px] font-black uppercase tracking-widest bg-white/10 px-3 py-1 rounded-full border border-white/5" style={{ color: 'var(--accent-soft)' }}>
                                Accurate to 2 precision
                              </div>
                            </div>

                            <div className="max-h-[500px] overflow-auto scrollbar-hide">
                              <table className="w-full text-left border-collapse">
                                <thead className="sticky top-0 bg-slate-50 z-20 shadow-sm">
                                  <tr>
                                    <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-200">Ref.</th>
                                    <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-200">Installment</th>
                                    <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-200">Principal</th>
                                    <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-200">Interest</th>
                                    <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-200">Closing Balance</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {calculation.monthlyBreakdown.map((row, index) => (
                                    <tr key={row.month} className="group hover:bg-slate-50 transition-colors border-b border-slate-100">
                                      <td className="px-6 py-4">
                                        <div className="w-6 h-6 bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-500 group-hover:bg-indigo-600 group-hover:text-white transition-all" style={{ borderRadius: 'calc(var(--corner-radius) / 2)' }} onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--accent-color)')} onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '')}>
                                          {row.month}
                                        </div>
                                      </td>
                                      <td className="px-6 py-4 text-[11px] font-black text-slate-700 tracking-tight">{formatCurrency(row.emi)}</td>
                                      <td className="px-6 py-4 text-[11px] font-bold text-slate-500">{formatCurrency(row.principal)}</td>
                                      <td className="px-6 py-4 text-[11px] font-bold" style={{ color: 'var(--accent-color)', opacity: 0.7 }}>{formatCurrency(row.interest)}</td>
                                      <td className="px-6 py-4 text-[11px] font-black text-slate-700 tracking-tighter shadow-sm">{formatCurrency(row.balance)}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeTab === 'comparison' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-2">
                          {comparisonLoans.length > 0 ? comparisonLoans.map((loan: any, index) => (
                            <div key={index} className="bg-white border border-slate-200 overflow-hidden transition-all shadow-sm flex flex-col group active:scale-[0.98]" style={{ borderRadius: 'var(--corner-radius)' }} onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--accent-color)')} onMouseLeave={(e) => (e.currentTarget.style.borderColor = '')}>
                              <div className="bg-slate-50 px-5 py-4 flex items-center justify-between border-b border-slate-100">
                                <h4 className="text-[11px] font-black text-slate-800 tracking-widest uppercase">{loan.loanType}</h4>
                                <div className="px-3 py-1 rounded-full text-[9px] font-black text-white tracking-widest uppercase shadow-md shadow-indigo-100" style={{ backgroundColor: 'var(--accent-color)' }}>
                                  {loan.rate}% Rate
                                </div>
                              </div>
                              <div className="p-6 space-y-4 flex-1">
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                                    <label className="text-[8px] font-black text-slate-400 uppercase block mb-1">Capped Principal</label>
                                    <span className="text-[12px] font-black text-slate-800">{formatCurrency(loan.adjustedAmount)}</span>
                                  </div>
                                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                                    <label className="text-[8px] font-black text-slate-400 uppercase block mb-1">Capped Tenure</label>
                                    <span className="text-[12px] font-black text-slate-800">{loan.adjustedTenure} Months</span>
                                  </div>
                                </div>
                                <div className="h-px bg-slate-50" />
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Monthly Commitment</span>
                                    <span className="text-sm font-black font-mono tracking-tighter" style={{ color: 'var(--accent-color)' }}>{formatCurrency(loan.emi)}</span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Aggregate Interest</span>
                                    <span className="text-sm font-black text-slate-400">{formatCurrency(loan.totalInterest)}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="px-6 py-4 bg-slate-900 flex items-center justify-between">
                                <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: 'var(--accent-soft)' }}>Final Obligation</span>
                                <span className="text-sm font-black text-white">{formatCurrency(loan.totalAmount)}</span>
                              </div>
                            </div>
                          )) : (
                            <div className="col-span-full py-12 flex flex-col items-center justify-center text-slate-300">
                              <PieChart size={64} className="mb-4 opacity-20" />
                              <p className="text-[10px] font-black uppercase tracking-widest">No benchmark data available</p>
                            </div>
                          )}
                        </div>
                      )}
                    </motion.div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-300">
                      <motion.div
                        animate={{ scale: [1, 1.05, 1], rotate: [0, 5, -5, 0] }}
                        transition={{ repeat: Infinity, duration: 4 }}
                      >
                        <CalcIcon size={80} className="mb-4 opacity-10" />
                      </motion.div>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em]">Input parameters to begin ledger simulation</p>
                    </div>
                  )}
                </AnimatePresence>

                {/* Fixed Footer within Workspace */}
                <div className="absolute bottom-0 left-0 w-full px-6 py-4 bg-white/80 backdrop-blur-md border-t border-slate-100 flex items-center justify-between z-20 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                  <div className="flex items-center gap-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    <span>Audit Status: <span className="text-emerald-500">Verified</span></span>
                    <div className="w-1 h-1 bg-slate-200 rounded-full" />
                    <span>Computation: <span className="text-slate-800">Dynamic</span></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-[9px] font-black px-2.5 py-1 rounded-full border" style={{ color: 'var(--accent-color)', backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent-color)22' }}>
                      V4.2 ENGINE
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Spin>

        {/* Member Lookup Modal */}
        <AnimatePresence>
          {showMemberLookup && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 lg:p-12"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white shadow-2xl w-full max-w-5xl h-[80vh] flex flex-col overflow-hidden border border-white/20"
                style={{ borderRadius: 'var(--corner-radius)' }}
              >
                <div className="flex items-center justify-between p-6 bg-slate-900 text-white shadow-xl">
                  <div className="flex items-center gap-3">
                    <User className="w-6 h-6" style={{ color: 'var(--accent-color)' }} />
                    <div>
                      <h2 className="text-lg font-black tracking-tight uppercase leading-none">Select Member Unit</h2>
                      <p className="text-[10px] font-bold uppercase tracking-widest mt-1" style={{ color: 'var(--accent-soft)' }}>Cross-referencing Global Ledger</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowMemberLookup(false)}
                    className="w-10 h-10 bg-white/10 text-white rounded-2xl flex items-center justify-center hover:bg-white/20 transition-all transform active:scale-95"
                  >
                    <X size={20} />
                  </button>
                </div>
                <div className="flex-1 overflow-hidden bg-slate-50">
                  <MemberLookup
                    isModal={true}
                    onSelect={handleMemberSelect}
                    onClose={() => setShowMemberLookup(false)}
                  />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <style>{`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fadeIn {
            animation: fadeIn 0.3s ease-out;
          }
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
          .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
        `}</style>
      </div >
    </ConfigProvider >
  );
};

export default Calculator;
