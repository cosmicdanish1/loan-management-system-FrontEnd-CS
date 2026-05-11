// page/ModifyBusinessRules.tsx

import React, { useState } from 'react';
import {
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
  Info,
  Trash2,
  Plus,
  ArrowRight
} from 'lucide-react';
import { ConfigProvider, Switch, message, Spin } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { useBusinessRules, BusinessRulesData, GeneralSettings, LoanType } from '../hook/useBusinessRules';

type TabType = 'loanParameters' | 'generalSettings' | 'fundManagement';

const ModifyBusinessRules: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('loanParameters');
  const { businessRules, setBusinessRules, loading, saveBusinessRules } = useBusinessRules();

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
        } as BusinessRulesData;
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

  const updateFundManagement = (field: string, value: any) => {
    setBusinessRules(prev => ({
      ...prev,
      fundManagement: {
        ...prev.fundManagement,
        [field]: value
      }
    }));
  };

  const handleChartChange = (index: number, field: 'monthlyContribution' | 'yearlyInterest', value: number) => {
    const newChart = [...businessRules.fundManagement.interestChart];
    const row = newChart[index];
    if (row) {
      row[field] = value;
      updateFundManagement('interestChart', newChart);
    }
  };

  const addChartRow = () => {
    const newChart = [...businessRules.fundManagement.interestChart, { monthlyContribution: 0, yearlyInterest: 0 }];
    updateFundManagement('interestChart', newChart);
  };

  const removeChartRow = (index: number) => {
    const newChart = businessRules.fundManagement.interestChart.filter((_, i) => i !== index);
    updateFundManagement('interestChart', newChart);
  };

  const handleSave = async () => {
    const success = await saveBusinessRules(businessRules);
    if (success) {
      message.success('Business rules synchronized successfully.');
    } else {
      message.error('Failed to synchronize business rules.');
    }
  };

  const renderLoanSection = (title: string, loanType: keyof BusinessRulesData, data: LoanType) => (
    <div className="bg-white border-2 border-slate-200 rounded-lg overflow-hidden hover:border-slate-400 transition-all group shadow-sm">
      <div className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200 px-2 py-1 flex items-center justify-between">
        <h3 className="text-[8px] font-black text-slate-700 tracking-widest uppercase flex items-center gap-1">
          <Database size={9} className="text-slate-600" />
          {title}
        </h3>
      </div>
      <div className="p-2 grid grid-cols-2 gap-x-2 gap-y-1">
        <div className="space-y-0.5">
          <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">Max.Amount</label>
          <div className="relative">
            <DollarSign size={8} className="absolute left-1.5 top-1/2 -translate-y-1/2 text-slate-300" />
            <input
              type="number"
              step="0.01"
              value={data.maxAmount}
              onChange={(e) => updateLoanType(loanType, 'maxAmount', parseFloat(e.target.value) || 0)}
              className="w-full h-6 pl-5 pr-1.5 bg-slate-50 border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-700 outline-none focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400 transition-all shadow-inner"
            />
          </div>
        </div>
        <div className="space-y-0.5">
          <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">Rate (%)</label>
          <div className="relative">
            <Percent size={8} className="absolute left-1.5 top-1/2 -translate-y-1/2 text-slate-300" />
            <input
              type="number"
              step="0.01"
              value={data.rate}
              onChange={(e) => updateLoanType(loanType, 'rate', parseFloat(e.target.value) || 0)}
              className="w-full h-6 pl-5 pr-1.5 bg-slate-50 border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-700 outline-none focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400 transition-all shadow-inner"
            />
          </div>
        </div>
        <div className="space-y-0.5">
          <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">No.Of Install</label>
          <input
            type="number"
            value={data.numberOfInstallments}
            onChange={(e) => updateLoanType(loanType, 'numberOfInstallments', parseInt(e.target.value) || 0)}
            className="w-full h-6 px-1.5 bg-slate-50 border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-700 outline-none focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400 transition-all shadow-inner"
          />
        </div>
        <div className="space-y-0.5">
          <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">No. Of Gr</label>
          <div className="relative">
            <Users size={8} className="absolute left-1.5 top-1/2 -translate-y-1/2 text-slate-300" />
            <input
              type="number"
              value={data.numberOfGuarantors}
              onChange={(e) => updateLoanType(loanType, 'numberOfGuarantors', parseInt(e.target.value) || 0)}
              className="w-full h-6 pl-5 pr-1.5 bg-slate-50 border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-700 outline-none focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400 transition-all shadow-inner"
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
        <Spin spinning={loading} tip="Synchronizing rules..." size="large">

          {/* Ultra-Compact Header */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 border-b border-slate-700 px-2 py-1 flex items-center justify-between z-10 shadow-lg shrink-0">
            <div className="flex items-center gap-1.5">
              <div className="bg-white/10 p-1 rounded-lg text-white backdrop-blur-sm">
                <Settings size={12} />
              </div>
              <div>
                <h1 className="text-[10px] font-black text-white tracking-tight leading-none uppercase">Modify Business Rules</h1>
                <div className="flex items-center gap-1 mt-0.5 text-[7px] font-bold text-slate-300 uppercase tracking-widest leading-none">
                  <Building2 size={7} className="text-indigo-300" /> Policy Configuration Ledger
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <div className="hidden sm:flex items-center gap-1 bg-slate-700/50 px-1.5 py-0.5 rounded-full border border-white/10">
                <div className="w-1 h-1 bg-slate-400 rounded-full" />
                <span className="text-[7px] font-black text-slate-300 uppercase">Live Ruleset</span>
              </div>
              <button
                onClick={handleSave}
                className="h-5 px-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-widest"
              >
                <Save size={9} />
                Save Rules
              </button>
            </div>
          </div>

          {/* Ultra-Compact Tab Control */}
          <div className="bg-white border-b border-slate-200 px-2 flex gap-0.5 shrink-0">
            <button
              onClick={() => setActiveTab('loanParameters')}
              className={`px-2 py-1 text-[7px] font-black uppercase tracking-widest transition-all relative ${activeTab === 'loanParameters'
                ? 'text-slate-700'
                : 'text-slate-400 hover:text-slate-600'
                }`}
            >
              <div className="flex items-center gap-1">
                <DollarSign size={9} />
                1. Loan Parameters
              </div>
              {activeTab === 'loanParameters' && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 w-full h-0.5 bg-slate-700"
                />
              )}
            </button>
            <button
              onClick={() => setActiveTab('generalSettings')}
              className={`px-2 py-1 text-[7px] font-black uppercase tracking-widest transition-all relative ${activeTab === 'generalSettings'
                ? 'text-slate-700'
                : 'text-slate-400 hover:text-slate-600'
                }`}
            >
              <div className="flex items-center gap-1">
                <Settings size={9} />
                2. General Setting
              </div>
              {activeTab === 'generalSettings' && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 w-full h-0.5 bg-slate-700"
                />
              )}
            </button>
            <button
              onClick={() => setActiveTab('fundManagement')}
              className={`px-2 py-1 text-[7px] font-black uppercase tracking-widest transition-all relative ${activeTab === 'fundManagement'
                ? 'text-slate-700'
                : 'text-slate-400 hover:text-slate-600'
                }`}
            >
              <div className="flex items-center gap-1">
                <TrendingUp size={9} />
                3. Fund Management
              </div>
              {activeTab === 'fundManagement' && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 w-full h-0.5 bg-slate-700"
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
                  className="h-full overflow-auto p-2 bg-slate-50/50"
                >
                  <div className="max-w-7xl mx-auto space-y-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                      {renderLoanSection('Loan Against R', 'loanAgainstR', businessRules.loanAgainstR)}
                      {renderLoanSection('Long Term Loan', 'longTermLoan', businessRules.longTermLoan)}
                      {renderLoanSection('Medium Term Loan', 'mediumTermLoan', businessRules.mediumTermLoan)}
                      {renderLoanSection('Emergency Loan', 'emergencyLoan', businessRules.emergencyLoan)}
                      {renderLoanSection('Loan On Deposit', 'loanOnDeposit', businessRules.loanOnDeposit)}

                      <div className="bg-white border-2 border-slate-200 rounded-lg overflow-hidden shadow-sm">
                        <div className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200 px-2 py-1">
                          <h3 className="text-[8px] font-black text-slate-700 tracking-widest uppercase flex items-center gap-1">
                            <TrendingUp size={9} className="text-slate-600" />
                            Loan Against Deposits
                          </h3>
                        </div>
                        <div className="p-2 grid grid-cols-2 gap-x-2 gap-y-1">
                          <div className="space-y-0.5">
                            <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">Share Value%</label>
                            <input
                              type="number"
                              step="0.1"
                              value={businessRules.loanAgainstDeposits.shareValue}
                              onChange={(e) => setBusinessRules(prev => ({
                                ...prev,
                                loanAgainstDeposits: { ...prev.loanAgainstDeposits, shareValue: parseFloat(e.target.value) || 0 }
                              }))}
                              className="w-full h-6 px-1.5 bg-slate-50 border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-700 outline-none focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400 transition-all shadow-inner"
                            />
                          </div>
                          <div className="space-y-0.5">
                            <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">FD (%)</label>
                            <input
                              type="number"
                              step="0.01"
                              value={businessRules.loanAgainstDeposits.fdPercentage}
                              onChange={(e) => setBusinessRules(prev => ({
                                ...prev,
                                loanAgainstDeposits: { ...prev.loanAgainstDeposits, fdPercentage: parseFloat(e.target.value) || 0 }
                              }))}
                              className="w-full h-6 px-1.5 bg-slate-50 border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-700 outline-none focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400 transition-all shadow-inner"
                            />
                          </div>
                          <div className="space-y-0.5">
                            <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">Overall Limit</label>
                            <input
                              type="number"
                              value={businessRules.loanAgainstDeposits.overallLimit}
                              onChange={(e) => setBusinessRules(prev => ({
                                ...prev,
                                loanAgainstDeposits: { ...prev.loanAgainstDeposits, overallLimit: parseInt(e.target.value) || 0 }
                              }))}
                              className="w-full h-6 px-1.5 bg-slate-50 border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-700 outline-none focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400 transition-all shadow-inner"
                            />
                          </div>
                          <div className="space-y-0.5">
                            <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">Basic Pay</label>
                            <input
                              type="number"
                              step="0.01"
                              value={businessRules.loanAgainstDeposits.basicPay}
                              onChange={(e) => setBusinessRules(prev => ({
                                ...prev,
                                loanAgainstDeposits: { ...prev.loanAgainstDeposits, basicPay: parseFloat(e.target.value) || 0 }
                              }))}
                              className="w-full h-6 px-1.5 bg-slate-50 border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-700 outline-none focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400 transition-all shadow-inner"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white border-2 border-slate-200 rounded-lg overflow-hidden shadow-sm">
                      <div className="bg-slate-900 px-2 py-1 flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Calculator size={9} className="text-indigo-400" />
                          <h3 className="text-[8px] font-black text-white tracking-widest uppercase">Others & Penal Sector</h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <label className="text-[7px] font-black text-indigo-300 uppercase">General Penal Rate (%)</label>
                            <input
                              type="number"
                              step="0.01"
                              value={businessRules.penalRate}
                              onChange={(e) => setBusinessRules(prev => ({ ...prev, penalRate: parseFloat(e.target.value) || 0 }))}
                              className="w-14 h-5 bg-white/10 border border-white/20 rounded-md px-1.5 text-[8px] font-black text-white outline-none focus:bg-white/20 focus:border-indigo-400 transition-all text-center"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="p-2 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2 bg-white">
                        <div className="space-y-0.5 col-span-2">
                          <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">Min. Membership (Months)</label>
                          <input
                            type="number"
                            value={businessRules.others.minMembership}
                            onChange={(e) => updateOthers('minMembership', parseInt(e.target.value) || 0)}
                            className="w-full h-6 px-1.5 bg-slate-50 border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-700 outline-none focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400 transition-all shadow-inner"
                          />
                        </div>
                        {[
                          { label: 'Min. CD Amt', field: 'minCDAmt' },
                          { label: 'Max. CD Amt', field: 'maxCDAmt' },
                          { label: 'Min. Share Amt', field: 'minShareAmt' },
                          { label: 'Max. Share Amt', field: 'maxShareAmt' },
                          { label: 'Security Dep', field: 'securityDep' }
                        ].map((item) => (
                          <div key={item.field} className="space-y-0.5">
                            <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5 whitespace-nowrap">{item.label}</label>
                            <input
                              type="number"
                              step="0.01"
                              value={(businessRules.others as any)[item.field]}
                              onChange={(e) => updateOthers(item.field, parseFloat(e.target.value) || 0)}
                              className="w-full h-6 px-1.5 bg-slate-50 border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-700 outline-none focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400 transition-all shadow-inner"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Policy Notice Capsule */}
                    <div className="bg-white border-2 border-slate-200 rounded-lg p-2 flex items-center gap-2 shadow-sm border-l-4 border-l-slate-600">
                      <div className="bg-slate-50 p-1 rounded-lg text-slate-600 shadow-sm">
                        <Info size={10} />
                      </div>
                      <p className="text-[8px] text-slate-600 font-semibold leading-relaxed">
                        <strong className="uppercase tracking-widest font-black mr-1">Policy Notice:</strong>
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
                  className="h-full overflow-auto p-2 bg-slate-50/50 flex flex-col items-center justify-center"
                >
                  <div className="max-w-5xl w-full">
                    <div className="bg-white border-2 border-slate-200 rounded-lg shadow-xl overflow-hidden flex flex-col md:flex-row">


                      <div className="md:w-full p-2 bg-white grid grid-cols-1 gap-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                          {[
                            { label: 'DataEntry Mode', field: 'dataEntryMode' },
                            { label: 'Print Demand Format Horizontal', field: 'printDemandFormatHorizontal' },
                            { label: 'Consider Intt. Before 10th', field: 'considerIntBefore10th' },
                            { label: 'Calculate Interest Using Reducing Balance', field: 'calculateInterestUsingReducingBalance' },
                            { label: 'Show Consolidate Intt. Amount in Demand', field: 'showConsolidateIntAmountInDemand' },
                            { label: 'Get Working Charges (Rs.)', field: 'getWorkingCharges' }
                          ].map((item) => (
                            <div key={item.field} className="flex items-center justify-between p-1.5 rounded-lg border-2 border-slate-100 hover:bg-slate-50 transition-colors">
                              <span className="text-[8px] font-bold text-slate-600 max-w-[180px]">{item.label}</span>
                              <Switch
                                size="small"
                                checked={(businessRules.generalSettings as any)[item.field]}
                                onChange={(val) => updateGeneralSetting(item.field as keyof GeneralSettings, val)}
                              />
                            </div>
                          ))}
                        </div>

                        <div className="h-px bg-slate-100" />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div className="space-y-0.5">
                            <label className="text-[7px] font-black text-slate-400 uppercase tracking-widest ml-0.5">Min. Balance For Saving A/c</label>
                            <input
                              type="number"
                              step="0.01"
                              value={businessRules.generalSettings.minBalanceForSavingAc}
                              onChange={(e) => updateGeneralSetting('minBalanceForSavingAc', parseFloat(e.target.value) || 0)}
                              className="w-full h-6 px-2 bg-slate-50 border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-700 outline-none focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400 transition-all shadow-inner"
                            />
                          </div>
                          <div className="space-y-0.5">
                            <label className="text-[7px] font-black text-slate-400 uppercase tracking-widest ml-0.5">Working Charges Amount</label>
                            <input
                              type="number"
                              value={businessRules.generalSettings.workingChargesAmount}
                              onChange={(e) => updateGeneralSetting('workingChargesAmount', parseInt(e.target.value) || 0)}
                              className="w-full h-6 px-2 bg-slate-50 border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-700 outline-none focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400 transition-all shadow-inner"
                            />
                          </div>
                          <div className="space-y-0.5">
                            <label className="text-[7px] font-black text-slate-400 uppercase tracking-widest ml-0.5">Average Interest Calculation Slot</label>
                            <input
                              type="number"
                              value={businessRules.generalSettings.averageInterestCalculationSlot}
                              onChange={(e) => updateGeneralSetting('averageInterestCalculationSlot', parseInt(e.target.value) || 0)}
                              className="w-full h-6 px-2 bg-slate-50 border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-700 outline-none focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400 transition-all shadow-inner"
                            />
                          </div>
                          <div className="space-y-0.5">
                            <label className="text-[7px] font-black text-slate-400 uppercase tracking-widest ml-0.5">Profit Head</label>
                            <div className="relative">
                              <input
                                type="text"
                                value={businessRules.generalSettings.profitHead}
                                onChange={(e) => updateGeneralSetting('profitHead', e.target.value)}
                                className="w-full h-6 px-2 pr-6 bg-slate-50 border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-700 outline-none focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400 transition-all shadow-inner"
                                placeholder="System ledger head"
                              />
                              <Database size={9} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <AnimatePresence mode="wait">
              {activeTab === 'fundManagement' && (
                <motion.div
                  key="fundManagement"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  transition={{ duration: 0.2 }}
                  className="h-full overflow-auto p-2 bg-slate-50/50"
                >
                  <div className="max-w-6xl mx-auto space-y-2">
                    {/* Section 1: Global Configuration */}
                    <div className="bg-white border-2 border-slate-200 rounded-lg overflow-hidden shadow-sm">
                      <div className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200 px-2 py-1 flex items-center gap-1.5">
                        <div className="bg-slate-100 p-1 rounded-lg text-slate-600">
                          <Settings size={9} />
                        </div>
                        <h3 className="text-[8px] font-black text-slate-700 uppercase tracking-widest">Global Fund Parameters</h3>
                      </div>
                      <div className="p-2 grid grid-cols-1 md:grid-cols-3 gap-2">
                        <div className="space-y-0.5">
                          <label className="text-[7px] font-black text-slate-400 uppercase tracking-widest ml-0.5">Annual Fund Interest Rate (%)</label>
                          <div className="relative group">
                            <Percent size={9} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-300 group-hover:text-slate-600 transition-colors" />
                            <input
                              type="number"
                              step="0.01"
                              value={businessRules.fundManagement.fundInterestRate}
                              onChange={(e) => updateFundManagement('fundInterestRate', parseFloat(e.target.value) || 0)}
                              className="w-full h-6 pl-7 pr-2 bg-slate-50 border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-700 outline-none focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400 transition-all shadow-inner"
                              placeholder="0.00"
                            />
                          </div>
                          <p className="text-[7px] text-slate-400 font-medium ml-1">Applied on opening balance annually</p>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Dividend Payout (%)</label>
                          <div className="relative group">
                            <TrendingUp size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-hover:text-emerald-400 transition-colors" />
                            <input
                              type="number"
                              step="0.01"
                              value={businessRules.fundManagement.dividendPercent}
                              onChange={(e) => updateFundManagement('dividendPercent', parseFloat(e.target.value) || 0)}
                              className="w-full h-11 pl-10 pr-4 bg-slate-50 border-2 border-slate-100 rounded-xl text-sm font-bold text-slate-700 outline-none focus:bg-white focus:border-emerald-500 transition-all shadow-inner"
                              placeholder="0.00"
                            />
                          </div>
                          <p className="text-[9px] text-slate-400 font-medium ml-1">Percentage of share capital</p>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Group Insurance Deduction (₹)</label>
                          <div className="relative group">
                            <ShieldCheck size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-hover:text-rose-400 transition-colors" />
                            <input
                              type="number"
                              value={businessRules.fundManagement.groupInsuranceAmount}
                              onChange={(e) => updateFundManagement('groupInsuranceAmount', parseFloat(e.target.value) || 0)}
                              className="w-full h-11 pl-10 pr-4 bg-slate-50 border-2 border-slate-100 rounded-xl text-sm font-bold text-slate-700 outline-none focus:bg-white focus:border-rose-500 transition-all shadow-inner"
                              placeholder="0"
                            />
                          </div>
                          <p className="text-[9px] text-slate-400 font-medium ml-1">Fixed yearly deduction amount</p>
                        </div>
                      </div>
                    </div>

                    {/* Section 2: Interest Chart */}
                    <div className="bg-white border-2 border-slate-200 rounded-lg overflow-hidden shadow-sm flex flex-col h-[400px]">
                      <div className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200 px-2 py-1 flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-1.5">
                          <div className="bg-slate-100 p-1 rounded-lg text-slate-600">
                            <Calculator size={9} />
                          </div>
                          <div>
                            <h3 className="text-[8px] font-black text-slate-700 uppercase tracking-widest">Monthly Contribution Interest Chart</h3>
                            <p className="text-[7px] text-slate-400 font-bold mt-0.5">Define yearly interest for each contribution slab</p>
                          </div>
                        </div>
                        <button
                          onClick={addChartRow}
                          className="px-1.5 py-0.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-[7px] font-black uppercase tracking-widest flex items-center gap-1 transition-all shadow-sm active:scale-95"
                        >
                          <Plus size={9} /> Add Slab
                        </button>
                      </div>

                      <div className="flex-1 overflow-auto p-0">
                        {businessRules.fundManagement.interestChart.length === 0 ? (
                          <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                            <Database size={32} strokeWidth={1} className="mb-2" />
                            <p className="text-[8px] font-bold uppercase tracking-widest">No slabs configured</p>
                            <p className="text-[7px] mt-0.5">Click "Add Slab" to start building the chart</p>
                          </div>
                        ) : (
                          <div className="w-full">
                            <div className="sticky top-0 bg-slate-50/90 backdrop-blur-sm border-b border-slate-100 grid grid-cols-12 px-2 py-1 text-[7px] font-black text-slate-400 uppercase tracking-widest z-10">
                              <div className="col-span-1 text-center">#</div>
                              <div className="col-span-5 pl-2">Monthly Contribution (₹)</div>
                              <div className="col-span-5 pl-2">Yearly Interest Credit (₹)</div>
                              <div className="col-span-1 text-center">Action</div>
                            </div>

                            <div className="divide-y divide-slate-50">
                              {businessRules.fundManagement.interestChart.map((row, index) => (
                                <div key={index} className="grid grid-cols-12 px-2 py-1.5 items-center hover:bg-slate-50/50 transition-colors group">
                                  <div className="col-span-1 text-center">
                                    <span className="bg-slate-100 text-slate-500 w-5 h-5 rounded flex items-center justify-center text-[8px] font-bold mx-auto">
                                      {index + 1}
                                    </span>
                                  </div>

                                  <div className="col-span-10 grid grid-cols-2 gap-4">
                                    <div className="relative flex items-center">
                                      <div className="absolute left-2 text-slate-300 pointer-events-none text-[8px]">₹</div>
                                      <input
                                        type="number"
                                        value={row.monthlyContribution}
                                        onChange={(e) => handleChartChange(index, 'monthlyContribution', parseFloat(e.target.value) || 0)}
                                        className="w-full h-6 pl-5 pr-2 bg-white border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-400 transition-all placeholder:text-slate-200"
                                        placeholder="0"
                                      />
                                      <ArrowRight size={9} className="absolute -right-3 text-slate-300/50" />
                                    </div>

                                    <div className="relative flex items-center">
                                      <div className="absolute left-2 text-slate-300 pointer-events-none text-[7px]">Get</div>
                                      <input
                                        type="number"
                                        step="0.01"
                                        value={row.yearlyInterest}
                                        onChange={(e) => handleChartChange(index, 'yearlyInterest', parseFloat(e.target.value) || 0)}
                                        className="w-full h-6 pl-7 pr-2 bg-white border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-600 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-400 transition-all placeholder:text-slate-200"
                                        placeholder="0.00"
                                      />
                                    </div>
                                  </div>

                                  <div className="col-span-1 flex justify-center">
                                    <button
                                      onClick={() => removeChartRow(index)}
                                      className="w-5 h-5 flex items-center justify-center bg-white border-2 border-slate-100 text-slate-400 hover:text-rose-500 hover:border-rose-200 hover:bg-rose-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                      title="Remove Slab"
                                    >
                                      <Trash2 size={9} />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Ultra-Compact Footer */}
          <div className="px-2 py-1 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
            <div className="flex items-center gap-1">
              <Building2 size={9} className="text-slate-400" />
              <span className="text-[7px] font-bold text-slate-500 uppercase tracking-tight">Trust Nagpur - Policy Governance</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5 text-slate-600">
                <ShieldCheck size={9} />
                <span className="text-[7px] font-black uppercase">Standard Compliant</span>
              </div>
              <div className="w-px h-2 bg-slate-200"></div>
              <span className="text-[7px] font-bold text-slate-300 uppercase tracking-widest">RULESET_V3.1.2</span>
            </div>
          </div>
        </Spin>
      </div>
    </ConfigProvider>
  );
};

export default ModifyBusinessRules;
