import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, it, test, expect, vi, beforeEach } from 'vitest';
import LoanApplication from '../../../src/service/Administration/loan/Loan Application/page/LoanApplication';
import { useLoanApplication } from '../../../src/service/Administration/loan/Loan Application/hooks';

vi.mock('../../../src/service/Administration/loan/Loan Application/hooks', () => ({
  useLoanApplication: vi.fn(),
}));

// Mock the components used in LoanApplication
vi.mock('../../../src/service/Administration/loan/Loan Application/components/tabs/TabNavigation', () => ({
  __esModule: true,
  default: ({ activeTab, onTabChange }: { activeTab: string; onTabChange: (tab: string) => void }) => (
    <div data-testid="tab-navigation">
      <button onClick={() => onTabChange('loan-details')} data-testid="loan-details-tab">Loan Details</button>
      <button onClick={() => onTabChange('nominee-details')} data-testid="nominee-details-tab">Nominee Details</button>
      <button onClick={() => onTabChange('loan-against-deposit')} data-testid="loan-against-deposit-tab">Loan Against Deposit</button>
    </div>
  ),
}));

vi.mock('../../../src/service/Administration/loan/Loan Application/components/tabs/LoanDetailsTab', () => ({
  __esModule: true,
  default: () => <div data-testid="loan-details-content">Loan Details Tab</div>,
}));

vi.mock('../../../src/service/Administration/loan/Loan Application/components/tabs/NomineeDetailsTab', () => ({
  __esModule: true,
  default: () => <div data-testid="nominee-details-content">Nominee Details Tab</div>,
}));

vi.mock('../../../src/service/Administration/loan/Loan Application/components/tabs/LoanAgainstDepositTab', () => ({
  __esModule: true,
  default: () => <div data-testid="loan-against-deposit-content">Loan Against Deposit Tab</div>,
}));

// Mock the lucide-react icons
vi.mock('lucide-react', () => ({
  Save: () => <div data-testid="save-icon">Save</div>,
  Send: () => <div data-testid="send-icon">Send</div>,
  FileText: () => <div data-testid="file-text-icon">FileText</div>,
}));

describe('LoanApplication Component', () => {
  // Mock the useLoanApplication hook
  const mockUseLoanApplication = {
    state: {
      activeTab: 'loan-details',
      loanDetails: {
        memberNo: '610017770',
        loanType: 'RLN',
        loanAmount: '50000',
        reason: 'Personal Loan',
        applDate: '2025-01-15',
        formNumber: '101',
      },
      employeeDetails: [],
      nomineeDetails: [],
      loanAgainstDeposit: {
        isEnabled: false,
        fdrDetails: [],
      },
    },
    setActiveTab: vi.fn(),
    updateLoanDetails: vi.fn(),
    updateNomineeDetails: vi.fn(),
    updateEmployeeDetails: vi.fn(),
    updateLoanAgainstDeposit: vi.fn(),
    updateFDRDetails: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useLoanApplication).mockReturnValue(mockUseLoanApplication as any);
  });

  test('renders the component with default tab', () => {
    render(<LoanApplication />);

    // Check if the tab navigation is rendered
    expect(screen.getByTestId('tab-navigation')).toBeInTheDocument();

    // Check if the default tab content is active
    expect(screen.getByTestId('loan-details-content')).toBeInTheDocument();

    // Check if action buttons are rendered
    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });

  test('changes tab when clicking on tab navigation', () => {
    render(<LoanApplication />);

    // Click on the nominee details tab
    fireEvent.click(screen.getByTestId('nominee-details-tab'));

    // Verify that setActiveTab was called with the correct tab
    expect(mockUseLoanApplication.setActiveTab).toHaveBeenCalledWith('nominee-details');

    // Click on the loan against deposit tab
    fireEvent.click(screen.getByTestId('loan-against-deposit-tab'));

    // Verify that setActiveTab was called with the correct tab
    expect(mockUseLoanApplication.setActiveTab).toHaveBeenCalledWith('loan-against-deposit');
  });

  test('calls handleSave when save button is clicked', () => {
    const consoleSpy = vi.spyOn(console, 'log');

    render(<LoanApplication />);

    // Click the save button
    fireEvent.click(screen.getByRole('button', { name: /save/i }));

    // Verify that console.log was called during handleSave
    expect(consoleSpy).toHaveBeenCalledWith('📤 FRONTEND: Sending loan application to backend...');

    consoleSpy.mockRestore();
  });

  test('matches snapshot', () => {
    const { container } = render(<LoanApplication />);
    expect(container).toMatchSnapshot();
  });
});

