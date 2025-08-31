import React, { useState } from 'react';
import { useBusinessRules } from '../hook/useBusinessRules';

type FieldConfig = {
  label: string;
  key: string;
  type?: 'number' | 'checkbox' | 'text';
  step?: string;
  defaultValue?: number | string | boolean;
};

type TabType = 'loanParameters' | 'generalSettings';

const ModifyBusinessRules: React.FC = () => {
  const { businessRules, updateLoanParameters, updateDataEntryMode, updateGeneralServing } = useBusinessRules();
  const [activeTab, setActiveTab] = useState<TabType>('loanParameters');

  const tabs: { id: TabType; label: string }[] = [
    { id: 'loanParameters', label: 'Loan Parameters' },
    { id: 'generalSettings', label: 'General Settings' },
  ];

  const renderInputField = (
    label: string,
    value: number | boolean | string | undefined,
    onChange: (value: any) => void,
    type: 'number' | 'checkbox' | 'text' = 'number',
    step: string = '1',
    defaultValue?: number | string | boolean,
    min: number = 0
  ) => {
    const displayValue = value !== undefined ? value : (defaultValue ?? '');
    
    return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {type === 'checkbox' ? (
        <input
          type="checkbox"
          checked={value as boolean}
          onChange={(e) => onChange(e.target.checked)}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
      ) : (
        <input
          type={type}
          value={displayValue as string | number}
          onChange={(e) => onChange(type === 'number' ? parseFloat(e.target.value) : e.target.value)}
          step={type === 'number' ? step : undefined}
          min={type === 'number' ? min : undefined}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border"
        />
      )}
    </div>
  );
  };

  const renderLoanTab = (category: keyof typeof businessRules, fields: FieldConfig[]) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4">
      {fields.map((field) => (
        <div key={field.key} className="bg-white p-4 rounded-lg shadow">
          {renderInputField(
            field.label,
            businessRules[category][field.key as keyof typeof businessRules[typeof category]] as any,
            (value) => updateLoanParameters(category as any, field.key as any, value),
            field.type || 'number',
            field.type === 'number' ? (field.step || '1') : '1',
            field.defaultValue
          )}
        </div>
      ))}
    </div>
  );

  const renderOtherParameters = () => {
    return (
      <div className="space-y-3">
        {/* Checkbox for Show Consolidate Intt. Amount in Demand */}
        <div className="flex items-center">
          <input
            type="checkbox"
            checked={businessRules.dataEntryMode.showConsolidateInttAmountInDemand || false}
            onChange={(e) => {
              updateDataEntryMode('showConsolidateInttAmountInDemand', e.target.checked);
            }}
            className="h-3 w-3 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label className="ml-1 text-xs text-gray-700">Show Consolidate Intt. Amount in Demand</label>
        </div>

        {/* Checkbox for Print Demand Format Horizontal */}
        <div className="flex items-center">
          <input
            type="checkbox"
            checked={businessRules.dataEntryMode.printDemandFormatHorizontal || false}
            onChange={(e) => {
              updateDataEntryMode('printDemandFormatHorizontal', e.target.checked);
            }}
            className="h-3 w-3 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label className="ml-1 text-xs text-gray-700">Print Demand Format Horizontal</label>
        </div>

        {/* Checkbox for Get Working Charges with input */}
        <div className="flex items-center">
          <input
            type="checkbox"
            checked={businessRules.dataEntryMode.getWorkingChargesEnabled || false}
            onChange={(e) => {
              updateDataEntryMode('getWorkingChargesEnabled', e.target.checked);
            }}
            className="h-3 w-3 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label className="ml-1 text-xs text-gray-700">Get Working Charges (Rs.)</label>
          <input
            type="number"
            value={businessRules.dataEntryMode.workingChargesAmount || 0}
            onChange={(e) => {
              updateDataEntryMode('workingChargesAmount', parseFloat(e.target.value) || 0);
            }}
            disabled={!businessRules.dataEntryMode.getWorkingChargesEnabled}
            className="ml-2 w-20 rounded border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-xs p-1 border"
          />
        </div>
      </div>
    );
  };

  const renderDataEntryTab = () => {
    const fields: FieldConfig[] = [
      { label: 'Print Demand Format Horizontal', key: 'printDemandFormatHorizontal', type: 'checkbox', defaultValue: false },
      { label: 'Consider Init Before 10th', key: 'considerInitBefore10th', type: 'checkbox', defaultValue: false },
      { label: 'Calculate Interest Using Reducing Balance', key: 'calculateInterestUsingReducingBalance', type: 'checkbox', defaultValue: false },
    ];

    return (
      <div className="space-y-2">
        {fields.map((field) => (
          <div key={field.key} className="flex items-center">
            <input
              type="checkbox"
              checked={businessRules.dataEntryMode[field.key as keyof typeof businessRules.dataEntryMode] as boolean}
              onChange={(e) => {
                updateDataEntryMode(field.key as keyof typeof businessRules.dataEntryMode, e.target.checked);
              }}
              className="h-3 w-3 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label className="ml-1 text-xs text-gray-700">{field.label}</label>
          </div>
        ))}
      </div>
    );
  };

  const renderGeneralServingTab = () => {
    const fields: FieldConfig[] = [
      { label: 'Show Consolidate Init Amount in Demand', key: 'showConsolidateInitAmountInDemand', type: 'checkbox', defaultValue: false },
      { label: 'Get Working Charges', key: 'getWorkingCharges', type: 'checkbox', defaultValue: false },
      { label: 'Average Interest Calculation Slot', key: 'averageInterestCalculationSlot', type: 'checkbox', defaultValue: false },
      { label: 'Profit Head', key: 'profitHead', type: 'text', defaultValue: '' },
    ];

    return (
      <div className="space-y-2">
        {fields.map((field) => (
          <div key={field.key} className="flex items-center">
            {field.type === 'checkbox' ? (
              <>
                <input
                  type="checkbox"
                  checked={businessRules.generalServing[field.key as keyof typeof businessRules.generalServing] as boolean}
                  onChange={(e) => {
                    updateGeneralServing(field.key as keyof typeof businessRules.generalServing, e.target.checked);
                  }}
                  className="h-3 w-3 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label className="ml-1 text-xs text-gray-700">{field.label}</label>
              </>
            ) : (
              <div className="w-full">
                <label className="block text-xs font-medium text-gray-700">{field.label}</label>
                <input
                  type="text"
                  value={businessRules.generalServing[field.key as keyof typeof businessRules.generalServing] as string}
                  onChange={(e) => {
                    updateGeneralServing(field.key as keyof typeof businessRules.generalServing, e.target.value);
                  }}
                  className="mt-1 block w-full rounded border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-xs p-1 border"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      <div className="bg-white shadow rounded-t-lg">
        <div className="px-4 py-2 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Business Rules Configuration</h2>
        </div>
          <nav className="flex -mb-px overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap py-4 px-6 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {activeTab === 'loanParameters' && (
            <div className="space-y-1">
              <div className="bg-white rounded-lg shadow-sm p-2 border border-gray-200">
                <h3 className="text-sm font-semibold text-gray-700 mb-1 text-center">Loan Against R</h3>
                <div className="grid grid-cols-4 gap-1">
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'Max.Amount',
                      businessRules.loanAgainstR?.maxAmount || 1000000.00,
                      (value) => updateLoanParameters('loanAgainstR', 'maxAmount', value),
                      'number',
                      '0.01',
                      1000000.00
                    )}
                  </div>
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'Rate (%)',
                      businessRules.loanAgainstR?.rate || 7.00,
                      (value) => updateLoanParameters('loanAgainstR', 'rate', value),
                      'number',
                      '0.01',
                      7.00
                    )}
                  </div>
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'No.Of Install',
                      businessRules.loanAgainstR?.numberOfInstallments || 120,
                      (value) => updateLoanParameters('loanAgainstR', 'numberOfInstallments', value),
                      'number',
                      '1',
                      120
                    )}
                  </div>
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'No. Of Gr.',
                      businessRules.loanAgainstR?.numberOfGuarantors || 0,
                      (value) => updateLoanParameters('loanAgainstR', 'numberOfGuarantors', value),
                      'number',
                      '1',
                      0
                    )}
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm p-2 border border-gray-200">
                <h3 className="text-sm font-semibold text-gray-700 mb-1 text-center">Regular Loan</h3>
                <div className="grid grid-cols-4 gap-1">
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'Max. Amount',
                      businessRules.regularLoan?.maxAmount || 1000000.00,
                      (value) => updateLoanParameters('regularLoan', 'maxAmount', value),
                      'number',
                      '0.01',
                      1000000.00
                    )}
                  </div>
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'Rate (%)',
                      businessRules.regularLoan?.rate || 12.00,
                      (value) => updateLoanParameters('regularLoan', 'rate', value),
                      'number',
                      '0.01',
                      12.00
                    )}
                  </div>
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'No. Of Install',
                      businessRules.regularLoan?.numberOfInstallments || 50,
                      (value) => updateLoanParameters('regularLoan', 'numberOfInstallments', value),
                      'number',
                      '1',
                      50
                    )}
                  </div>
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'No. Of Gr.',
                      businessRules.regularLoan?.numberOfGuarantors || 2,
                      (value) => updateLoanParameters('regularLoan', 'numberOfGuarantors', value),
                      'number',
                      '1',
                      2
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-2 border border-gray-200">
                <h3 className="text-sm font-semibold text-gray-700 mb-1 text-center">Grain Loan</h3>
                <div className="grid grid-cols-4 gap-1">
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'Max. Amount',
                      businessRules.grainLoan?.maxAmount || 25000.00,
                      (value) => updateLoanParameters('grainLoan', 'maxAmount', value),
                      'number',
                      '0.01',
                      25000.00
                    )}
                  </div>
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'Rate (%)',
                      businessRules.grainLoan?.rate || 13.00,
                      (value) => updateLoanParameters('grainLoan', 'rate', value),
                      'number',
                      '0.01',
                      13.00
                    )}
                  </div>
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'No. Of Install',
                      businessRules.grainLoan?.numberOfInstallments || 10,
                      (value) => updateLoanParameters('grainLoan', 'numberOfInstallments', value),
                      'number',
                      '1',
                      10
                    )}
                  </div>
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'No. Of Gr.',
                      businessRules.grainLoan?.numberOfGuarantors || 0,
                      (value) => updateLoanParameters('grainLoan', 'numberOfGuarantors', value),
                      'number',
                      '1',
                      0
                    )}
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm p-2 border border-gray-200">
                <h3 className="text-sm font-semibold text-gray-700 mb-1 text-center">Emergency Loan</h3>
                <div className="grid grid-cols-4 gap-1">
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'Max.Amount',
                      businessRules.emergencyLoan?.maxAmount || 300000.00,
                      (value) => updateLoanParameters('emergencyLoan', 'maxAmount', value),
                      'number',
                      '0.01',
                      300000.00
                    )}
                  </div>
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'Rate (%)',
                      businessRules.emergencyLoan?.rate || 12.00,
                      (value) => updateLoanParameters('emergencyLoan', 'rate', value),
                      'number',
                      '0.01',
                      12.00
                    )}
                  </div>
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'No. Of Install',
                      businessRules.emergencyLoan?.numberOfInstallments || 80,
                      (value) => updateLoanParameters('emergencyLoan', 'numberOfInstallments', value),
                      'number',
                      '1',
                      80
                    )}
                  </div>
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'No. Of Gr',
                      businessRules.emergencyLoan?.numberOfGuarantors || 0,
                      (value) => updateLoanParameters('emergencyLoan', 'numberOfGuarantors', value),
                      'number',
                      '1',
                      0
                    )}
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm p-2 border border-gray-200">
                <h3 className="text-sm font-semibold text-gray-700 mb-1 text-center">Loan on Deposit</h3>
                <div className="grid grid-cols-4 gap-1">
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'Max. Amount',
                      businessRules.loanOnDeposit?.maxAmount || 500000.00,
                      (value) => updateLoanParameters('loanOnDeposit', 'maxAmount', value),
                      'number',
                      '0.01',
                      500000.00
                    )}
                  </div>
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'Rate (%)',
                      businessRules.loanOnDeposit?.rate || 2.00,
                      (value) => updateLoanParameters('loanOnDeposit', 'rate', value),
                      'number',
                      '0.01',
                      2.00
                    )}
                  </div>
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'Share Value %',
                      businessRules.loanOnDeposit?.shareValue || 0.0,
                      (value) => updateLoanParameters('loanOnDeposit', 'shareValue', value),
                      'number',
                      '0.1',
                      0.0
                    )}
                  </div>
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'FD (%)',
                      businessRules.loanOnDeposit?.fdPercentage || 90.00,
                      (value) => updateLoanParameters('loanOnDeposit', 'fdPercentage', value),
                      'number',
                      '0.01',
                      90.00
                    )}
                  </div>
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'No. Of Install',
                      businessRules.loanOnDeposit?.numberOfInstallments || 50,
                      (value) => updateLoanParameters('loanOnDeposit', 'numberOfInstallments', value),
                      'number',
                      '1',
                      50
                    )}
                  </div>
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'No. Of Gr',
                      businessRules.loanOnDeposit?.numberOfGuarantors || 0,
                      (value) => updateLoanParameters('loanOnDeposit', 'numberOfGuarantors', value),
                      'number',
                      '1',
                      0
                    )}
                  </div>
                  <div className="bg-gray-50 p-1 rounded text-xs">
                    {renderInputField(
                      'Overall Limit',
                      businessRules.loanOnDeposit?.overallLimit || 500000,
                      (value) => updateLoanParameters('loanOnDeposit', 'overallLimit', value),
                      'number',
                      '1',
                      500000
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'generalSettings' && (
            <div className="space-y-2">
              <div className="bg-white rounded shadow-sm p-2 border border-gray-200">
                <h3 className="text-xs font-semibold text-gray-700 mb-1 text-center">General Parameters</h3>
                {renderOtherParameters()}
              </div>
              
              <div className="bg-white rounded shadow-sm p-2 border border-gray-200">
                <h3 className="text-xs font-semibold text-gray-700 mb-1 text-center">Data Entry Settings</h3>
                {renderDataEntryTab()}
              </div>
              
              <div className="bg-white rounded shadow-sm p-2 border border-gray-200">
                <h3 className="text-xs font-semibold text-gray-700 mb-1 text-center">Serving Settings</h3>
                {renderGeneralServingTab()}
              </div>
            </div>
          )}
        </div>

        <div className="bg-gray-50 px-4 py-3 text-right sm:px-6">
          <button
            type="button"
            className="inline-flex justify-center rounded-md border border-transparent bg-blue-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Save Changes
          </button>
        </div>
    </div>
  );
};

export default ModifyBusinessRules;