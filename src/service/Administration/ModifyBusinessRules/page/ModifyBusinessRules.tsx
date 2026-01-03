// page/ModifyBusinessRules.tsx

import React, { useState } from 'react';
import {
  FileText,
  DollarSign,
  Calculator,
  ShieldCheck,
  Settings,
  Database,
  TrendingUp,
  Percent,
  Users,
  Building2,
  Save,
  Info
} from 'lucide-react';
import { ConfigProvider, Switch } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';

type TabType = 'loanParameters' | 'generalSettings';

interface LoanType {
  maxAmount: number;
  rate: number;
  numberOfInstallments: number;
  numberOfGuarantors: number;
}

interface LoanAgainstDeposits {
  shareValue: number;
  fdPercentage: number;
  overallLimit: number;
  basicPay: number;
}

interface GeneralSettings {
  dataEntryMode: boolean;
  printDemandFormatHorizontal: boolean;
  considerIntBefore10th: boolean;
  calculateInterestUsingReducingBalance: boolean;
  minBalanceForSavingAc: number;
  showConsolidateIntAmountInDemand: boolean;
  getWorkingCharges: boolean;
  workingChargesAmount: number;
  averageInterestCalculationSlot: number;
  profitHead: string;
}

interface BusinessRulesData {
  loanAgainstR: LoanType;
  longTermLoan: LoanType;
  mediumTermLoan: LoanType;
  emergencyLoan: LoanType;
  loanOnDeposit: LoanType;
  loanAgainstDeposits: LoanAgainstDeposits;
  others: {
    minMembership: number;
    minShareAmt: number;
    maxShareAmt: number;
    minCDAmt: number;
    maxCDAmt: number;
    securityDep: number;
  };
  penalRate: number;
  generalSettings: GeneralSettings;
}

const ModifyBusinessRules: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('loanParameters');
  const [businessRules, setBusinessRules] = useState<BusinessRulesData>({
    loanAgainstR: { maxAmount: 0.00, rate: 0.00, numberOfInstallments: 0, numberOfGuarantors: 0 },
    longTermLoan: { maxAmount: 0.00, rate: 0.00, numberOfInstallments: 0, numberOfGuarantors: 0 },
    mediumTermLoan: { maxAmount: 0.00, rate: 0.00, numberOfInstallments: 0, numberOfGuarantors: 0 },
    emergencyLoan: { maxAmount: 0.00, rate: 0.00, numberOfInstallments: 0, numberOfGuarantors: 0 },
    loanOnDeposit: { maxAmount: 0.00, rate: 0.00, numberOfInstallments: 0, numberOfGuarantors: 0 },
    loanAgainstDeposits: { shareValue: 0.0, fdPercentage: 0.00, overallLimit: 0, basicPay: 0.00 },
    others: {
      minMembership: 0,
      minShareAmt: 0.00,
      maxShareAmt: 0.00,
      minCDAmt: 0.00,
      maxCDAmt: 0.00,
      securityDep: 0.00
    },
    penalRate: 0.00,
    generalSettings: {
      dataEntryMode: false,
      printDemandFormatHorizontal: false,
      considerIntBefore10th: false,
      calculateInterestUsingReducingBalance: false,
      minBalanceForSavingAc: 0.00,
      showConsolidateIntAmountInDemand: false,
      getWorkingCharges: false,
      workingChargesAmount: 0,
      averageInterestCalculationSlot: 0,
      profitHead: ''
    }
  });

  const updateLoanType = (loanType: keyof BusinessRulesData, field: string, value: number) => {
    setBusinessRules(prev => {
      const currentLoanType = prev[loanType];
      if (typeof currentLoanType === 'object' && currentLoanType !== null) {
        return {
          ...prev,
          [loanType]: {
            ...currentLoanType,
            [field]: value
          }
        };
      }
      return prev;
    });
  };

  const updateGeneralSetting = (field: keyof GeneralSettings, value: any) => {
    setBusinessRules(prev => ({
      ...prev,
      generalSettings: {
        ...prev.generalSettings,
        [field]: value
      }
    }));
  };

  const updateOthers = (field: string, value: number) => {
    setBusinessRules(prev => ({
      ...prev,
      others: {
        ...prev.others,
        [field]: value
      }
    }));
  };

  const handleSave = () => {
    console.log('Saving business rules:', businessRules);
    alert('Business rules synchronized successfully.');
  };

  const renderLoanSection = (title: string, loanType: keyof BusinessRulesData, data: LoanType) => (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-indigo-300 transition-all group shadow-sm">
      <div className="bg-slate-50 border-b border-slate-100 px-3 py-2 flex items-center justify-between">
        <h3 className="text-[10px] font-black text-slate-700 tracking-widest uppercase flex items-center gap-2">
          <Database size={12} className="text-indigo-500" />
          {title}
        </h3>
      </div>
      <div className="p-3 grid grid-cols-2 gap-x-4 gap-y-2">
        <div className="space-y-1.5">
          <label className="text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">Max.Amount</label>
          <div className="relative">
            <DollarSign size={10} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300" />
            <input
              type="number"
              step="0.01"
              value={data.maxAmount}
              onChange={(e) => updateLoanType(loanType, 'maxAmount', parseFloat(e.target.value) || 0)}
              className="w-full h-8 pl-6 pr-2 bg-slate-50 border border-slate-100 rounded-lg text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-indigo-500 transition-all shadow-inner"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">Rate (%)</label>
          <div className="relative">
            <Percent size={10} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300" />
            <input
              type="number"
              step="0.01"
              value={data.rate}
              onChange={(e) => updateLoanType(loanType, 'rate', parseFloat(e.target.value) || 0)}
              className="w-full h-8 pl-6 pr-2 bg-slate-50 border border-slate-100 rounded-lg text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-indigo-500 transition-all shadow-inner"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">No.Of Install</label>
          <input
            type="number"
            value={data.numberOfInstallments}
            onChange={(e) => updateLoanType(loanType, 'numberOfInstallments', parseInt(e.target.value) || 0)}
            className="w-full h-8 px-2.5 bg-slate-50 border border-slate-100 rounded-lg text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-indigo-500 transition-all shadow-inner"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">No. Of Gr</label>
          <div className="relative">
            <Users size={10} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300" />
            <input
              type="number"
              value={data.numberOfGuarantors}
              onChange={(e) => updateLoanType(loanType, 'numberOfGuarantors', parseInt(e.target.value) || 0)}
              className="w-full h-8 pl-6 pr-2 bg-slate-50 border border-slate-100 rounded-lg text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-indigo-500 transition-all shadow-inner"
            />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#4f46e5',
          borderRadius: 8,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">

        {/* Flat Business Header */}
        <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-100 ring-2 ring-indigo-50">
              <Settings size={18} />
            </div>
            <div>
              <h1 className="text-sm font-black text-slate-800 tracking-tight leading-none uppercase">Business Rules</h1>
              <div className="flex items-center gap-1.5 mt-1 text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                <Building2 size={10} className="text-indigo-500" /> Policy Configuration Ledger
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100 mr-2">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
              <span className="text-[9px] font-black text-slate-500 uppercase">Live Ruleset</span>
            </div>
            <button
              onClick={handleSave}
              className="h-9 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-black shadow-md shadow-indigo-100 transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest"
            >
              <Save size={14} />
              Save Business Rules
            </button>
          </div>
        </div>

        {/* Tab Control with Motion Underline */}
        <div className="bg-white border-b border-slate-200 px-4 flex gap-1 shrink-0">
          <button
            onClick={() => setActiveTab('loanParameters')}
            className={`px-4 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all relative ${activeTab === 'loanParameters'
                ? 'text-indigo-600'
                : 'text-slate-400 hover:text-slate-600'
              }`}
          >
            <div className="flex items-center gap-2">
              <DollarSign size={14} />
              1. Loan Parameters
            </div>
            {activeTab === 'loanParameters' && (
              <motion.div
                layoutId="activeTab"
                className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600"
              />
            )}
          </button>
          <button
            onClick={() => setActiveTab('generalSettings')}
            className={`px-4 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all relative ${activeTab === 'generalSettings'
                ? 'text-indigo-600'
                : 'text-slate-400 hover:text-slate-600'
              }`}
          >
            <div className="flex items-center gap-2">
              <Settings size={14} />
              2. General Setting
            </div>
            {activeTab === 'generalSettings' && (
              <motion.div
                layoutId="activeTab"
                className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600"
              />
            )}
          </button>
        </div>

        {/* Workspace - Animated Content Switch */}
        <div className="flex-1 overflow-hidden relative">
          <AnimatePresence mode="wait">
            {activeTab === 'loanParameters' ? (
              <motion.div
                key="loanParameters"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="h-full overflow-auto p-4 bg-slate-50/50"
              >
                <div className="max-w-7xl mx-auto space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {renderLoanSection('Loan Against R', 'loanAgainstR', businessRules.loanAgainstR)}
                    {renderLoanSection('Long Term Loan', 'longTermLoan', businessRules.longTermLoan)}
                    {renderLoanSection('Medium Term Loan', 'mediumTermLoan', businessRules.mediumTermLoan)}
                    {renderLoanSection('Emergency Loan', 'emergencyLoan', businessRules.emergencyLoan)}
                    {renderLoanSection('Loan On Deposit', 'loanOnDeposit', businessRules.loanOnDeposit)}

                    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                      <div className="bg-slate-50 border-b border-slate-100 px-3 py-2">
                        <h3 className="text-[10px] font-black text-slate-700 tracking-widest uppercase flex items-center gap-2">
                          <TrendingUp size={12} className="text-indigo-500" />
                          Loan Against Deposits
                        </h3>
                      </div>
                      <div className="p-3 grid grid-cols-2 gap-x-4 gap-y-2">
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">Share Value%</label>
                          <input
                            type="number"
                            step="0.1"
                            value={businessRules.loanAgainstDeposits.shareValue}
                            onChange={(e) => setBusinessRules(prev => ({
                              ...prev,
                              loanAgainstDeposits: { ...prev.loanAgainstDeposits, shareValue: parseFloat(e.target.value) || 0 }
                            }))}
                            className="w-full h-8 px-2.5 bg-slate-50 border border-slate-100 rounded-lg text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-indigo-500 transition-all shadow-inner"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">FD (%)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={businessRules.loanAgainstDeposits.fdPercentage}
                            onChange={(e) => setBusinessRules(prev => ({
                              ...prev,
                              loanAgainstDeposits: { ...prev.loanAgainstDeposits, fdPercentage: parseFloat(e.target.value) || 0 }
                            }))}
                            className="w-full h-8 px-2.5 bg-slate-50 border border-slate-100 rounded-lg text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-indigo-500 transition-all shadow-inner"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">Overall Limit</label>
                          <input
                            type="number"
                            value={businessRules.loanAgainstDeposits.overallLimit}
                            onChange={(e) => setBusinessRules(prev => ({
                              ...prev,
                              loanAgainstDeposits: { ...prev.loanAgainstDeposits, overallLimit: parseInt(e.target.value) || 0 }
                            }))}
                            className="w-full h-8 px-2.5 bg-slate-50 border border-slate-100 rounded-lg text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-indigo-500 transition-all shadow-inner"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">Basic Pay</label>
                          <input
                            type="number"
                            step="0.01"
                            value={businessRules.loanAgainstDeposits.basicPay}
                            onChange={(e) => setBusinessRules(prev => ({
                              ...prev,
                              loanAgainstDeposits: { ...prev.loanAgainstDeposits, basicPay: parseFloat(e.target.value) || 0 }
                            }))}
                            className="w-full h-8 px-2.5 bg-slate-50 border border-slate-100 rounded-lg text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-indigo-500 transition-all shadow-inner"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                    <div className="bg-slate-900 px-4 py-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calculator size={14} className="text-indigo-400" />
                        <h3 className="text-[11px] font-black text-white tracking-widest uppercase">Others & Penal Sector</h3>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <label className="text-[9px] font-black text-indigo-300 uppercase">General Penal Rate (%)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={businessRules.penalRate}
                            onChange={(e) => setBusinessRules(prev => ({ ...prev, penalRate: parseFloat(e.target.value) || 0 }))}
                            className="w-20 h-7 bg-white/10 border border-white/20 rounded-md px-2 text-[11px] font-black text-white outline-none focus:bg-white/20 focus:border-indigo-400 transition-all text-center"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="p-4 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 bg-white">
                      <div className="space-y-1.5 col-span-2">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">Min. Membership (Months)</label>
                        <input
                          type="number"
                          value={businessRules.others.minMembership}
                          onChange={(e) => updateOthers('minMembership', parseInt(e.target.value) || 0)}
                          className="w-full h-8 px-2.5 bg-slate-50 border border-slate-100 rounded-lg text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-indigo-500 transition-all shadow-inner"
                        />
                      </div>
                      {[
                        { label: 'Min. CD Amt', field: 'minCDAmt' },
                        { label: 'Max. CD Amt', field: 'maxCDAmt' },
                        { label: 'Min. Share Amt', field: 'minShareAmt' },
                        { label: 'Max. Share Amt', field: 'maxShareAmt' },
                        { label: 'Security Dep', field: 'securityDep' }
                      ].map((item) => (
                        <div key={item.field} className="space-y-1.5">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1 whitespace-nowrap">{item.label}</label>
                          <input
                            type="number"
                            step="0.01"
                            value={(businessRules.others as any)[item.field]}
                            onChange={(e) => updateOthers(item.field, parseFloat(e.target.value) || 0)}
                            className="w-full h-8 px-2.5 bg-slate-50 border border-slate-100 rounded-lg text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-indigo-500 transition-all shadow-inner"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Policy Notice Capsule */}
                  <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 flex items-center gap-4 shadow-sm">
                    <div className="bg-white p-2 rounded-xl text-indigo-600 shadow-sm">
                      <Info size={18} />
                    </div>
                    <p className="text-[11px] text-indigo-900 font-semibold leading-relaxed">
                      <strong className="uppercase tracking-widest font-black mr-2">Policy Notice:</strong>
                      These rules define the financial compliance and operational framework. Changes are applied in real-time to all session calculations. Ensure all parameters align with the latest board resolutions before synchronization.
                    </p>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="generalSettings"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="h-full overflow-auto p-4 bg-slate-50/50 flex flex-col items-center justify-center"
              >
                <div className="max-w-5xl w-full">
                  <div className="bg-white border border-slate-200 rounded-[2rem] shadow-xl overflow-hidden flex flex-col md:flex-row">
                    <div className="md:w-1/3 bg-slate-900 p-8 flex flex-col justify-between text-white relative">
                      <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                        <Settings size={200} strokeWidth={1} />
                      </div>
                      <div className="relative z-10">
                        <div className="bg-indigo-500/10 w-fit p-3 rounded-2xl border border-indigo-500/20 mb-6">
                          <Settings size={24} className="text-indigo-400" />
                        </div>
                        <h2 className="text-2xl font-black tracking-tight uppercase leading-tight mb-2">General Setting</h2>
                        <p className="text-xs text-slate-400 font-medium leading-relaxed">System-wide operational behaviors. Modifications here impact the primary calculation engines.</p>
                      </div>
                      <div className="relative z-10 space-y-4 pt-8">
                        <div className="flex items-center gap-3">
                          <ShieldCheck size={16} className="text-indigo-400" />
                          <span className="text-[9px] font-black uppercase tracking-widest text-slate-300">Governance Policy</span>
                        </div>
                      </div>
                    </div>

                    <div className="md:w-2/3 p-8 bg-white grid grid-cols-1 gap-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                        {[
                          { label: 'DataEntry Mode', field: 'dataEntryMode' },
                          { label: 'Print Demand Format Horizontal', field: 'printDemandFormatHorizontal' },
                          { label: 'Consider Intt. Before 10th', field: 'considerIntBefore10th' },
                          { label: 'Calculate Interest Using Reducing Balance', field: 'calculateInterestUsingReducingBalance' },
                          { label: 'Show Consolidate Intt. Amount in Demand', field: 'showConsolidateIntAmountInDemand' },
                          { label: 'Get Working Charges (Rs.)', field: 'getWorkingCharges' }
                        ].map((item) => (
                          <div key={item.field} className="flex items-center justify-between p-3 rounded-xl border border-slate-50 hover:bg-slate-50 transition-colors">
                            <span className="text-[11px] font-bold text-slate-600 max-w-[180px]">{item.label}</span>
                            <Switch
                              size="small"
                              checked={(businessRules.generalSettings as any)[item.field]}
                              onChange={(val) => updateGeneralSetting(item.field as keyof GeneralSettings, val)}
                            />
                          </div>
                        ))}
                      </div>

                      <div className="h-px bg-slate-100" />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Min. Balance For Saving A/c</label>
                          <input
                            type="number"
                            step="0.01"
                            value={businessRules.generalSettings.minBalanceForSavingAc}
                            onChange={(e) => updateGeneralSetting('minBalanceForSavingAc', parseFloat(e.target.value) || 0)}
                            className="w-full h-10 px-4 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 outline-none focus:bg-white focus:border-indigo-500 transition-all shadow-inner"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Working Charges Amount</label>
                          <input
                            type="number"
                            value={businessRules.generalSettings.workingChargesAmount}
                            onChange={(e) => updateGeneralSetting('workingChargesAmount', parseInt(e.target.value) || 0)}
                            className="w-full h-10 px-4 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 outline-none focus:bg-white focus:border-indigo-500 transition-all shadow-inner"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Average Interest Calculation Slot</label>
                          <input
                            type="number"
                            value={businessRules.generalSettings.averageInterestCalculationSlot}
                            onChange={(e) => updateGeneralSetting('averageInterestCalculationSlot', parseInt(e.target.value) || 0)}
                            className="w-full h-10 px-4 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 outline-none focus:bg-white focus:border-indigo-500 transition-all shadow-inner"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Profit Head</label>
                          <div className="relative">
                            <input
                              type="text"
                              value={businessRules.generalSettings.profitHead}
                              onChange={(e) => updateGeneralSetting('profitHead', e.target.value)}
                              className="w-full h-10 px-4 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 outline-none focus:bg-white focus:border-indigo-500 transition-all shadow-inner"
                              placeholder="System ledger head"
                            />
                            <Database size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Minimal Footer Row */}
        <div className="px-6 py-3 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
          <div className="flex items-center gap-2">
            <Building2 size={12} className="text-slate-400" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Trust Nagpur - Policy Governance</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-indigo-500">
              <ShieldCheck size={12} />
              <span className="text-[9px] font-black uppercase">Standard Compliant</span>
            </div>
            <div className="w-px h-3 bg-slate-200"></div>
            <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">RULESET_V3.1.2</span>
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default ModifyBusinessRules;
