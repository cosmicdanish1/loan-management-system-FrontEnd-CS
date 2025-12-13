import React, { useState, useEffect } from 'react';
import { Calculator as CalcIcon, DollarSign, Percent, Calendar, TrendingUp } from 'lucide-react';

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

const Calculator: React.FC = () => {
  const [principal, setPrincipal] = useState<string>('100000');
  const [annualRate, setAnnualRate] = useState<string>('12');
  const [tenure, setTenure] = useState<string>('24');
  const [calculation, setCalculation] = useState<LoanCalculation | null>(null);
  const [activeTab, setActiveTab] = useState<'calculator' | 'schedule'>('calculator');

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

  useEffect(() => {
    calculateLoan();
  }, [principal, annualRate, tenure]);

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className="h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-2 sm:p-3">
        <div className="flex items-center gap-2 mb-1">
          <CalcIcon className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
          <h1 className="text-sm sm:text-lg font-bold text-gray-900">Loan Calculator</h1>
        </div>
        <p className="text-xs text-gray-600 hidden sm:block">Calculate EMI, total interest, and amortization schedule</p>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-1 sm:p-2 bg-gray-50">
        <div className="max-w-5xl mx-auto">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-1 sm:gap-2">
          {/* Input Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded shadow-sm p-2 sm:p-3">
              <h2 className="text-sm sm:text-base font-semibold text-gray-900 mb-2 sm:mb-3">Loan Details</h2>
              
              <div className="space-y-2 sm:space-y-3">
                {/* Principal Amount */}
                <div>
                  <label className="flex items-center gap-1 text-xs font-medium text-gray-700 mb-1">
                    <DollarSign className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">Principal (₹)</span>
                  </label>
                  <input
                    type="number"
                    value={principal}
                    onChange={(e) => setPrincipal(e.target.value)}
                    className="w-full px-2 py-1.5 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-transparent text-sm"
                    placeholder="Loan amount"
                    min="1000"
                    step="1000"
                  />
                </div>

                {/* Interest Rate */}
                <div>
                  <label className="flex items-center gap-1 text-xs font-medium text-gray-700 mb-1">
                    <Percent className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">Rate (%)</span>
                  </label>
                  <input
                    type="number"
                    value={annualRate}
                    onChange={(e) => setAnnualRate(e.target.value)}
                    className="w-full px-2 py-1.5 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-transparent text-sm"
                    placeholder="Interest rate"
                    min="0"
                    max="50"
                    step="0.1"
                  />
                </div>

                {/* Tenure */}
                <div>
                  <label className="flex items-center gap-1 text-xs font-medium text-gray-700 mb-1">
                    <Calendar className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">Tenure (Months)</span>
                  </label>
                  <input
                    type="number"
                    value={tenure}
                    onChange={(e) => setTenure(e.target.value)}
                    className="w-full px-2 py-1.5 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-transparent text-sm"
                    placeholder="Months"
                    min="1"
                    max="360"
                  />
                </div>

                {/* Quick Tenure Options */}
                <div>
                  <p className="text-xs font-medium text-gray-700 mb-1">Quick:</p>
                  <div className="grid grid-cols-3 gap-1">
                    {[12, 24, 36, 48, 60, 84].map((months) => (
                      <button
                        key={months}
                        onClick={() => setTenure(months.toString())}
                        className={`px-1 py-1 text-xs rounded border transition-colors ${
                          tenure === months.toString()
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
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

          {/* Results Panel */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded shadow-sm p-2 sm:p-3">
              {/* Tab Navigation */}
              <div className="flex border-b border-gray-200 mb-2 overflow-x-auto">
                <button
                  onClick={() => setActiveTab('calculator')}
                  className={`px-2 py-1 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === 'calculator'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Results
                </button>
                <button
                  onClick={() => setActiveTab('schedule')}
                  className={`px-2 py-1 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === 'schedule'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Schedule
                </button>
              </div>

              {calculation ? (
                <>
                  {activeTab === 'calculator' && (
                    <div className="space-y-2">
                      {/* Key Metrics */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-2">
                        <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-2 rounded">
                          <div className="flex items-center justify-between">
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium text-blue-600">Monthly EMI</p>
                              <p className="text-sm font-bold text-blue-900 truncate">{formatCurrency(calculation.emi)}</p>
                            </div>
                            <TrendingUp className="w-4 h-4 text-blue-600 flex-shrink-0 ml-1" />
                          </div>
                        </div>

                        <div className="bg-gradient-to-r from-green-50 to-green-100 p-2 rounded">
                          <div className="flex items-center justify-between">
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium text-green-600">Total Amount</p>
                              <p className="text-sm font-bold text-green-900 truncate">{formatCurrency(calculation.totalAmount)}</p>
                            </div>
                            <DollarSign className="w-4 h-4 text-green-600 flex-shrink-0 ml-1" />
                          </div>
                        </div>

                        <div className="bg-gradient-to-r from-orange-50 to-orange-100 p-2 rounded">
                          <div className="flex items-center justify-between">
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium text-orange-600">Total Interest</p>
                              <p className="text-sm font-bold text-orange-900 truncate">{formatCurrency(calculation.totalInterest)}</p>
                            </div>
                            <Percent className="w-4 h-4 text-orange-600 flex-shrink-0 ml-1" />
                          </div>
                        </div>
                      </div>

                      {/* Loan Summary */}
                      <div className="bg-gray-50 p-2 rounded">
                        <h3 className="text-xs font-semibold text-gray-900 mb-1">Summary</h3>
                        <div className="grid grid-cols-2 gap-1 text-xs">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Principal:</span>
                            <span className="font-medium">{formatCurrency(parseFloat(principal))}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Rate:</span>
                            <span className="font-medium">{annualRate}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Tenure:</span>
                            <span className="font-medium">{tenure}m</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Interest %:</span>
                            <span className="font-medium">
                              {((calculation.totalInterest / parseFloat(principal)) * 100).toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Payment Breakdown Chart */}
                      <div className="bg-gray-50 p-2 rounded">
                        <h3 className="text-xs font-semibold text-gray-900 mb-1">Breakdown</h3>
                        <div className="space-y-1">
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs text-gray-600">Principal</span>
                              <span className="text-xs font-medium">{formatCurrency(parseFloat(principal))}</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-1.5">
                              <div 
                                className="bg-blue-600 h-1.5 rounded-full transition-all duration-300" 
                                style={{ 
                                  width: `${(parseFloat(principal) / calculation.totalAmount) * 100}%` 
                                }}
                              ></div>
                            </div>
                          </div>
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs text-gray-600">Interest</span>
                              <span className="text-xs font-medium">{formatCurrency(calculation.totalInterest)}</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-1.5">
                              <div 
                                className="bg-orange-500 h-1.5 rounded-full transition-all duration-300" 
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
                    <div className="space-y-1">
                      <h3 className="text-xs font-semibold text-gray-900">Payment Schedule</h3>
                      
                      {/* Mobile Card View */}
                      <div className="block sm:hidden space-y-1 max-h-60 overflow-y-auto">
                        {calculation.monthlyBreakdown.map((row) => (
                          <div key={row.month} className="bg-gray-50 rounded p-2 border text-xs">
                            <div className="flex justify-between items-center mb-1">
                              <span className="font-semibold">M{row.month}</span>
                              <span className="font-medium">{formatCurrency(row.emi)}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-1">
                              <div className="flex justify-between">
                                <span className="text-gray-600">P:</span>
                                <span className="text-blue-600">{formatCurrency(row.principal)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">I:</span>
                                <span className="text-orange-600">{formatCurrency(row.interest)}</span>
                              </div>
                              <div className="flex justify-between col-span-2 pt-1 border-t border-gray-200">
                                <span className="text-gray-600">Bal:</span>
                                <span className="font-medium">{formatCurrency(row.balance)}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Desktop Table View */}
                      <div className="hidden sm:block overflow-x-auto max-h-60 overflow-y-auto">
                        <table className="w-full text-xs">
                          <thead className="sticky top-0 bg-white">
                            <tr className="bg-gray-50">
                              <th className="px-1 py-1 text-left font-medium text-gray-900">M</th>
                              <th className="px-1 py-1 text-right font-medium text-gray-900">EMI</th>
                              <th className="px-1 py-1 text-right font-medium text-gray-900">Principal</th>
                              <th className="px-1 py-1 text-right font-medium text-gray-900">Interest</th>
                              <th className="px-1 py-1 text-right font-medium text-gray-900">Balance</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {calculation.monthlyBreakdown.map((row) => (
                              <tr key={row.month} className="hover:bg-gray-50">
                                <td className="px-1 py-1 font-medium">{row.month}</td>
                                <td className="px-1 py-1 text-right">{formatCurrency(row.emi)}</td>
                                <td className="px-1 py-1 text-right text-blue-600">{formatCurrency(row.principal)}</td>
                                <td className="px-1 py-1 text-right text-orange-600">{formatCurrency(row.interest)}</td>
                                <td className="px-1 py-1 text-right font-medium">{formatCurrency(row.balance)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-4">
                  <CalcIcon className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-xs text-gray-500">Enter loan details to calculate</p>
                </div>
              )}
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};

export default Calculator;
