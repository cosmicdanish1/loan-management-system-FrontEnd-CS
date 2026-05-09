import React, { useState } from 'react';
import {
  Calculator,
  RotateCcw,
  Send,
  FileText,
  TrendingUp,
  IndianRupee,
  ChevronDown,
  Database,
  ArrowUpRight,
  Percent,
  Wallet,
  CheckCircle2,
  Loader2,
  List
} from 'lucide-react';
import { DatePicker, ConfigProvider, message, Modal } from 'antd';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { useInterestCalculator } from '../hook/useIntresterCal';
import apiService from '../../../../services/api';

import type {
  InterestCalculatorProps as IInterestCalculatorProps
} from '../interface/interfaces';

// Initialize dayjs plugin
dayjs.extend(customParseFormat);

const InterestCalculation: React.FC<IInterestCalculatorProps> = ({
  initialData,
  onCalculationComplete,
  onError,
  disabled = false,
  showCrystalReport = true
}) => {
  const {
    formData,
    updateField,
    resetForm,
    validateForm,
    calculateInterest,
    isLoading,
    errors
  } = useInterestCalculator(initialData);

  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationResult, setCalculationResult] = useState<any>(null);

  // Helper to parse the custom date format 'DD-MMM-YYYY' used in this project
  const parseProjectDate = (dateStr: string) => {
    return dayjs(dateStr, 'DD-MMM-YYYY');
  };

  const handleCalculate = async () => {
    const validation = validateForm();
    if (!validation.isValid) {
      return;
    }

    try {
      setIsCalculating(true);
      const result = await calculateInterest();
      setCalculationResult(result);
      onCalculationComplete?.(result);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Calculation failed';
      onError?.(errorMessage);
    } finally {
      setIsCalculating(false);
    }
  };

  const [isPosting, setIsPosting] = useState(false);

  const handlePost = async () => {
    if (!calculationResult) return;

    Modal.confirm({
      title: 'Confirm Interest Posting',
      content: `This will post interest of ₹${calculationResult.postAmount.toLocaleString()} for ${formData.selectedAccount}. This action cannot be undone.`,
      okText: 'Post Now',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        setIsPosting(true);
        try {
          const fromDateISO = dayjs(formData.fromDate, 'DD-MMM-YYYY').format('YYYY-MM-DD');
          const toDateISO = dayjs(formData.toDate, 'DD-MMM-YYYY').format('YYYY-MM-DD');

          const response = await apiService.updateSavingInterest({
            fromDate: fromDateISO,
            toDate: toDateISO,
            interestRate: parseFloat(formData.rate) || 4,
            accountHead: formData.selectedAccount,
            narration: `Interest posting for ${formData.selectedAccount} — ${formData.fromDate} to ${formData.toDate}`,
          });

          if (response.success) {
            message.success(`Interest posted successfully for ${(response.data as any)?.totalMembers || 0} members`);
            setCalculationResult(null);
            resetForm();
          } else {
            message.error((response as any).message || 'Posting failed');
          }
        } catch (err: any) {
          message.error(err.message || 'Error posting interest');
        } finally {
          setIsPosting(false);
        }
      }
    });
  };

  const handleCrystalReport = () => {
    message.info('Crystal Report generation is not available in this version.');
  };

  const handleReset = () => {
    resetForm();
    setCalculationResult(null);
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#4f46e5', // indigo-600
          borderRadius: 12,
        },
      }}
    >
      <div className="min-h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100">
        {/* Header Area */}
        <div className="bg-white border-b border-slate-200 px-4 py-2 flex flex-col md:flex-row md:items-center justify-between gap-3 sticky top-0 z-10 shadow-sm transition-all duration-300">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-100 ring-4 ring-indigo-50">
              <Calculator size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">Interest Calculator</h1>
              <p className="text-slate-500 text-[10px] font-medium uppercase tracking-widest mt-0.5 opacity-70">Investment & Dividend Management</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              disabled={disabled}
              className="px-4 py-2 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg text-sm font-semibold transition-all flex items-center gap-2"
            >
              <RotateCcw size={16} />
              Reset Form
            </button>
            <button
              onClick={handleCalculate}
              disabled={disabled || isCalculating}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold shadow-md shadow-indigo-100 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95"
            >
              {isCalculating ? <Loader2 size={16} className="animate-spin" /> : <Calculator size={16} />}
              {isCalculating ? 'Calculating...' : 'Run Analysis'}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4 lg:p-6">
          <div className="max-w-7xl mx-auto space-y-4">

            {/* Top Selection & Parameters */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

              {/* Account Type Selection Card */}
              <div className="lg:col-span-8 border border-indigo-100 rounded-2xl p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-2 mb-4">
                  <div className="bg-indigo-50 p-1.5 rounded-lg text-indigo-600">
                    <Wallet size={16} />
                  </div>
                  <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Interest Scope</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-slate-500 font-bold text-[10px] uppercase mb-1.5 block tracking-widest">Select Account Type</label>
                      <div className="relative group">
                        <select
                          value={formData.selectedAccount}
                          onChange={(e) => updateField('selectedAccount', e.target.value)}
                          disabled={disabled}
                          className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all appearance-none cursor-pointer"
                        >
                          <option value="RECURRING DEPOSIT">RECURRING DEPOSIT</option>
                          <option value="SAVINGS ACCOUNT">SAVINGS ACCOUNT</option>
                          <option value="CURRENT ACCOUNT">CURRENT ACCOUNT</option>
                          <option value="FIXED DEPOSIT">FIXED DEPOSIT</option>
                          <option value="NRI ACCOUNT">NRI ACCOUNT</option>
                        </select>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                          <ChevronDown size={18} />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-slate-500 font-bold text-[10px] uppercase mb-1.5 block tracking-widest">From Date</label>
                        <DatePicker
                          value={parseProjectDate(formData.fromDate)}
                          onChange={(date) => updateField('fromDate', date ? date.format('DD-MMM-YYYY') : '')}
                          format="DD-MMM-YYYY"
                          className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700"
                          disabled={disabled}
                          allowClear={false}
                        />
                      </div>
                      <div>
                        <label className="text-slate-500 font-bold text-[10px] uppercase mb-1.5 block tracking-widest">To Date</label>
                        <DatePicker
                          value={parseProjectDate(formData.toDate)}
                          onChange={(date) => updateField('toDate', date ? date.format('DD-MMM-YYYY') : '')}
                          format="DD-MMM-YYYY"
                          className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700"
                          disabled={disabled}
                          allowClear={false}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="text-slate-500 font-bold text-[10px] uppercase mb-1.5 block tracking-widest">Interest Rate (%)</label>
                      <div className="relative">
                        <input
                          type="number"
                          value={formData.rate}
                          onChange={(e) => updateField('rate', e.target.value)}
                          placeholder="0.00"
                          className={`w-full bg-slate-50 border-2 rounded-xl px-4 py-2.5 pr-10 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${errors.rate ? 'border-rose-300' : 'border-slate-100'
                            }`}
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                          <Percent size={14} />
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="text-slate-500 font-bold text-[10px] uppercase mb-1.5 block tracking-widest">Min Calculation Amount</label>
                      <div className="relative">
                        <input
                          type="number"
                          value={formData.minInterestAmount}
                          onChange={(e) => updateField('minInterestAmount', e.target.value)}
                          placeholder="0.00"
                          className={`w-full bg-slate-50 border-2 rounded-xl px-4 py-2.5 pr-10 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${errors.minInterestAmount ? 'border-rose-300' : 'border-slate-100'
                            }`}
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                          <IndianRupee size={14} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Posting & Reports Card */}
              <div className="lg:col-span-4 border border-rose-100 rounded-2xl p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-2 mb-4">
                  <div className="bg-rose-50 p-1.5 rounded-lg text-rose-600">
                    <Send size={16} />
                  </div>
                  <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Finalize Transaction</h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-slate-500 font-bold text-[10px] uppercase mb-1.5 block tracking-widest">Select Posting Date</label>
                    <DatePicker
                      value={parseProjectDate(formData.postDate)}
                      onChange={(date) => updateField('postDate', date ? date.format('DD-MMM-YYYY') : '')}
                      format="DD-MMM-YYYY"
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700"
                      disabled={disabled}
                      allowClear={false}
                    />
                  </div>

                  <div className="space-y-2 pt-2">
                    <button
                      onClick={handlePost}
                      disabled={disabled || !calculationResult || isPosting}
                      className="w-full py-3 bg-rose-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-rose-100 hover:bg-rose-700 transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:grayscale disabled:hover:translate-y-0"
                    >
                      {isPosting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                      {isPosting ? 'POSTING...' : 'POST TRANSACTION'}
                    </button>
                    {showCrystalReport && (
                      <button
                        onClick={handleCrystalReport}
                        disabled={disabled}
                        className="w-full py-3 bg-white border-2 border-indigo-600 text-indigo-600 font-bold rounded-xl hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center gap-2"
                      >
                        <FileText size={16} /> GENERATE CRYSTAL REPORT
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Results Area */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden flex flex-col min-h-[400px]">
              <div className="bg-slate-50/50 border-b border-slate-100 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-white p-2 rounded-lg shadow-sm text-indigo-600">
                    <List size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-800 tracking-tight">Calculation Breakdown</h3>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest leading-none mt-1">Detailed Ledger Analysis</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {calculationResult && (
                    <div className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold border border-indigo-100 animate-in fade-in zoom-in slide-in-from-right-4">
                      <CheckCircle2 size={14} />
                      Ready for Posting
                    </div>
                  )}
                  {isCalculating && (
                    <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-tighter">
                      <Loader2 size={16} className="animate-spin" />
                      Analyzing Data...
                    </div>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-auto p-4">
                {isLoading || isCalculating ? (
                  <div className="flex flex-col items-center justify-center h-80 space-y-4">
                    <div className="relative">
                      <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                      <Database size={24} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-600" />
                    </div>
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest animate-pulse">Running Financial Deep Scan...</p>
                  </div>
                ) : calculationResult ? (
                  <div className="overflow-hidden rounded-xl border border-slate-100">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100">
                        <tr>
                          <th className="px-6 py-3">Date</th>
                          <th className="px-6 py-3">Description</th>
                          <th className="px-6 py-3 text-right">Amount</th>
                          <th className="px-6 py-3 text-right">Balance</th>
                          <th className="px-6 py-3 text-right">Interest</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 text-sm font-medium">
                        {calculationResult.transactions.map((row: any, i: number) => (
                          <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4 text-slate-500 font-mono">{row.date}</td>
                            <td className="px-6 py-4 text-slate-700 font-bold">{row.description}</td>
                            <td className="px-6 py-4 text-right text-slate-900 font-black">₹{row.amount.toLocaleString()}</td>
                            <td className="px-6 py-4 text-right text-indigo-600 font-black">₹{row.balance.toLocaleString()}</td>
                            <td className="px-6 py-4 text-right text-emerald-600 font-black">₹{row.interestEarned.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-80 text-slate-300">
                    <div className="bg-slate-50 p-6 rounded-full border-4 border-slate-100 mb-4 transition-transform hover:scale-110">
                      <TrendingUp size={48} strokeWidth={1} />
                    </div>
                    <h4 className="text-lg font-black text-slate-400 leading-none">NO ANALYSIS PERFROMED</h4>
                    <p className="text-xs font-bold uppercase tracking-tighter mt-2 text-slate-400 opacity-60">Configure parameters and click "Run Analysis"</p>
                  </div>
                )}
              </div>
            </div>

            {/* Summary Footer */}
            {calculationResult && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">

                <div className="bg-white border-l-4 border-indigo-500 rounded-xl p-4 shadow-md flex items-center gap-4 hover:shadow-lg transition-all border-y border-r border-slate-100">
                  <div className="bg-indigo-50 p-2.5 rounded-xl text-indigo-600">
                    <Wallet size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none mb-1.5">Closing Balance</p>
                    <p className="text-xl font-black text-slate-800 tracking-tighter">
                      ₹{calculationResult.total.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="bg-white border-l-4 border-blue-500 rounded-xl p-4 shadow-md flex items-center gap-4 hover:shadow-lg transition-all border-y border-r border-slate-100">
                  <div className="bg-blue-50 p-2.5 rounded-xl text-blue-600">
                    <TrendingUp size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none mb-1.5">Net Interest</p>
                    <p className="text-xl font-black text-blue-600 tracking-tighter">
                      ₹{calculationResult.postAmount.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="bg-white border-l-4 border-rose-500 rounded-xl p-4 shadow-md flex items-center gap-4 hover:shadow-lg transition-all border-y border-r border-slate-100">
                  <div className="bg-rose-50 p-2.5 rounded-xl text-rose-600">
                    <ArrowUpRight size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none mb-1.5">Max Drawdown</p>
                    <p className="text-xl font-black text-rose-600 tracking-tighter">
                      ₹0
                    </p>
                  </div>
                </div>

                <div className="bg-white border-l-4 border-emerald-500 rounded-xl p-4 shadow-md flex items-center gap-4 hover:shadow-lg transition-all border-y border-r border-slate-100">
                  <div className="bg-emerald-50 p-2.5 rounded-xl text-emerald-600">
                    <CheckCircle2 size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none mb-1.5">Yield Efficiency</p>
                    <p className="text-xl font-black text-emerald-600 tracking-tighter">
                      {((calculationResult.postAmount / (calculationResult.total - calculationResult.postAmount)) * 100).toFixed(2)}%
                    </p>
                  </div>
                </div>

              </div>
            )}
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default InterestCalculation;
