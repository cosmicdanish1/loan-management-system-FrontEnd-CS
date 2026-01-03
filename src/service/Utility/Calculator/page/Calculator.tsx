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
  X
} from 'lucide-react';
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
  const [principal, setPrincipal] = useState<string>('100000');
  const [annualRate, setAnnualRate] = useState<string>('12');
  const [tenure, setTenure] = useState<string>('24');
  const [calculation, setCalculation] = useState<LoanCalculation | null>(null);
  const [activeTab, setActiveTab] = useState<'calculator' | 'schedule' | 'comparison'>('calculator');
  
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
    <div className="h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex flex-col overflow-hidden">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-2 py-1.5 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="p-1 bg-white/20 rounded-md backdrop-blur-sm">
              <CalcIcon className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white">Loan Calculator</h1>
              <p className="text-blue-100 text-xs">Real-time loan calculations</p>
            </div>
          </div>
          <button
            onClick={resetForm}
            className="px-2 py-1 bg-white/20 text-white rounded-md hover:bg-white/30 transition-all duration-200 backdrop-blur-sm flex items-center gap-1 text-xs"
          >
            <RefreshCw className="w-3 h-3" />
            Reset
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-1.5 mx-2 mt-1 shadow-sm rounded-r-md">
          <div className="flex items-center">
            <AlertCircle className="w-3 h-3 text-red-400 mr-1.5" />
            <p className="text-xs text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Loading Indicator */}
      {loading && (
        <div className="bg-blue-50 border-l-4 border-blue-400 p-1.5 mx-2 mt-1 shadow-sm rounded-r-md">
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600 mr-1.5"></div>
            <p className="text-xs text-blue-700">Loading loan data...</p>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-hidden p-1.5">
        <div className="max-w-7xl mx-auto h-full">
          <div className="grid grid-cols-12 gap-1.5 h-full">
            
            {/* Left Panel - Inputs */}
            <div className="col-span-12 lg:col-span-4 xl:col-span-3 space-y-1.5 overflow-y-auto scrollbar-hide max-h-full">
              
              {/* Member Selection */}
              <div className="bg-white rounded-md shadow-md border border-blue-100 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-2 py-1.5">
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3 text-white" />
                    <h2 className="text-white font-semibold text-xs">Member Information</h2>
                  </div>
                </div>
                
                <div className="p-2 space-y-1.5">
                  <div className="flex gap-1">
                    <input
                      type="text"
                      value={memberNo}
                      onChange={(e) => setMemberNo(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="Member Number (Optional)"
                      className="flex-1 px-1.5 py-1 border border-blue-200 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                    <button
                      onClick={() => setShowMemberLookup(true)}
                      className="px-1.5 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors shadow-sm"
                    >
                      <Search className="w-3 h-3" />
                    </button>
                  </div>
                  
                  {selectedMember && (
                    <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded p-1.5 border border-blue-200">
                      <p className="font-semibold text-blue-900 text-xs">{selectedMember.name}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 mt-1 text-xs">
                        <div>
                          <span className="text-blue-600">Salary:</span>
                          <p className="font-medium text-blue-900">{formatCurrency(selectedMember.basicPay)}</p>
                        </div>
                        <div>
                          <span className="text-blue-600">Eligible:</span>
                          <p className="font-medium text-green-600">{formatCurrency(selectedMember.eligibleAmount)}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Loan Type Selection */}
              <div className="bg-white rounded-md shadow-md border border-blue-100 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-2 py-1.5">
                  <div className="flex items-center gap-1">
                    <Target className="w-3 h-3 text-white" />
                    <h2 className="text-white font-semibold text-xs">Loan Type</h2>
                  </div>
                </div>
                
                <div className="p-2 space-y-1.5">
                  <select
                    value={selectedLoanType}
                    onChange={(e) => handleLoanTypeChange(e.target.value)}
                    className="w-full px-1.5 py-1 border border-blue-200 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  >
                    <option value="custom">Custom Loan</option>
                    {loanTypes.map((loanType) => (
                      <option key={loanType.code} value={loanType.code}>
                        {loanType.name} ({loanType.rate}%)
                      </option>
                    ))}
                  </select>
                  
                  {selectedLoanType !== 'custom' && (
                    <div className="bg-blue-50 rounded p-1.5 border border-blue-200">
                      {(() => {
                        const loanType = loanTypes.find(lt => lt.code === selectedLoanType);
                        return loanType ? (
                          <div className="text-xs">
                            <p className="font-medium text-blue-900 mb-1">{loanType.description}</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                              <div>
                                <span className="text-blue-600">Max Amount:</span>
                                <p className="font-medium">{formatCurrency(loanType.maxAmount)}</p>
                              </div>
                              <div>
                                <span className="text-blue-600">Max Tenure:</span>
                                <p className="font-medium">{loanType.maxTenure} months</p>
                              </div>
                            </div>
                          </div>
                        ) : null;
                      })()}
                    </div>
                  )}
                </div>
              </div>

              {/* Loan Parameters */}
              <div className="bg-white rounded-md shadow-md border border-blue-100 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-2 py-1.5">
                  <div className="flex items-center gap-1">
                    <CalcIcon className="w-3 h-3 text-white" />
                    <h2 className="text-white font-semibold text-xs">Loan Parameters</h2>
                  </div>
                </div>
                
                <div className="p-2 space-y-2">
                  {/* Principal Amount */}
                  <div>
                    <label className="flex items-center gap-1 text-xs font-medium text-blue-700 mb-1">
                      <DollarSign className="w-3 h-3 text-blue-600" />
                      Principal Amount
                    </label>
                    <input
                      type="number"
                      value={principal}
                      onChange={(e) => setPrincipal(e.target.value)}
                      className="w-full px-1.5 py-1 border border-blue-200 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-xs transition-all"
                      placeholder="Loan amount"
                      min="1000"
                      step="1000"
                    />
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 mt-1">
                      {[50000, 100000, 200000, 500000].map((amount) => (
                        <button
                          key={amount}
                          onClick={() => setPrincipal(amount.toString())}
                          className="px-1 py-0.5 text-xs bg-blue-50 text-blue-700 rounded hover:bg-blue-100 transition-colors"
                        >
                          {amount >= 100000 ? `${amount/100000}L` : `${amount/1000}K`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Interest Rate */}
                  <div>
                    <label className="flex items-center gap-1 text-xs font-medium text-blue-700 mb-1">
                      <Percent className="w-3 h-3 text-blue-600" />
                      Interest Rate (% p.a.)
                    </label>
                    <input
                      type="number"
                      value={annualRate}
                      onChange={(e) => setAnnualRate(e.target.value)}
                      className="w-full px-1.5 py-1 border border-blue-200 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-xs transition-all"
                      placeholder="Interest rate"
                      min="0"
                      max="50"
                      step="0.1"
                      disabled={selectedLoanType !== 'custom'}
                    />
                  </div>

                  {/* Tenure */}
                  <div>
                    <label className="flex items-center gap-1 text-xs font-medium text-blue-700 mb-1">
                      <Calendar className="w-3 h-3 text-blue-600" />
                      Tenure (Months)
                    </label>
                    <input
                      type="number"
                      value={tenure}
                      onChange={(e) => setTenure(e.target.value)}
                      className="w-full px-1.5 py-1 border border-blue-200 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-xs transition-all"
                      placeholder="Months"
                      min="1"
                      max="360"
                    />
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 mt-1">
                      {[12, 24, 36, 48, 60, 84].map((months) => (
                        <button
                          key={months}
                          onClick={() => setTenure(months.toString())}
                          className={`px-1 py-0.5 text-xs rounded transition-all ${
                            tenure === months.toString()
                              ? 'bg-blue-600 text-white shadow-md'
                              : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                          }`}
                        >
                          {months}m
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Panel - Results */}
            <div className="col-span-12 lg:col-span-8 xl:col-span-9">
              <div className="bg-white rounded-md shadow-md border border-blue-100 h-full flex flex-col overflow-hidden">
                
                {/* Tab Navigation */}
                <div className="flex border-b border-blue-200 bg-blue-50 px-2 overflow-x-auto scrollbar-hide">
                  {[
                    { id: 'calculator', label: 'Results', icon: CalcIcon },
                    { id: 'schedule', label: 'Schedule', icon: BarChart3 },
                    { id: 'comparison', label: 'Compare', icon: PieChart }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`px-2 py-1.5 text-xs font-medium border-b-2 transition-all flex items-center gap-1 whitespace-nowrap ${
                        activeTab === tab.id
                          ? 'border-blue-600 text-blue-600 bg-white'
                          : 'border-transparent text-blue-500 hover:text-blue-700 hover:bg-blue-100'
                      }`}
                    >
                      <tab.icon className="w-3 h-3" />
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab Content */}
                <div className="flex-1 overflow-y-auto scrollbar-hide p-2">
                  {calculation ? (
                    <>
                      {activeTab === 'calculator' && (
                        <div className="space-y-2 animate-fadeIn">
                          {/* Key Metrics */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-2 rounded-md text-white shadow-md transform hover:scale-105 transition-transform">
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="text-blue-100 text-xs font-medium">Monthly EMI</p>
                                  <p className="text-sm font-bold">{formatCurrency(calculation.emi)}</p>
                                </div>
                                <TrendingUp className="w-4 h-4 text-blue-200" />
                              </div>
                            </div>

                            <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-2 rounded-md text-white shadow-md transform hover:scale-105 transition-transform">
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="text-blue-100 text-xs font-medium">Total Amount</p>
                                  <p className="text-sm font-bold">{formatCurrency(calculation.totalAmount)}</p>
                                </div>
                                <DollarSign className="w-4 h-4 text-blue-200" />
                              </div>
                            </div>

                            <div className="bg-gradient-to-br from-blue-700 to-blue-800 p-2 rounded-md text-white shadow-md transform hover:scale-105 transition-transform sm:col-span-2 lg:col-span-1">
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="text-blue-100 text-xs font-medium">Total Interest</p>
                                  <p className="text-sm font-bold">{formatCurrency(calculation.totalInterest)}</p>
                                </div>
                                <Percent className="w-4 h-4 text-blue-200" />
                              </div>
                            </div>
                          </div>

                          {/* Loan Summary */}
                          <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-2 rounded-md border border-blue-200">
                            <h3 className="text-xs font-semibold text-blue-900 mb-1.5 flex items-center gap-1">
                              <CheckCircle className="w-3 h-3 text-blue-600" />
                              Loan Summary
                            </h3>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                              <div className="text-center">
                                <p className="text-blue-600">Principal</p>
                                <p className="font-semibold text-xs">{formatCurrency(parseFloat(principal))}</p>
                              </div>
                              <div className="text-center">
                                <p className="text-blue-600">Interest Rate</p>
                                <p className="font-semibold text-xs">{annualRate}%</p>
                              </div>
                              <div className="text-center">
                                <p className="text-blue-600">Tenure</p>
                                <p className="font-semibold text-xs">{tenure} months</p>
                              </div>
                              <div className="text-center">
                                <p className="text-blue-600">Interest Ratio</p>
                                <p className="font-semibold text-xs">
                                  {((calculation.totalInterest / parseFloat(principal)) * 100).toFixed(1)}%
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Payment Breakdown Chart */}
                          <div className="bg-white p-2 rounded-md border border-blue-200 shadow-sm">
                            <h3 className="text-xs font-semibold text-blue-900 mb-2">Payment Breakdown</h3>
                            <div className="space-y-2">
                              <div>
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-xs text-blue-600 flex items-center gap-1">
                                    <div className="w-2 h-2 bg-blue-500 rounded"></div>
                                    Principal
                                  </span>
                                  <span className="text-xs font-medium">{formatCurrency(parseFloat(principal))}</span>
                                </div>
                                <div className="w-full bg-blue-200 rounded-full h-1.5">
                                  <div 
                                    className="bg-gradient-to-r from-blue-500 to-blue-600 h-1.5 rounded-full transition-all duration-1000 ease-out" 
                                    style={{ 
                                      width: `${(parseFloat(principal) / calculation.totalAmount) * 100}%` 
                                    }}
                                  ></div>
                                </div>
                              </div>
                              <div>
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-xs text-blue-600 flex items-center gap-1">
                                    <div className="w-2 h-2 bg-blue-700 rounded"></div>
                                    Interest
                                  </span>
                                  <span className="text-xs font-medium">{formatCurrency(calculation.totalInterest)}</span>
                                </div>
                                <div className="w-full bg-blue-200 rounded-full h-1.5">
                                  <div 
                                    className="bg-gradient-to-r from-blue-700 to-blue-800 h-1.5 rounded-full transition-all duration-1000 ease-out" 
                                    style={{ 
                                      width: `${(calculation.totalInterest / calculation.totalAmount) * 100}%` 
                                    }}
                                  ></div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeTab === 'schedule' && (
                        <div className="space-y-2 animate-fadeIn">
                          <h3 className="text-xs font-semibold text-blue-900 flex items-center gap-1">
                            <BarChart3 className="w-3 h-3 text-blue-600" />
                            Amortization Schedule
                          </h3>
                          
                          {/* Mobile Card View */}
                          <div className="block md:hidden space-y-1.5 max-h-64 overflow-y-auto scrollbar-hide">
                            {calculation.monthlyBreakdown.map((row) => (
                              <div key={row.month} className="bg-gradient-to-r from-blue-50 to-blue-100 rounded p-1.5 border border-blue-200 shadow-sm">
                                <div className="flex justify-between items-center mb-1">
                                  <span className="font-semibold text-blue-900 text-xs">Month {row.month}</span>
                                  <span className="font-bold text-blue-600 text-xs">{formatCurrency(row.emi)}</span>
                                </div>
                                <div className="grid grid-cols-2 gap-1 text-xs">
                                  <div className="flex justify-between">
                                    <span className="text-blue-600">Principal:</span>
                                    <span className="text-blue-600 font-medium">{formatCurrency(row.principal)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-blue-600">Interest:</span>
                                    <span className="text-blue-700 font-medium">{formatCurrency(row.interest)}</span>
                                  </div>
                                  <div className="flex justify-between col-span-2 pt-1 border-t border-blue-200">
                                    <span className="text-blue-600">Balance:</span>
                                    <span className="font-semibold">{formatCurrency(row.balance)}</span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Desktop Table View */}
                          <div className="hidden md:block overflow-x-auto">
                            <div className="max-h-64 overflow-y-auto scrollbar-hide rounded border border-blue-200">
                            <table className="w-full text-xs">
                              <thead className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                                <tr>
                                  <th className="px-2 py-1.5 text-left font-semibold">Month</th>
                                  <th className="px-2 py-1.5 text-right font-semibold">EMI</th>
                                  <th className="px-2 py-1.5 text-right font-semibold">Principal</th>
                                  <th className="px-2 py-1.5 text-right font-semibold">Interest</th>
                                  <th className="px-2 py-1.5 text-right font-semibold">Balance</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-blue-200">
                                {calculation.monthlyBreakdown.map((row, index) => (
                                  <tr key={row.month} className={`hover:bg-blue-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-blue-25'}`}>
                                    <td className="px-2 py-1.5 font-medium text-blue-900">{row.month}</td>
                                    <td className="px-2 py-1.5 text-right font-semibold">{formatCurrency(row.emi)}</td>
                                    <td className="px-2 py-1.5 text-right text-blue-600 font-medium">{formatCurrency(row.principal)}</td>
                                    <td className="px-2 py-1.5 text-right text-blue-700 font-medium">{formatCurrency(row.interest)}</td>
                                    <td className="px-2 py-1.5 text-right font-semibold">{formatCurrency(row.balance)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeTab === 'comparison' && (
                        <div className="space-y-2 animate-fadeIn">
                          <h3 className="text-xs font-semibold text-blue-900 flex items-center gap-1">
                            <PieChart className="w-3 h-3 text-blue-600" />
                            Loan Type Comparison
                          </h3>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-2 gap-2">
                            {comparisonLoans.map((loan: any, index) => (
                              <div key={index} className="bg-gradient-to-br from-white to-blue-50 p-2 rounded-md border border-blue-200 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between mb-1.5">
                                  <h4 className="font-semibold text-blue-900 text-xs">{loan.loanType}</h4>
                                  <span className="text-xs bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded-full">{loan.rate}%</span>
                                </div>
                                <div className="space-y-1 text-xs">
                                  <div className="flex justify-between">
                                    <span className="text-blue-600">Amount:</span>
                                    <span className="font-medium">{formatCurrency(loan.adjustedAmount)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-blue-600">Tenure:</span>
                                    <span className="font-medium">{loan.adjustedTenure} months</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-blue-600">Monthly EMI:</span>
                                    <span className="font-semibold text-blue-600">{formatCurrency(loan.emi)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-blue-600">Total Interest:</span>
                                    <span className="font-semibold text-blue-700">{formatCurrency(loan.totalInterest)}</span>
                                  </div>
                                  <div className="flex justify-between pt-1 border-t border-blue-200">
                                    <span className="text-blue-600">Total Amount:</span>
                                    <span className="font-bold text-blue-800">{formatCurrency(loan.totalAmount)}</span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                      <div className="p-2 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full mb-2">
                        <CalcIcon className="w-8 h-8 text-blue-600" />
                      </div>
                      <h3 className="text-xs font-semibold text-blue-900 mb-1">Ready to Calculate</h3>
                      <p className="text-blue-600 text-xs">Enter loan details to see calculations and comparisons</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Member Lookup Modal */}
      {showMemberLookup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 backdrop-blur-sm">
          <div className="bg-white rounded-md shadow-2xl w-full max-w-4xl h-4/5 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between p-2 border-b bg-gradient-to-r from-blue-600 to-blue-700 text-white">
              <div className="flex items-center gap-1">
                <User className="w-3 h-3" />
                <h2 className="text-xs font-semibold">Select Member</h2>
              </div>
              <button
                onClick={() => setShowMemberLookup(false)}
                className="text-white hover:bg-white/20 p-1 rounded transition-colors"
              >
                <X className="w-3 h-3" />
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

      {/* Custom Styles */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        
        /* Hide scrollbars while keeping scroll functionality */
        .scrollbar-hide {
          -ms-overflow-style: none;  /* Internet Explorer 10+ */
          scrollbar-width: none;  /* Firefox */
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;  /* Safari and Chrome */
        }
        
        /* Responsive grid improvements */
        @media (max-width: 640px) {
          .grid-cols-2 {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        
        @media (max-width: 480px) {
          .grid-cols-4 {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .grid-cols-3 {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
      `}</style>
    </div>
  );
};

export default Calculator;
