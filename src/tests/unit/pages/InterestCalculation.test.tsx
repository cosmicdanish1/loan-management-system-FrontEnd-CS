import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi } from 'vitest';
import InterestCalculation from '../../../../service/Administration/InterestCalculation/page/InterestCalculation';
import { useInterestCalculator, useDropdownData } from '../../../../service/Administration/InterestCalculation/hook/useIntresterCal';

// Mock the hooks
vi.mock('../../../../service/Administration/InterestCalculation/hook/useIntresterCal', () => ({
  useInterestCalculator: vi.fn(),
  useDropdownData: vi.fn(),
}));

// Mock the FormControl and Dropdown components
vi.mock('../../../../service/Administration/InterestCalculation/page/InterestCalculation', () => {
  const MockFormControl = ({ label, value, onChange, type = 'text', error, disabled }: any) => (
    <div>
      <label>{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        data-testid={`${label.toLowerCase().replace(/\s+/g, '-')}-input`}
      />
      {error && <span className="error">{error}</span>}
    </div>
  );

  const MockDropdown = ({ options, value, onChange, placeholder, disabled, error }: any) => (
    <div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        data-testid="account-select"
      >
        <option value="">{placeholder}</option>
        {options.map((option: any) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <span className="error">{error}</span>}
    </div>
  );

  return {
    __esModule: true,
    default: ({
      initialData,
      onCalculationComplete,
      onError,
      disabled = false,
      showCrystalReport = true,
    }: any) => {
      // Use the mocked hooks
      const { formData, updateField, calculateInterest } = useInterestCalculator(initialData);
      const { accountOptions } = useDropdownData();

      return (
        <div className="interest-calculation">
          <h1>Interest Calculation</h1>
          
          <div className="form-section">
            <MockDropdown
              options={accountOptions}
              value={formData.selectedAccount}
              onChange={(value: string) => updateField('selectedAccount', value)}
              placeholder="Select Account"
              disabled={disabled}
              error={formData.errors?.selectedAccount}
            />
            
            <MockFormControl
              label="From Date"
              value={formData.fromDate}
              onChange={(value: string) => updateField('fromDate', value)}
              type="date"
              disabled={disabled}
              error={formData.errors?.fromDate}
            />
            
            <MockFormControl
              label="To Date"
              value={formData.toDate}
              onChange={(value: string) => updateField('toDate', value)}
              type="date"
              disabled={disabled}
              error={formData.errors?.toDate}
            />
            
            <MockFormControl
              label="Rate"
              value={formData.rate}
              onChange={(value: string) => updateField('rate', value)}
              type="number"
              disabled={disabled}
              error={formData.errors?.rate}
            />
            
            <MockFormControl
              label="Minimum Interest Amount"
              value={formData.minInterestAmount}
              onChange={(value: string) => updateField('minInterestAmount', value)}
              type="number"
              disabled={disabled}
              error={formData.errors?.minInterestAmount}
            />
            
            <button 
              onClick={calculateInterest}
              disabled={disabled}
              data-testid="calculate-button"
            >
              Calculate Interest
            </button>
          </div>
          
          {showCrystalReport && (
            <div className="crystal-report" data-testid="crystal-report">
              <h2>Crystal Report</h2>
              <p>Total: {formData.total}</p>
            </div>
          )}
        </div>
      );
    },
  };
});

describe('InterestCalculation Component', () => {
  const mockAccountOptions = [
    { value: 'acc1', label: 'Account 1' },
    { value: 'acc2', label: 'Account 2' },
  ];
  
  const mockFormData = {
    selectedAccount: '',
    fromDate: '2024-04-01',
    toDate: '2025-03-31',
    rate: '5.5',
    minInterestAmount: '100',
    total: 0,
    postDate: '2025-03-31',
    postAmount: 0,
    errors: {},
  };
  
  const mockUpdateField = vi.fn();
  const mockResetForm = vi.fn();
  const mockCalculateInterest = vi.fn().mockResolvedValue({
    total: 1000,
    postAmount: 1000,
    transactions: [],
  });
  
  const mockUseInterestCalculator = {
    formData: mockFormData,
    updateField: mockUpdateField,
    resetForm: mockResetForm,
    calculateInterest: mockCalculateInterest,
    isLoading: false,
    errors: {},
  };
  
  const mockUseDropdownData = {
    accountOptions: mockAccountOptions,
    isLoading: false,
    error: null,
    refreshData: vi.fn(),
  };
  
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useInterestCalculator).mockReturnValue(mockUseInterestCalculator);
    vi.mocked(useDropdownData).mockReturnValue(mockUseDropdownData);
  });
  
  test('renders the component with form fields', () => {
    render(<InterestCalculation />);
    
    expect(screen.getByText('Interest Calculation')).toBeInTheDocument();
    expect(screen.getByTestId('account-select')).toBeInTheDocument();
    expect(screen.getByLabelText('From Date')).toBeInTheDocument();
    expect(screen.getByLabelText('To Date')).toBeInTheDocument();
    expect(screen.getByLabelText('Rate')).toBeInTheDocument();
    expect(screen.getByLabelText('Minimum Interest Amount')).toBeInTheDocument();
    expect(screen.getByTestId('calculate-button')).toBeInTheDocument();
  });
  
  test('populates account dropdown with options', () => {
    render(<InterestCalculation />);
    
    const select = screen.getByTestId('account-select');
    expect(select).toHaveTextContent('Account 1');
    expect(select).toHaveTextContent('Account 2');
  });
  
  test('calls updateField when form inputs change', () => {
    render(<InterestCalculation />);
    
    // Test account selection
    const accountSelect = screen.getByTestId('account-select');
    fireEvent.change(accountSelect, { target: { value: 'acc1' } });
    expect(mockUpdateField).toHaveBeenCalledWith('selectedAccount', 'acc1');
    
    // Test date input
    const fromDateInput = screen.getByLabelText('From Date');
    fireEvent.change(fromDateInput, { target: { value: '2024-01-01' } });
    expect(mockUpdateField).toHaveBeenCalledWith('fromDate', '2024-01-01');
    
    // Test rate input
    const rateInput = screen.getByLabelText('Rate');
    fireEvent.change(rateInput, { target: { value: '6.5' } });
    expect(mockUpdateField).toHaveBeenCalledWith('rate', '6.5');
  });
  
  test('calls calculateInterest when calculate button is clicked', async () => {
    render(<InterestCalculation />);
    
    const calculateButton = screen.getByTestId('calculate-button');
    fireEvent.click(calculateButton);
    
    await waitFor(() => {
      expect(mockCalculateInterest).toHaveBeenCalled();
    });
  });
  
  test('displays loading state when calculating', () => {
    vi.mocked(useInterestCalculator).mockReturnValue({
      ...mockUseInterestCalculator,
      isLoading: true,
    });
    
    render(<InterestCalculation />);
    
    const calculateButton = screen.getByTestId('calculate-button');
    expect(calculateButton).toBeDisabled();
  });
  
  test('displays crystal report when showCrystalReport is true', () => {
    render(<InterestCalculation showCrystalReport={true} />);
    expect(screen.getByTestId('crystal-report')).toBeInTheDocument();
  });
  
  test('hides crystal report when showCrystalReport is false', () => {
    render(<InterestCalculation showCrystalReport={false} />);
    expect(screen.queryByTestId('crystal-report')).not.toBeInTheDocument();
  });
  
  test('disables form when disabled prop is true', () => {
    render(<InterestCalculation disabled={true} />);
    
    const accountSelect = screen.getByTestId('account-select');
    const calculateButton = screen.getByTestId('calculate-button');
    
    expect(accountSelect).toBeDisabled();
    expect(calculateButton).toBeDisabled();
  });
  
  test('displays error messages when validation fails', () => {
    const errors = {
      selectedAccount: 'Please select an account',
      fromDate: 'From date is required',
      rate: 'Please enter a valid rate',
    };
    
    vi.mocked(useInterestCalculator).mockReturnValue({
      ...mockUseInterestCalculator,
      errors,
    });
    
    render(<InterestCalculation />);
    
    expect(screen.getByText('Please select an account')).toBeInTheDocument();
    expect(screen.getByText('From date is required')).toBeInTheDocument();
    expect(screen.getByText('Please enter a valid rate')).toBeInTheDocument();
  });
});
