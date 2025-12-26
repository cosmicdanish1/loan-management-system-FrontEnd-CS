// src/components/BusinessRulesConfig/useBusinessRules.ts
import { useState } from 'react';
import type { BusinessRules } from '../interfrance/types';

const initialBusinessRules: BusinessRules = {
  loanAgainstR: {
    maxAmount: 1000000.00,
    numberOfInstallments: 120,
    rate: 7.00,
    numberOfGuarantors: 0
  },
  regularLoan: {
    maxAmount: 1000000.00,
    numberOfInstallments: 50,
    rate: 12.00,
    numberOfGuarantors: 2
  },
  emergencyLoan: {
    maxAmount: 300000.00,
    numberOfInstallments: 80,
    rate: 12.00,
    numberOfGuarantors: 0
  },
  loanOnDeposit: {
    maxAmount: 500000.00,
    numberOfInstallments: 50,
    rate: 2.00,
    numberOfGuarantors: 0,
    shareValue: 0.0,
    fdPercentage: 90.00,
    overallLimit: 500000
  },
  grainLoan: {
    maxAmount: 25000.00,
    numberOfInstallments: 10,
    rate: 13.00,
    numberOfGuarantors: 0
  },
  otherParameters: {
    minMembershipMonths: 25,
    minShareAmount: 0.00,
    maxShareAmount: 0.00,
    minCDAmount: 200.00,
    maxCDAmount: 200.00,
    securityDeposit: 0.00
  },
  mainLoan: {
    maxAmount: 25000.00,
    numberOfInstallments: 10,
    rate: 13.00,
    numberOfGuarantors: 0
  },
  lastLoan: {
    maxAmount: 0.00,
    numberOfInstallments: 0,
    rate: 0.00,
    numberOfGuarantors: 0
  },
  longShortDeposits: {
    shareValuePercentage: 0.00,
    overallLimit: 500000,
    fdPercentage: 90.00,
    basicPay: 0.00,
    penalRate: 3.00
  },
  dataEntryMode: {
    printDemandFormatHorizontal: false,
    considerInitBefore10th: false,
    calculateInterestUsingReducingBalance: false,
    minBalanceForSavingAccount: 0.00,
    showConsolidateInttAmountInDemand: false,
    getWorkingChargesEnabled: false,
    workingChargesAmount: 0
  },
  generalServing: {
    showConsolidateInitAmountInDemand: false,
    getWorkingCharges: false,
    averageInterestCalculationSlot: false,
    profitHead: ''
  }
};

export const useBusinessRules = () => {
  const [businessRules, setBusinessRules] = useState<BusinessRules>(initialBusinessRules);

  const updateLoanParameters = <T extends keyof BusinessRules>(
    category: T,
    field: keyof BusinessRules[T],
    value: any
  ) => {
    setBusinessRules(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: value
      }
    }));
  };

  const updateDataEntryMode = (field: keyof BusinessRules['dataEntryMode'], value: any) => {
    updateLoanParameters('dataEntryMode', field, value);
  };

  const updateGeneralServing = (field: keyof BusinessRules['generalServing'], value: any) => {
    updateLoanParameters('generalServing', field, value);
  };

  const resetToDefaults = () => {
    setBusinessRules(initialBusinessRules);
  };

  return {
    businessRules,
    updateLoanParameters,
    updateDataEntryMode,
    updateGeneralServing,
    resetToDefaults
  };
};
