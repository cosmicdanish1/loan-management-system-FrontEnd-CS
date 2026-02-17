import { useState, useEffect } from 'react';
import apiService from '../../../../services/api';

export interface LoanType {
  maxAmount: number;
  rate: number;
  numberOfInstallments: number;
  numberOfGuarantors: number;
}

export interface LoanAgainstDeposits {
  shareValue: number;
  fdPercentage: number;
  overallLimit: number;
  basicPay: number;
}

export interface GeneralSettings {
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

export interface BusinessRulesData {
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
  fundManagement: FundManagement;
}

export interface FundManagement {
  fundInterestRate: number;
  dividendPercent: number;
  groupInsuranceAmount: number;
  interestChart: Array<{ monthlyContribution: number; yearlyInterest: number }>;
}

const initialData: BusinessRulesData = {
  loanAgainstR: { maxAmount: 0, rate: 0, numberOfInstallments: 0, numberOfGuarantors: 0 },
  longTermLoan: { maxAmount: 0, rate: 0, numberOfInstallments: 0, numberOfGuarantors: 0 },
  mediumTermLoan: { maxAmount: 0, rate: 0, numberOfInstallments: 0, numberOfGuarantors: 0 },
  emergencyLoan: { maxAmount: 0, rate: 0, numberOfInstallments: 0, numberOfGuarantors: 0 },
  loanOnDeposit: { maxAmount: 0, rate: 0, numberOfInstallments: 0, numberOfGuarantors: 0 },
  loanAgainstDeposits: { shareValue: 0, fdPercentage: 0, overallLimit: 0, basicPay: 0 },
  others: { minMembership: 0, minShareAmt: 0, maxShareAmt: 0, minCDAmt: 0, maxCDAmt: 0, securityDep: 0 },
  penalRate: 0,
  generalSettings: {
    dataEntryMode: false,
    printDemandFormatHorizontal: false,
    considerIntBefore10th: false,
    calculateInterestUsingReducingBalance: false,
    minBalanceForSavingAc: 0,
    showConsolidateIntAmountInDemand: false,
    getWorkingCharges: false,
    workingChargesAmount: 0,
    averageInterestCalculationSlot: 0,
    profitHead: ''
  },
  fundManagement: {
    fundInterestRate: 0,
    dividendPercent: 0,
    groupInsuranceAmount: 0,
    interestChart: []
  }
};

export const useBusinessRules = () => {
  const [businessRules, setBusinessRules] = useState<BusinessRulesData>(initialData);
  const [loading, setLoading] = useState(true);

  const fetchBusinessRules = async () => {
    try {
      setLoading(true);
      const response = await apiService.getBusinessRules();
      if (response.success && response.data) {
        const d = response.data;

        // Parse interest chart safely
        let parsedInterestChart: any[] = [];
        try {
          if (typeof d.RULE_CD_INTEREST_CHART === 'string') {
            parsedInterestChart = JSON.parse(d.RULE_CD_INTEREST_CHART);
          } else if (Array.isArray(d.RULE_CD_INTEREST_CHART)) {
            parsedInterestChart = d.RULE_CD_INTEREST_CHART;
          }
        } catch (e) {
          console.warn('Failed to parse interest chart', e);
        }

        setBusinessRules({
          loanAgainstR: {
            maxAmount: d.RULE_LOAN_R_MAX_AMT || 0,
            rate: d.RULE_LOAN_R_RATE || 0,
            numberOfInstallments: d.RULE_LOAN_R_INSTALLMENTS || 0,
            numberOfGuarantors: d.RULE_LOAN_R_GUARANTORS || 0,
          },
          longTermLoan: {
            maxAmount: d.RULE_LOAN_LT_MAX_AMT || 0,
            rate: d.RULE_LOAN_LT_RATE || 0,
            numberOfInstallments: d.RULE_LOAN_LT_INSTALLMENTS || 0,
            numberOfGuarantors: d.RULE_LOAN_LT_GUARANTORS || 0,
          },
          mediumTermLoan: {
            maxAmount: d.RULE_LOAN_MT_MAX_AMT || 0,
            rate: d.RULE_LOAN_MT_RATE || 0,
            numberOfInstallments: d.RULE_LOAN_MT_INSTALLMENTS || 0,
            numberOfGuarantors: d.RULE_LOAN_MT_GUARANTORS || 0,
          },
          emergencyLoan: {
            maxAmount: d.RULE_LOAN_EMG_MAX_AMT || 0,
            rate: d.RULE_LOAN_EMG_RATE || 0,
            numberOfInstallments: d.RULE_LOAN_EMG_INSTALLMENTS || 0,
            numberOfGuarantors: d.RULE_LOAN_EMG_GUARANTORS || 0,
          },
          loanOnDeposit: {
            maxAmount: d.RULE_LOAN_DEP_MAX_AMT || 0,
            rate: d.RULE_LOAN_DEP_RATE || 0,
            numberOfInstallments: d.RULE_LOAN_DEP_INSTALLMENTS || 0,
            numberOfGuarantors: d.RULE_LOAN_DEP_GUARANTORS || 0,
          },
          loanAgainstDeposits: {
            shareValue: d.RULE_LOAN_DEP_SHARE_VAL_PCT || 0,
            fdPercentage: d.RULE_LOAN_DEP_FD_PCT || 0,
            overallLimit: d.RULE_LOAN_DEP_OVERALL_LIMIT || 0,
            basicPay: d.RULE_LOAN_DEP_BASIC_PAY || 0,
          },
          others: {
            minMembership: d.RULE_MEMBER_MIN_TENURE_MONTHS || 0,
            minShareAmt: d.RULE_SHARE_MIN_AMT || 0,
            maxShareAmt: d.RULE_SHARE_MAX_AMT || 0,
            minCDAmt: d.RULE_CD_MIN_AMT || 0,
            maxCDAmt: d.RULE_CD_MAX_AMT || 0,
            securityDep: d.RULE_SECURITY_DEP_AMT || 0,
          },
          penalRate: d.RULE_PENAL_RATE || 0,
          generalSettings: {
            dataEntryMode: d.SYS_DATA_ENTRY_MODE || false,
            printDemandFormatHorizontal: d.SYS_PRINT_DEMAND_HORIZONTAL || false,
            considerIntBefore10th: d.SYS_CONSIDER_INT_BEFORE_10TH || false,
            calculateInterestUsingReducingBalance: d.SYS_USE_REDUCING_BALANCE || false,
            minBalanceForSavingAc: d.SYS_MIN_SAVINGS_BALANCE || 0,
            showConsolidateIntAmountInDemand: d.SYS_SHOW_CONSOLIDATED_INT_IN_DEMAND || false,
            getWorkingCharges: d.SYS_GET_WORKING_CHARGES || false,
            workingChargesAmount: d.SYS_WORKING_CHARGES_AMT || 0,
            averageInterestCalculationSlot: d.SYS_AVG_INT_CALC_SLOT || 0,
            profitHead: d.SYS_PROFIT_HEAD || '',
          },
          fundManagement: {
            fundInterestRate: d.RULE_FUND_INT_RATE || 0,
            dividendPercent: d.RULE_DIVIDEND_PCT || 0,
            groupInsuranceAmount: d.RULE_GRP_INSURANCE_AMT || 0,
            interestChart: parsedInterestChart
          }
        });
      }
    } catch (error) {
      console.error('Error fetching business rules:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveBusinessRules = async (currentData: BusinessRulesData) => {
    try {
      const flatRules: Record<string, any> = {
        RULE_LOAN_R_MAX_AMT: currentData.loanAgainstR.maxAmount,
        RULE_LOAN_R_RATE: currentData.loanAgainstR.rate,
        RULE_LOAN_R_INSTALLMENTS: currentData.loanAgainstR.numberOfInstallments,
        RULE_LOAN_R_GUARANTORS: currentData.loanAgainstR.numberOfGuarantors,

        RULE_LOAN_LT_MAX_AMT: currentData.longTermLoan.maxAmount,
        RULE_LOAN_LT_RATE: currentData.longTermLoan.rate,

        RULE_LOAN_DEP_SHARE_VAL_PCT: currentData.loanAgainstDeposits.shareValue,
        RULE_LOAN_DEP_FD_PCT: currentData.loanAgainstDeposits.fdPercentage,
        RULE_LOAN_DEP_OVERALL_LIMIT: currentData.loanAgainstDeposits.overallLimit,

        RULE_MEMBER_MIN_TENURE_MONTHS: currentData.others.minMembership,
        RULE_PENAL_RATE: currentData.penalRate,

        SYS_DATA_ENTRY_MODE: currentData.generalSettings.dataEntryMode,
        SYS_USE_REDUCING_BALANCE: currentData.generalSettings.calculateInterestUsingReducingBalance,
        SYS_MIN_SAVINGS_BALANCE: currentData.generalSettings.minBalanceForSavingAc,
        SYS_PROFIT_HEAD: currentData.generalSettings.profitHead,

        // Fund Management
        RULE_FUND_INT_RATE: currentData.fundManagement.fundInterestRate,
        RULE_DIVIDEND_PCT: currentData.fundManagement.dividendPercent,
        RULE_GRP_INSURANCE_AMT: currentData.fundManagement.groupInsuranceAmount,
        RULE_CD_INTEREST_CHART: JSON.stringify(currentData.fundManagement.interestChart)
      };

      const response = await apiService.updateBusinessRules(flatRules);
      return response.success;
    } catch (error) {
      console.error('Error saving business rules:', error);
      return false;
    }
  };

  useEffect(() => {
    fetchBusinessRules();
  }, []);

  return {
    businessRules,
    setBusinessRules,
    loading,
    saveBusinessRules,
    refresh: fetchBusinessRules
  };
};
