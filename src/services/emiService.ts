import { apiService } from './api';

export interface MemberLookupData {
  memberNo: string;
  name: string;
  basicPay: string;
  officeName: string;
}

export interface LoanData {
  loanCaseNo: string;
  loanType: string;
  loanAmount: number;
  rate: number;
  noOfInstallments: number;
  installmentAmount: number;
  balance: number;
  purpose: string;
  paymentDate: string;
  memberName: string;
  memberNumber: string;
  officeName: string;
  basicPay: number;
}

export interface EMIScheduleItem {
  month: number;
  dueDate: string;
  emiAmount: number;
  principalAmount: number;
  interestAmount: number;
  balance: number;
  status: 'Paid' | 'Pending' | 'Overdue';
}

export interface EMIScheduleResponse {
  loanDetails: LoanData;
  schedule: EMIScheduleItem[];
  summary: {
    paidInstallments: number;
    pendingInstallments: number;
    overdueInstallments: number;
    totalPaid: number;
    totalInterestPaid: number;
    totalPrincipalPaid: number;
    remainingBalance: number;
    completionPercentage: number;
  };
}

export interface SearchMemberLoansResponse {
  activeLoans: LoanData[];
  pendingLoans: LoanData[];
}

class EMIService {
  // Mock data for testing when backend is not available
  private getMockMembers(searchTerm: string): MemberLookupData[] {
    const mockMembers: MemberLookupData[] = [
      { memberNo: '12345', name: 'John Doe', basicPay: '50000', officeName: 'Head Office' },
      { memberNo: '12346', name: 'Jane Smith', basicPay: '45000', officeName: 'Branch Office' },
      { memberNo: '12347', name: 'Mike Johnson', basicPay: '55000', officeName: 'Regional Office' },
      { memberNo: '12348', name: 'Sarah Wilson', basicPay: '48000', officeName: 'Head Office' },
      { memberNo: '12349', name: 'David Brown', basicPay: '52000', officeName: 'Branch Office' },
    ];
    
    return mockMembers.filter(member => 
      member.memberNo.includes(searchTerm) || 
      member.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  private getMockLoans(memberNo: string): SearchMemberLoansResponse {
    const mockActiveLoans: LoanData[] = [
      {
        loanCaseNo: 'LN240001',
        loanType: 'ALN',
        loanAmount: 300000,
        rate: 12,
        noOfInstallments: 80,
        installmentAmount: 4500,
        balance: 250000,
        purpose: 'Personal Loan',
        paymentDate: '2024-01-15',
        memberName: 'John Doe',
        memberNumber: memberNo,
        officeName: 'Head Office',
        basicPay: 50000,
      },
      {
        loanCaseNo: 'LN240002',
        loanType: 'RLN',
        loanAmount: 150000,
        rate: 10,
        noOfInstallments: 60,
        installmentAmount: 3000,
        balance: 120000,
        purpose: 'Home Renovation',
        paymentDate: '2024-03-01',
        memberName: 'John Doe',
        memberNumber: memberNo,
        officeName: 'Head Office',
        basicPay: 50000,
      }
    ];

    return {
      activeLoans: mockActiveLoans,
      pendingLoans: [],
    };
  }

  /**
   * Search for members by member number or name
   */
  async searchMembers(searchTerm: string): Promise<MemberLookupData[]> {
    try {
      const response = await apiService.getMembers({
        search: searchTerm,
        limit: 10,
      });
      
      if (!response.success || !response.data) {
        // Fallback to mock data if API fails
        console.warn('API failed, using mock data for member search');
        return this.getMockMembers(searchTerm);
      }
      
      // Transform the response to match our interface
      const members = response.data.data || response.data;
      return members.map((member: any) => ({
        memberNo: member.memberNumber || member.mbno,
        name: member.fullName || member.name,
        basicPay: member.basicPay?.toString() || '0',
        officeName: member.officeName || `${member.officeno || 'N/A'}`,
      }));
    } catch (error) {
      console.error('Error searching members, using mock data:', error);
      // Fallback to mock data
      return this.getMockMembers(searchTerm);
    }
  }

  /**
   * Get all loans for a member from both loan_master and loan_pending
   */
  async getMemberLoans(memberNumber: string): Promise<SearchMemberLoansResponse> {
    try {
      const response = await apiService.searchMemberLoans({
        memberNumber,
        status: 'all',
      });
      
      if (!response.success || !response.data) {
        // Fallback to mock data if API fails
        console.warn('API failed, using mock data for member loans');
        return this.getMockLoans(memberNumber);
      }
      
      return {
        activeLoans: response.data.activeLoans || [],
        pendingLoans: response.data.pendingLoans || [],
      };
    } catch (error) {
      console.error('Error fetching member loans, using mock data:', error);
      // Fallback to mock data
      return this.getMockLoans(memberNumber);
    }
  }

  /**
   * Get EMI schedule for a loan case number from loan_master
   */
  async getEMISchedule(loanCaseNo: string): Promise<EMIScheduleResponse> {
    try {
      const response = await apiService.getLoanEMISchedule(loanCaseNo);
      
      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to fetch EMI schedule');
      }
      
      return response.data;
    } catch (error) {
      console.error('Error fetching EMI schedule:', error);
      throw new Error('Failed to fetch EMI schedule');
    }
  }

  /**
   * Get loan details from loan_master
   */
  async getLoanFromMaster(loanCaseNo: string): Promise<LoanData> {
    try {
      const response = await apiService.getLoanFromMaster(loanCaseNo);
      
      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to fetch loan details');
      }
      
      return response.data;
    } catch (error) {
      console.error('Error fetching loan details:', error);
      throw new Error('Failed to fetch loan details');
    }
  }

  /**
   * Calculate EMI for given parameters
   */
  async calculateEMI(principal: number, annualRate: number, tenureMonths: number) {
    try {
      const response = await apiService.calculateEMI(principal, annualRate, tenureMonths);
      
      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to calculate EMI');
      }
      
      return response.data;
    } catch (error) {
      console.error('Error calculating EMI:', error);
      throw new Error('Failed to calculate EMI');
    }
  }

  /**
   * Generate amortization schedule
   */
  async generateAmortizationSchedule(principal: number, annualRate: number, tenureMonths: number) {
    try {
      const response = await apiService.generateAmortizationSchedule(principal, annualRate, tenureMonths);
      
      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to generate amortization schedule');
      }
      
      return response.data;
    } catch (error) {
      console.error('Error generating amortization schedule:', error);
      throw new Error('Failed to generate amortization schedule');
    }
  }

  /**
   * Export EMI schedule as PDF (placeholder for future implementation)
   */
  async exportEMISchedulePDF(loanCaseNo: string): Promise<Blob> {
    try {
      return await apiService.exportEMISchedulePDF(loanCaseNo);
    } catch (error) {
      console.error('Error exporting EMI schedule:', error);
      throw new Error('Failed to export EMI schedule');
    }
  }
}

export const emiService = new EMIService();
