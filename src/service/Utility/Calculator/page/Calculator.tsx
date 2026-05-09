import React, { useState, useEffect, useCallback, useMemo } from 'react';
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

  // Format currency
  const formatCurrency = useMemo(() => {
    return (amount: number): string => {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(amount);
    };
  }, []);

  // Load loan types from database
  const loadLoanTypes = useCallback(async () => {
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
      } else {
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
  }, []);

  // Handle loan type selection
  const handleLoanTypeChange = useCallback((loanTypeCode: string) => {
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
  }, [loanTypes, principal, tenure]);

  // Fetch member eligibility (real implementation)
  const fetchMemberEligibility = useCallback(async (memberNumber: string) => {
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
      } else {
        setError('Failed to load member eligibility data');
      }
    } catch (error) {
      setError('Failed to connect to database for eligibility check');
    } finally {
      setLoading(false);
    }
  }, [selectedMember]);

  // Handle member selection
  const handleMemberSelect = useCallback(async (member: any) => {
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
  }, [fetchMemberEligibility]);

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

  const calculateLoan = useCallback(() => {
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
  }, [principal, annualRate, tenure]);

  // Generate loan comparison
  const generateComparison = useCallback(() => {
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
  }, [principal, tenure, loanTypes]);

  useEffect(() => {
    calculateLoan();
    if (activeTab === 'comparison') {
      generateComparison();
    }
  }, [principal, annualRate, tenure, activeTab, calculateLoan, generateComparison]);

  const resetForm = useCallback(() => {
    setPrincipal('100000');
    setAnnualRate('12');
    setTenure('24');
    setSelectedLoanType('custom');
    setSelectedMember(null);
    setMemberNo('');
    setError(null);
  }, []);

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
          <div className="bg-white border-b border-slate-200 px-3 py-2 flex items-center justify-between z-10 shadow-sm shrink-0">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg text-white shadow-sm" style={{ backgroundColor: 'var(--accent-color)', borderRadius: 'var(--corner-radius)' }}>
                <CalcIcon size={14} />
              </div>
              <div>
                <h1 className="text-xs font-bold text-slate-800 tracking-tight leading-none">Loan Calculator</h1>
                <div className="flex items-center gap-1 mt-0.5 text-[8px] font-medium text-slate-400 uppercase tracking-wide leading-none">
                  <Building2 size={8} style={{ color: 'var(--accent-color)' }} /> Financial Analyzer
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={resetForm}
                className="h-7 px-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[9px] font-bold transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-wide"
              >
                <RefreshCw size={11} />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </div>
          </div>

          {/* Tab Control */}
          <div className="bg-white border-b border-slate-200 px-2 flex gap-0.5 shrink-0 overflow-x-auto scrollbar-hide">
            {[
              { id: 'calculator', label: 'Results', icon: CalcIcon },
              { id: 'schedule', label: 'Schedule', icon: BarChart3 },
              { id: 'comparison', label: 'Compare', icon: PieChart }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-2 text-[9px] font-bold uppercase tracking-wide transition-all relative whitespace-nowrap ${activeTab === tab.id
                  ? 'text-indigo-600'
                  : 'text-slate-400 hover:text-slate-600'
                  }`}
                style={activeTab === tab.id ? { color: 'var(--accent-color)' } : {}}
              >
                <div className="flex items-center gap-1.5">
                  <tab.icon size={11} />
                  {tab.label}
                </div>
                {activeTab === tab.id && (
                  <div
                    className="absolute bottom-0 left-0 w-full h-0.5 transition-all duration-200"
                    style={{ backgroundColor: 'var(--accent-color)' }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* Main Content Area */}
          <div className="flex-1 overflow-hidden relative p-2 sm:p-3">
            <div className="max-w-7xl mx-auto h-full grid grid-cols-12 gap-3">

              {/* Sidebar - Parameter Controls */}
              <div className="col-span-12 lg:col-span-4 xl:col-span-3 space-y-2 overflow-y-auto scrollbar-hide pr-1">

                {/* Member Intelligence Card */}
                <div className="bg-white border border-slate-200 overflow-hidden hover:border-indigo-300 transition-all shadow-sm" style={{ borderRadius: 'var(--corner-radius)' }}>
                  <div className="bg-slate-50 border-b border-slate-100 px-2 py-1.5 flex items-center gap-1.5">
                    <User size={10} style={{ color: 'var(--accent-color)' }} />
                    <h3 className="text-[9px] font-bold text-slate-700 tracking-wide uppercase">Member</h3>
                  </div>
                  <div className="p-2 space-y-2">
                    <div className="relative">
                      <input
                        type="text"
                        value={memberNo}
                        onChange={(e) => setMemberNo(e.target.value.replace(/[^0-9]/g, ''))}
                        placeholder="Member ID"
                        className="w-full h-7 pl-2 pr-8 bg-slate-50 border border-slate-100 rounded-lg text-[10px] font-medium text-slate-700 outline-none focus:bg-white transition-all shadow-inner"
                        style={{ borderRadius: 'var(--corner-radius)' }}
                      />
                      <button
                        onClick={() => setShowMemberLookup(true)}
                        className="absolute right-0.5 top-0.5 w-6 h-6 text-white flex items-center justify-center hover:opacity-90 transition-colors shadow-sm"
                        style={{ backgroundColor: 'var(--accent-color)', borderRadius: 'calc(var(--corner-radius) / 1.5)' }}
                      >
                        <Search size={10} />
                      </button>
                    </div>

                    {selectedMember ? (
                      <div
                        className="border rounded-lg p-2 space-y-1.5"
                        style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent-color)22' }}
                      >
                        <p className="text-[9px] font-bold uppercase tracking-tight truncate" style={{ color: 'var(--accent-color)' }}>{selectedMember.name}</p>
                        <div className="grid grid-cols-2 gap-1.5">
                          <div className="bg-white/50 p-1 rounded border" style={{ borderColor: 'var(--accent-color)11' }}>
                            <label className="text-[7px] font-bold uppercase block leading-none mb-0.5" style={{ color: 'var(--accent-color)', opacity: 0.6 }}>Salary</label>
                            <span className="text-[9px] font-bold" style={{ color: 'var(--accent-color)' }}>{formatCurrency(selectedMember.basicPay)}</span>
                          </div>
                          <div className="bg-white/50 p-1 rounded border border-emerald-100/50">
                            <label className="text-[7px] font-bold text-emerald-400 uppercase block leading-none mb-0.5">Eligible</label>
                            <span className="text-[9px] font-bold text-emerald-600">{formatCurrency(selectedMember.eligibleAmount)}</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="py-1.5 px-2 border border-dashed border-slate-200 rounded-lg flex items-center gap-1.5 text-slate-400">
                        <Info size={10} />
                        <span className="text-[8px] font-medium uppercase tracking-wide">No member</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Policy Framework Card */}
                <div className="bg-white border border-slate-200 overflow-hidden hover:border-indigo-300 transition-all shadow-sm" style={{ borderRadius: 'var(--corner-radius)' }}>
                  <div className="bg-slate-50 border-b border-slate-100 px-2 py-1.5 flex items-center gap-1.5">
                    <ShieldCheck size={10} style={{ color: 'var(--accent-color)' }} />
                    <h3 className="text-[9px] font-bold text-slate-700 tracking-wide uppercase">Loan Type</h3>
                  </div>
                  <div className="p-2 space-y-2">
                    <div className="space-y-1">
                      <label className="text-[8px] font-medium text-slate-400 uppercase tracking-tight ml-0.5">Type</label>
                      <select
                        value={selectedLoanType}
                        onChange={(e) => handleLoanTypeChange(e.target.value)}
                        className="w-full h-7 px-2 bg-slate-50 border border-slate-100 rounded-lg text-[10px] font-medium text-slate-700 outline-none focus:bg-white transition-all shadow-inner appearance-none cursor-pointer"
                        style={{ borderRadius: 'var(--corner-radius)' }}
                      >
                        <option value="custom">Custom</option>
                        {loanTypes.map((loanType) => (
                          <option key={loanType.code} value={loanType.code}>
                            {loanType.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedLoanType !== 'custom' && (
                      <div
                        className="bg-slate-50 border border-slate-100 p-1.5"
                        style={{ borderRadius: 'var(--corner-radius)' }}
                      >
                        <p className="text-[8px] font-medium text-slate-500 leading-snug mb-1 italic">
                          {loanTypes.find(lt => lt.code === selectedLoanType)?.description}
                        </p>
                        <div className="flex items-center justify-between text-[8px] font-bold uppercase tracking-tight" style={{ color: 'var(--accent-color)' }}>
                          <span>Max: {formatCurrency(loanTypes.find(lt => lt.code === selectedLoanType)?.maxAmount || 0)}</span>
                          <div className="w-0.5 h-0.5 bg-slate-300 rounded-full" />
                          <span>{loanTypes.find(lt => lt.code === selectedLoanType)?.maxTenure}M</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Calculation Parameters Card */}
                <div className="border overflow-hidden shadow-lg ring-2 ring-indigo-50" style={{ backgroundColor: 'var(--accent-color)', borderColor: 'var(--accent-color)', borderRadius: 'var(--corner-radius)' }}>
                  <div className="bg-white/10 px-2 py-1.5 flex items-center gap-1.5 border-b border-white/5">
                    <Settings size={10} className="text-indigo-100" style={{ opacity: 0.7 }} />
                    <h3 className="text-[9px] font-bold text-indigo-100 tracking-wide uppercase">Parameters</h3>
                  </div>
                  <div className="p-2 space-y-2">
                    <div className="space-y-1">
                      <label className="text-[8px] font-medium text-indigo-100/70 uppercase tracking-tight ml-0.5">Principal (₹)</label>
                      <div className="relative">
                        <DollarSign size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-white/50" />
                        <input
                          type="number"
                          value={principal}
                          onChange={(e) => setPrincipal(e.target.value)}
                          className="w-full h-7 pl-7 pr-2 bg-white/10 border border-white/20 rounded-lg text-xs font-bold text-white outline-none focus:bg-white/20 transition-all shadow-inner"
                          style={{ borderRadius: 'calc(var(--corner-radius) / 1.5)' }}
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[8px] font-medium text-indigo-100/70 uppercase tracking-tight ml-0.5">Rate (%)</label>
                      <div className="relative">
                        <Percent size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-white/50" />
                        <input
                          type="number"
                          value={annualRate}
                          onChange={(e) => setAnnualRate(e.target.value)}
                          disabled={selectedLoanType !== 'custom'}
                          className="w-full h-7 pl-7 pr-2 bg-white/10 border border-white/20 rounded-lg text-xs font-bold text-white outline-none focus:bg-white/20 transition-all shadow-inner disabled:opacity-50"
                          style={{ borderRadius: 'calc(var(--corner-radius) / 1.5)' }}
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[8px] font-medium text-indigo-100/70 uppercase tracking-tight ml-0.5">Months</label>
                      <div className="relative">
                        <Calendar size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-white/50" />
                        <input
                          type="number"
                          value={tenure}
                          onChange={(e) => setTenure(e.target.value)}
                          className="w-full h-7 pl-7 pr-2 bg-white/10 border border-white/20 rounded-lg text-xs font-bold text-white outline-none focus:bg-white/20 transition-all shadow-inner"
                          style={{ borderRadius: 'calc(var(--corner-radius) / 1.5)' }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Main Workspace - Dynamic Content */}
              <div className="col-span-12 lg:col-span-8 xl:col-span-9 bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden flex flex-col relative">

                <AnimatePresence mode="wait">
                  {calculation ? (
                    <div
                      key={activeTab}
                      className="flex-1 overflow-auto p-3 sm:p-4 scrollbar-hide"
                    >
                      {activeTab === 'calculator' && (
                        <div className="space-y-4 max-w-4xl mx-auto">

                          {/* Top Metric Cards */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {[
                              { label: 'Monthly EMI', value: formatCurrency(calculation.emi), icon: TrendingUp, color: 'var(--accent-color)' },
                              { label: 'Total Amount', value: formatCurrency(calculation.totalAmount), icon: ShieldCheck, color: 'emerald' },
                              { label: 'Interest', value: formatCurrency(calculation.totalInterest), icon: Percent, color: 'amber' }
                            ].map((metric) => (
                              <div key={metric.label} className="bg-slate-50 border border-slate-200 p-3 group transition-all shadow-sm" style={{ borderRadius: 'var(--corner-radius)' }}>
                                <div className="flex items-center justify-between mb-2">
                                  <div className="p-1.5 rounded-lg text-white shadow-sm" style={{ backgroundColor: metric.color === 'emerald' ? '#10b981' : metric.color === 'amber' ? '#f59e0b' : 'var(--accent-color)', borderRadius: 'calc(var(--corner-radius) / 1.5)' }}>
                                    <metric.icon size={14} />
                                  </div>
                                </div>
                                <h4 className="text-[8px] font-medium text-slate-400 uppercase tracking-wide mb-0.5">{metric.label}</h4>
                                <div className="text-base font-bold text-slate-800 tracking-tight leading-none transition-colors" style={{ color: metric.color === 'var(--accent-color)' ? 'var(--accent-color)' : '' }}>
                                  {metric.value}
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Loan Composition Chart */}
                          <div className="bg-white border border-slate-100 p-3 shadow-sm" style={{ borderRadius: 'var(--corner-radius)' }}>
                            <div className="flex items-center justify-between mb-3">
                              <h3 className="text-[10px] font-bold text-slate-800 tracking-wide uppercase flex items-center gap-1.5">
                                <PieChart size={12} style={{ color: 'var(--accent-color)' }} />
                                Breakdown
                              </h3>
                              <div className="flex items-center gap-2 text-[8px] font-medium uppercase tracking-wide">
                                <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--accent-color)' }} /> Principal</div>
                                <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--accent-soft)' }} /> Interest</div>
                              </div>
                            </div>

                            <div className="relative h-3 bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
                              <div
                                className="h-full transition-all duration-500"
                                style={{ 
                                  backgroundColor: 'var(--accent-color)',
                                  width: `${(parseFloat(principal) / calculation.totalAmount) * 100}%`
                                }}
                              />
                              <div className="flex-1 h-full" style={{ backgroundColor: 'var(--accent-soft)' }} />
                            </div>

                            <div className="grid grid-cols-2 gap-4 mt-3">
                              <div className="space-y-2">
                                <div className="flex items-center justify-between pb-2 border-b border-slate-50">
                                  <span className="text-[9px] font-medium text-slate-500 uppercase">Principal</span>
                                  <span className="text-xs font-bold text-slate-700">{formatCurrency(parseFloat(principal))}</span>
                                </div>
                                <div className="flex items-center justify-between pb-2 border-b border-slate-50">
                                  <span className="text-[9px] font-medium text-slate-500 uppercase">Interest</span>
                                  <span className="text-xs font-bold text-slate-700">{formatCurrency(calculation.totalInterest)}</span>
                                </div>
                              </div>
                              <div className="space-y-2">
                                <div className="flex items-center justify-between pb-2 border-b border-slate-50">
                                  <span className="text-[9px] font-medium text-slate-500 uppercase">Rate</span>
                                  <span className="text-xs font-bold" style={{ color: 'var(--accent-color)' }}>{annualRate}%</span>
                                </div>
                                <div className="flex items-center justify-between pb-2 border-b border-slate-50">
                                  <span className="text-[9px] font-medium text-slate-500 uppercase">Multiplier</span>
                                  <span className="text-xs font-bold text-slate-700">{(calculation.totalAmount / parseFloat(principal)).toFixed(2)}x</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Advisory Capsule */}
                          <div className="rounded-lg p-3 flex items-start gap-2 shadow-sm border-l-4" style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent-color)22', borderLeftColor: 'var(--accent-color)', borderRadius: 'var(--corner-radius)' }}>
                            <div className="bg-white p-1.5 rounded-lg shadow-sm shrink-0" style={{ color: 'var(--accent-color)' }}>
                              <ShieldCheck size={16} />
                            </div>
                            <div>
                              <p className="text-[9px] font-medium leading-relaxed" style={{ color: 'var(--accent-color)' }}>
                                <strong className="uppercase tracking-wide font-bold mr-1" style={{ color: 'var(--accent-color)' }}>Note:</strong>
                                For ₹{formatCurrency(parseFloat(principal))} over {tenure} months at {annualRate}%, your monthly EMI is {formatCurrency(calculation.emi)}.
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
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {comparisonLoans.length > 0 ? comparisonLoans.map((loan: any, index) => (
                            <div key={index} className="bg-white border border-slate-200 overflow-hidden transition-all shadow-sm flex flex-col hover:border-indigo-300" style={{ borderRadius: 'var(--corner-radius)' }}>
                              <div className="bg-slate-50 px-3 py-2 flex items-center justify-between border-b border-slate-100">
                                <h4 className="text-[10px] font-bold text-slate-800 tracking-wide uppercase">{loan.loanType}</h4>
                                <div className="px-2 py-0.5 rounded-full text-[8px] font-bold text-white tracking-wide uppercase" style={{ backgroundColor: 'var(--accent-color)' }}>
                                  {loan.rate}%
                                </div>
                              </div>
                              <div className="p-3 space-y-2 flex-1">
                                <div className="grid grid-cols-2 gap-2">
                                  <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                                    <label className="text-[7px] font-medium text-slate-400 uppercase block mb-0.5">Principal</label>
                                    <span className="text-[10px] font-bold text-slate-800">{formatCurrency(loan.adjustedAmount)}</span>
                                  </div>
                                  <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                                    <label className="text-[7px] font-medium text-slate-400 uppercase block mb-0.5">Tenure</label>
                                    <span className="text-[10px] font-bold text-slate-800">{loan.adjustedTenure}M</span>
                                  </div>
                                </div>
                                <div className="h-px bg-slate-100" />
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[8px] font-medium text-slate-500 uppercase tracking-wide">Monthly EMI</span>
                                    <span className="text-xs font-bold" style={{ color: 'var(--accent-color)' }}>{formatCurrency(loan.emi)}</span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-[8px] font-medium text-slate-500 uppercase tracking-wide">Interest</span>
                                    <span className="text-xs font-bold text-slate-400">{formatCurrency(loan.totalInterest)}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="px-3 py-2 bg-slate-900 flex items-center justify-between">
                                <span className="text-[8px] font-bold uppercase tracking-wide" style={{ color: 'var(--accent-soft)' }}>Total</span>
                                <span className="text-sm font-bold text-white">{formatCurrency(loan.totalAmount)}</span>
                              </div>
                            </div>
                          )) : (
                            <div className="col-span-full py-8 flex flex-col items-center justify-center text-slate-300">
                              <PieChart size={48} className="mb-3 opacity-20" />
                              <p className="text-[9px] font-medium uppercase tracking-wide">No data available</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-300">
                      <div>
                        <CalcIcon size={64} className="mb-3 opacity-10" />
                      </div>
                      <p className="text-[9px] font-medium uppercase tracking-wide">Enter parameters to calculate</p>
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
        {showMemberLookup && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 lg:p-12">
            <div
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
              </div>
            </div>
          )}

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
