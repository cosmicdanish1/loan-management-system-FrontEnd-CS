import React, { useState } from 'react';
import { Settings, FileText, DollarSign, Calculator } from 'lucide-react';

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

  const renderLoanSection = (title: string, loanType: keyof BusinessRulesData, data: LoanType) => (
    <div className="border border-slate-300 rounded-lg p-4 bg-white">
      <h3 className="text-slate-700 font-medium text-sm mb-3">{title}</h3>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <label className="text-purple-700 font-medium text-sm min-w-[80px]">Max.Amount</label>
            <input
              type="number"
              step="0.01"
              value={data.maxAmount}
              onChange={(e) => updateLoanType(loanType, 'maxAmount', parseFloat(e.target.value) || 0)}
              className="flex-1 px-2 py-1 border border-slate-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-purple-700 font-medium text-sm min-w-[80px]">No.Of Install</label>
            <input
              type="number"
              value={data.numberOfInstallments}
              onChange={(e) => updateLoanType(loanType, 'numberOfInstallments', parseInt(e.target.value) || 0)}
              className="flex-1 px-2 py-1 border border-slate-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <label className="text-purple-700 font-medium text-sm min-w-[60px]">Rate (%)</label>
            <input
              type="number"
              step="0.01"
              value={data.rate}
              onChange={(e) => updateLoanType(loanType, 'rate', parseFloat(e.target.value) || 0)}
              className="flex-1 px-2 py-1 border border-slate-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-purple-700 font-medium text-sm min-w-[60px]">No. Of Gr</label>
            <input
              type="number"
              value={data.numberOfGuarantors}
              onChange={(e) => updateLoanType(loanType, 'numberOfGuarantors', parseInt(e.target.value) || 0)}
              className="flex-1 px-2 py-1 border border-slate-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const handleSave = () => {
    console.log('Saving business rules:', businessRules);
    alert('Business rules saved successfully!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 p-2 sm:p-4 lg:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Window Container */}
        <div className="bg-white rounded-lg shadow-xl border border-slate-300 overflow-hidden">

          {/* Title Bar */}
          <div className="bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 px-4 py-3 border-b border-blue-700">
            <div className="flex items-center gap-3">
              <Settings className="w-5 h-5 text-white" />
              <h1 className="text-white font-semibold text-lg tracking-wide">
                Modify Business Rules
              </h1>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="bg-slate-100 border-b border-slate-300">
            <div className="flex">
              <button
                onClick={() => setActiveTab('loanParameters')}
                className={`flex-1 px-6 py-3 text-sm font-medium border-r border-slate-300 transition-colors duration-200 ${activeTab === 'loanParameters'
                  ? 'bg-white text-slate-800 border-b-2 border-blue-500'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  1. Loan Parameters
                </div>
              </button>
              <button
                onClick={() => setActiveTab('generalSettings')}
                className={`flex-1 px-6 py-3 text-sm font-medium transition-colors duration-200 ${activeTab === 'generalSettings'
                  ? 'bg-white text-slate-800 border-b-2 border-blue-500'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <FileText className="w-4 h-4" />
                  2. General Setting
                </div>
              </button>
            </div>
          </div>

          {/* Content Area */}
          <div className="p-6 bg-gradient-to-b from-slate-50 to-white min-h-[600px]">

            {/* Loan Parameters Tab */}
            {activeTab === 'loanParameters' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {renderLoanSection('Loan Against R', 'loanAgainstR', businessRules.loanAgainstR)}
                  {renderLoanSection('Long Term Loan', 'longTermLoan', businessRules.longTermLoan)}
                  {renderLoanSection('Medium Term Loan', 'mediumTermLoan', businessRules.mediumTermLoan)}
                  {renderLoanSection('Emergency Loan', 'emergencyLoan', businessRules.emergencyLoan)}
                  {renderLoanSection('Loan On Deposit', 'loanOnDeposit', businessRules.loanOnDeposit)}

                  {/* Loan Against Deposits */}
                  <div className="border border-slate-300 rounded-lg p-4 bg-white">
                    <h3 className="text-slate-700 font-medium text-sm mb-3">Loan Against Deposits</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <label className="text-purple-700 font-medium text-sm min-w-[80px]">Share Value%</label>
                          <input
                            type="number"
                            step="0.1"
                            value={businessRules.loanAgainstDeposits.shareValue}
                            onChange={(e) => setBusinessRules(prev => ({
                              ...prev,
                              loanAgainstDeposits: { ...prev.loanAgainstDeposits, shareValue: parseFloat(e.target.value) || 0 }
                            }))}
                            className="flex-1 px-2 py-1 border border-slate-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <label className="text-purple-700 font-medium text-sm min-w-[80px]">Overall Limit</label>
                          <input
                            type="number"
                            value={businessRules.loanAgainstDeposits.overallLimit}
                            onChange={(e) => setBusinessRules(prev => ({
                              ...prev,
                              loanAgainstDeposits: { ...prev.loanAgainstDeposits, overallLimit: parseInt(e.target.value) || 0 }
                            }))}
                            className="flex-1 px-2 py-1 border border-slate-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <label className="text-purple-700 font-medium text-sm min-w-[60px]">FD (%)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={businessRules.loanAgainstDeposits.fdPercentage}
                            onChange={(e) => setBusinessRules(prev => ({
                              ...prev,
                              loanAgainstDeposits: { ...prev.loanAgainstDeposits, fdPercentage: parseFloat(e.target.value) || 0 }
                            }))}
                            className="flex-1 px-2 py-1 border border-slate-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <label className="text-purple-700 font-medium text-sm min-w-[60px]">Basic Pay</label>
                          <input
                            type="number"
                            step="0.01"
                            value={businessRules.loanAgainstDeposits.basicPay}
                            onChange={(e) => setBusinessRules(prev => ({
                              ...prev,
                              loanAgainstDeposits: { ...prev.loanAgainstDeposits, basicPay: parseFloat(e.target.value) || 0 }
                            }))}
                            className="flex-1 px-2 py-1 border border-slate-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Others Section */}
                <div className="border border-slate-300 rounded-lg p-4 bg-white">
                  <h3 className="text-slate-700 font-medium text-sm mb-3">Others</h3>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="flex items-center gap-2">
                      <label className="text-purple-700 font-medium text-sm min-w-[100px]">Min. Membership (In Months)</label>
                      <input
                        type="number"
                        value={businessRules.others.minMembership}
                        onChange={(e) => updateOthers('minMembership', parseInt(e.target.value) || 0)}
                        className="flex-1 px-2 py-1 border border-slate-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-purple-700 font-medium text-sm min-w-[80px]">Min. CD Amt</label>
                      <input
                        type="number"
                        step="0.01"
                        value={businessRules.others.minCDAmt}
                        onChange={(e) => updateOthers('minCDAmt', parseFloat(e.target.value) || 0)}
                        className="flex-1 px-2 py-1 border border-slate-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-purple-700 font-medium text-sm">Penal Rate (%)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={businessRules.penalRate}
                        onChange={(e) => setBusinessRules(prev => ({ ...prev, penalRate: parseFloat(e.target.value) || 0 }))}
                        className="flex-1 px-2 py-1 border border-slate-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-purple-700 font-medium text-sm min-w-[80px]">Min. Share Amt</label>
                      <input
                        type="number"
                        step="0.01"
                        value={businessRules.others.minShareAmt}
                        onChange={(e) => updateOthers('minShareAmt', parseFloat(e.target.value) || 0)}
                        className="flex-1 px-2 py-1 border border-slate-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-purple-700 font-medium text-sm min-w-[80px]">Max. CD Amt</label>
                      <input
                        type="number"
                        step="0.01"
                        value={businessRules.others.maxCDAmt}
                        onChange={(e) => updateOthers('maxCDAmt', parseFloat(e.target.value) || 0)}
                        className="flex-1 px-2 py-1 border border-slate-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-purple-700 font-medium text-sm min-w-[80px]">Max. Share Amt</label>
                      <input
                        type="number"
                        step="0.01"
                        value={businessRules.others.maxShareAmt}
                        onChange={(e) => updateOthers('maxShareAmt', parseFloat(e.target.value) || 0)}
                        className="flex-1 px-2 py-1 border border-slate-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-purple-700 font-medium text-sm min-w-[80px]">Security Dep</label>
                      <input
                        type="number"
                        step="0.01"
                        value={businessRules.others.securityDep}
                        onChange={(e) => updateOthers('securityDep', parseFloat(e.target.value) || 0)}
                        className="flex-1 px-2 py-1 border border-slate-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* General Settings Tab */}
            {activeTab === 'generalSettings' && (
              <div className="border border-slate-300 rounded-lg p-6 bg-white">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Left Column */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={businessRules.generalSettings.dataEntryMode}
                        onChange={(e) => updateGeneralSetting('dataEntryMode', e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                      />
                      <label className="text-purple-700 font-medium text-sm">DataEntry Mode</label>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={businessRules.generalSettings.printDemandFormatHorizontal}
                        onChange={(e) => updateGeneralSetting('printDemandFormatHorizontal', e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                      />
                      <label className="text-purple-700 font-medium text-sm">Print Demand Format Horizontal</label>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={businessRules.generalSettings.considerIntBefore10th}
                        onChange={(e) => updateGeneralSetting('considerIntBefore10th', e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                      />
                      <label className="text-purple-700 font-medium text-sm">Consider Intt. Before 10th</label>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={businessRules.generalSettings.calculateInterestUsingReducingBalance}
                        onChange={(e) => updateGeneralSetting('calculateInterestUsingReducingBalance', e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                      />
                      <label className="text-purple-700 font-medium text-sm">Calculate Interest Using Reducing Balance</label>
                    </div>

                    <div className="flex items-center gap-3">
                      <label className="text-purple-700 font-medium text-sm min-w-[150px]">Min. Balance For Saving A/c</label>
                      <input
                        type="number"
                        step="0.01"
                        value={businessRules.generalSettings.minBalanceForSavingAc}
                        onChange={(e) => updateGeneralSetting('minBalanceForSavingAc', parseFloat(e.target.value) || 0)}
                        className="px-2 py-1 border border-slate-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 w-24"
                      />
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={businessRules.generalSettings.showConsolidateIntAmountInDemand}
                        onChange={(e) => updateGeneralSetting('showConsolidateIntAmountInDemand', e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                      />
                      <label className="text-purple-700 font-medium text-sm">Show Consolidate Intt. Amount in Demand</label>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={businessRules.generalSettings.getWorkingCharges}
                        onChange={(e) => updateGeneralSetting('getWorkingCharges', e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                      />
                      <label className="text-purple-700 font-medium text-sm">Get Working Charges (Rs.)</label>
                      <input
                        type="number"
                        value={businessRules.generalSettings.workingChargesAmount}
                        onChange={(e) => updateGeneralSetting('workingChargesAmount', parseInt(e.target.value) || 0)}
                        className="px-2 py-1 border border-slate-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 w-20"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <label className="text-purple-700 font-medium text-sm min-w-[180px]">Average Interest Calculation Slot</label>
                        <input
                          type="number"
                          value={businessRules.generalSettings.averageInterestCalculationSlot}
                          onChange={(e) => updateGeneralSetting('averageInterestCalculationSlot', parseInt(e.target.value) || 0)}
                          className="px-2 py-1 border border-slate-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 w-20"
                        />
                      </div>

                      <div className="flex items-center gap-3">
                        <label className="text-purple-700 font-medium text-sm min-w-[80px]">Profit Head</label>
                        <input
                          type="text"
                          value={businessRules.generalSettings.profitHead}
                          onChange={(e) => updateGeneralSetting('profitHead', e.target.value)}
                          className="flex-1 px-2 py-1 border border-slate-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="Enter profit head"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Save Button */}
          <div className="bg-slate-50 px-6 py-4 border-t border-slate-300 flex justify-center">
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium rounded-lg shadow-md transition-all duration-200"
            >
              <Calculator className="w-4 h-4" />
              Save Business Rules
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModifyBusinessRules;