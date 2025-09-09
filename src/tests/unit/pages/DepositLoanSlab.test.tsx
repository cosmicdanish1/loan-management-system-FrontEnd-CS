import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi } from 'vitest';
import DepositLoanSlab from '../../../../service/Administration/DepositLoanSlab/page/DepositLoanSlab';
import * as depositSlabHook from '../../../../service/Administration/DepositLoanSlab/hook/useDepositSlab';

// Mock the X icon from lucide-react
vi.mock('lucide-react', () => ({
  X: () => <span data-testid="close-icon">×</span>,
}));

// Sample data for testing
const mockSlabDetails = [
  {
    srNo: 1,
    amountFrom: '1,000',
    amountUpTo: '50,000',
    periodFrom: '1',
    periodUpTo: '12',
    unit: 'Months',
    rate: '5.5',
    prematureRate: '4.0',
    applicableFrom: '01/01/2023',
    applicableUpTo: '31/12/2023',
  },
  {
    srNo: 2,
    amountFrom: '50,001',
    amountUpTo: '200,000',
    periodFrom: '13',
    periodUpTo: '36',
    unit: 'Months',
    rate: '6.5',
    prematureRate: '5.0',
    applicableFrom: '01/01/2023',
    applicableUpTo: '31/12/2023',
  },
];

const mockDepositTypeOptions = [
  { value: 'fixed', label: 'Fixed Deposit', isActive: true },
  { value: 'recurring', label: 'Recurring Deposit', isActive: false },
  { value: 'loan', label: 'Loan', isActive: false },
];

describe('DepositLoanSlab Component', () => {
  const mockOnClose = vi.fn();
  
  beforeEach(() => {
    // Mock the hook return value
    vi.spyOn(depositSlabHook, 'useDepositSlab').mockReturnValue({
      depositType: 'fixed',
      depositTypeOptions: mockDepositTypeOptions,
      filteredSlabDetails: mockSlabDetails,
      handleDepositTypeChange: vi.fn(),
      isLoading: false,
      error: null,
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  test('renders the component with initial props', () => {
    render(
      <DepositLoanSlab 
        onClose={mockOnClose} 
        initialDepositType="fixed"
        initialSlabDetails={mockSlabDetails}
      />
    );

    // Check if the component renders with the correct title
    expect(screen.getByText('Deposit/Loan Slab Details')).toBeInTheDocument();
    
    // Check if the close button is rendered
    expect(screen.getByTestId('close-icon')).toBeInTheDocument();
    
    // Check if deposit type tabs are rendered
    expect(screen.getByText('Fixed Deposit')).toBeInTheDocument();
    expect(screen.getByText('Recurring Deposit')).toBeInTheDocument();
    expect(screen.getByText('Loan')).toBeInTheDocument();
  });

  test('displays the correct table headers', () => {
    render(
      <DepositLoanSlab 
        onClose={mockOnClose} 
        initialDepositType="fixed"
      />
    );

    // Check main headers
    expect(screen.getByText('Sr.No.')).toBeInTheDocument();
    expect(screen.getByText('Amount')).toBeInTheDocument();
    expect(screen.getByText('Period')).toBeInTheDocument();
    expect(screen.getByText('Unit')).toBeInTheDocument();
    expect(screen.getByText('Rate')).toBeInTheDocument();
    expect(screen.getByText('Premature Rate')).toBeInTheDocument();
    expect(screen.getByText('Applicable')).toBeInTheDocument();
    
    // Check sub-headers
    expect(screen.getAllByText('From')).toHaveLength(3); // Amount, Period, and Applicable
    expect(screen.getAllByText('UpTo')).toHaveLength(2); // Amount and Period
  });

  test('displays slab details in the table', () => {
    render(
      <DepositLoanSlab 
        onClose={mockOnClose} 
        initialDepositType="fixed"
        initialSlabDetails={mockSlabDetails}
      />
    );

    // Check if the first row data is displayed correctly
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('1,000')).toBeInTheDocument();
    expect(screen.getByText('50,000')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('Months')).toBeInTheDocument();
    expect(screen.getByText('5.5')).toBeInTheDocument();
    expect(screen.getByText('4.0')).toBeInTheDocument();
    expect(screen.getByText('01/01/2023')).toBeInTheDocument();
    expect(screen.getByText('31/12/2023')).toBeInTheDocument();
  });

  test('calls onClose when close button is clicked', () => {
    render(
      <DepositLoanSlab 
        onClose={mockOnClose} 
        initialDepositType="fixed"
      />
    );

    const closeButton = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeButton);
    
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  test('handles deposit type change', () => {
    const mockHandleDepositTypeChange = vi.fn();
    
    vi.spyOn(depositSlabHook, 'useDepositSlab').mockReturnValue({
      depositType: 'fixed',
      depositTypeOptions: mockDepositTypeOptions,
      filteredSlabDetails: mockSlabDetails,
      handleDepositTypeChange: mockHandleDepositTypeChange,
      isLoading: false,
      error: null,
    });

    render(
      <DepositLoanSlab 
        onClose={mockOnClose} 
        initialDepositType="fixed"
      />
    );

    // Click on the Recurring Deposit tab
    const recurringDepositTab = screen.getByText('Recurring Deposit');
    fireEvent.click(recurringDepositTab);
    
    expect(mockHandleDepositTypeChange).toHaveBeenCalledWith('recurring');
  });

  test('displays loading state', () => {
    vi.spyOn(depositSlabHook, 'useDepositSlab').mockReturnValue({
      depositType: 'fixed',
      depositTypeOptions: mockDepositTypeOptions,
      filteredSlabDetails: [],
      handleDepositTypeChange: vi.fn(),
      isLoading: true,
      error: null,
    });

    render(
      <DepositLoanSlab 
        onClose={mockOnClose} 
        initialDepositType="fixed"
      />
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  test('displays error message when there is an error', () => {
    const errorMessage = 'Failed to load data';
    
    vi.spyOn(depositSlabHook, 'useDepositSlab').mockReturnValue({
      depositType: 'fixed',
      depositTypeOptions: mockDepositTypeOptions,
      filteredSlabDetails: [],
      handleDepositTypeChange: vi.fn(),
      isLoading: false,
      error: errorMessage,
    });

    render(
      <DepositLoanSlab 
        onClose={mockOnClose} 
        initialDepositType="fixed"
      />
    );

    expect(screen.getByText(`Error: ${errorMessage}`)).toBeInTheDocument();
  });
});
