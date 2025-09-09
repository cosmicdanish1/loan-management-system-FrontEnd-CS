import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi } from 'vitest';
import HeadAdditionModification, { IAccountingInterfaceProps } from '../../../../service/Administration/HeadAdditionModification/page/HeadAdditionModification';
import { AccountEntry, CompanyInfo } from '../../../../service/Administration/HeadAdditionModification/type/types';

// Mock the hooks
vi.mock('../../../../service/Administration/HeadAdditionModification/hook/seAccountEntries', () => ({
  useAccountEntries: vi.fn(),
  useAccountCalculations: vi.fn(),
}));

// Sample test data
const mockCompanyInfo: CompanyInfo = {
  name: 'Test Company',
  address: '123 Test St',
  sector: 'Test Sector',
  postOffice: 'Test PO',
  district: 'Test District',
  pincode: '123456',
};

const mockInitialEntries: AccountEntry[] = [
  {
    code: '1001',
    headName: 'Cash in Hand',
    opening: 1000,
    debit: 500,
    credit: 200,
    balance: 1300,
  },
  {
    code: '1002',
    headName: 'Bank Account',
    opening: 5000,
    debit: 1000,
    credit: 2000,
    balance: 4000,
  },
];

describe('HeadAdditionModification Component', () => {
  const mockAddEntry = vi.fn();
  const mockDeleteEntry = vi.fn();
  const mockModifyEntry = vi.fn();
  const mockSelectEntry = vi.fn();
  const mockClearEntries = vi.fn();
  const mockCalculateTotals = vi.fn();
  const mockCalculateBalance = vi.fn();

  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();

    // Setup default mock implementations
    mockCalculateTotals.mockImplementation((entries: AccountEntry[]) => ({
      totalDebit: entries.reduce((sum, entry) => sum + (entry.debit || 0), 0),
      totalCredit: entries.reduce((sum, entry) => sum + (entry.credit || 0), 0),
      totalBalance: entries.reduce((sum, entry) => sum + (entry.balance || 0), 0),
    }));

    mockCalculateBalance.mockImplementation((opening: number, debit: number, credit: number) => {
      return opening + debit - credit;
    });

    // Setup hook mocks
    vi.mocked(require('../../../../service/Administration/HeadAdditionModification/hook/seAccountEntries')).useAccountEntries
      .mockReturnValue({
        entries: [...mockInitialEntries],
        selectedEntry: null,
        isLoading: false,
        error: null,
        addEntry: mockAddEntry,
        deleteEntry: mockDeleteEntry,
        modifyEntry: mockModifyEntry,
        selectEntry: mockSelectEntry,
        clearEntries: mockClearEntries,
      });

    vi.mocked(require('../../../../service/Administration/HeadAdditionModification/hook/seAccountEntries')).useAccountCalculations
      .mockReturnValue({
        calculateTotals: mockCalculateTotals,
        calculateBalance: mockCalculateBalance,
      });
  });

  const renderComponent = (props: Partial<IAccountingInterfaceProps> = {}) => {
    const defaultProps: IAccountingInterfaceProps = {
      companyInfo: mockCompanyInfo,
      initialEntries: mockInitialEntries,
      onEntryAdd: vi.fn(),
      onEntryDelete: vi.fn(),
      onEntryModify: vi.fn(),
      readOnly: false,
      showDemoControls: true,
      ...props,
    };
    
    return render(<HeadAdditionModification {...defaultProps} />);
  };

  test('renders with default props', () => {
    renderComponent();
    
    // Check if company info is displayed
    expect(screen.getByText(mockCompanyInfo.name)).toBeInTheDocument();
    expect(screen.getByText(mockCompanyInfo.address)).toBeInTheDocument();
    
    // Check if table headers are present
    expect(screen.getByText('Code')).toBeInTheDocument();
    expect(screen.getByText('Head Name')).toBeInTheDocument();
    expect(screen.getByText('Opening')).toBeInTheDocument();
    expect(screen.getByText('Debit')).toBeInTheDocument();
    expect(screen.getByText('Credit')).toBeInTheDocument();
    expect(screen.getByText('Balance')).toBeInTheDocument();
    
    // Check if initial entries are displayed
    mockInitialEntries.forEach(entry => {
      expect(screen.getByText(entry.headName)).toBeInTheDocument();
      expect(screen.getByText(entry.opening.toString())).toBeInTheDocument();
    });
  });

  test('displays loading state', () => {
    vi.mocked(require('../../../../service/Administration/HeadAdditionModification/hook/seAccountEntries')).useAccountEntries
      .mockReturnValue({
        entries: [],
        selectedEntry: null,
        isLoading: true,
        error: null,
        addEntry: mockAddEntry,
        deleteEntry: mockDeleteEntry,
        modifyEntry: mockModifyEntry,
        selectEntry: mockSelectEntry,
        clearEntries: mockClearEntries,
      });

    renderComponent();
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  test('displays error message when there is an error', () => {
    const errorMessage = 'Failed to load data';
    vi.mocked(require('../../../../service/Administration/HeadAdditionModification/hook/seAccountEntries')).useAccountEntries
      .mockReturnValue({
        entries: [],
        selectedEntry: null,
        isLoading: false,
        error: errorMessage,
        addEntry: mockAddEntry,
        deleteEntry: mockDeleteEntry,
        modifyEntry: mockModifyEntry,
        selectEntry: mockSelectEntry,
        clearEntries: mockClearEntries,
      });

    renderComponent();
    expect(screen.getByText(`Error: ${errorMessage}`)).toBeInTheDocument();
  });

  test('adds a new entry when form is submitted', async () => {
    renderComponent();
    
    // Fill out the form
    fireEvent.change(screen.getByLabelText(/code/i), { target: { value: '1003' } });
    fireEvent.change(screen.getByLabelText(/head name/i), { target: { value: 'Test Account' } });
    fireEvent.change(screen.getByLabelText(/opening/i), { target: { value: '2000' } });
    fireEvent.change(screen.getByLabelText(/debit/i), { target: { value: '500' } });
    fireEvent.change(screen.getByLabelText(/credit/i), { target: { value: '200' } });
    
    // Submit the form
    fireEvent.click(screen.getByRole('button', { name: /add entry/i }));
    
    // Check if addEntry was called with the correct data
    await waitFor(() => {
      expect(mockAddEntry).toHaveBeenCalledWith({
        code: '1003',
        headName: 'Test Account',
        opening: 2000,
        debit: 500,
        credit: 200,
        balance: 2300, // 2000 + 500 - 200
      });
    });
  });

  test('deletes an entry when delete button is clicked', () => {
    renderComponent();
    
    // Click the delete button for the first entry
    const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
    fireEvent.click(deleteButtons[0]);
    
    // Check if deleteEntry was called with the correct index
    expect(mockDeleteEntry).toHaveBeenCalledWith(0);
  });

  test('selects an entry when clicked', () => {
    renderComponent();
    
    // Click on the first entry row
    const firstEntryRow = screen.getByText(mockInitialEntries[0].headName).closest('tr');
    if (firstEntryRow) {
      fireEvent.click(firstEntryRow);
      expect(mockSelectEntry).toHaveBeenCalledWith(mockInitialEntries[0]);
    } else {
      throw new Error('First entry row not found');
    }
  });

  test('calculates and displays correct totals', () => {
    renderComponent();
    
    // Check if totals are calculated and displayed correctly
    const totalDebit = mockInitialEntries.reduce((sum, entry) => sum + (entry.debit || 0), 0);
    const totalCredit = mockInitialEntries.reduce((sum, entry) => sum + (entry.credit || 0), 0);
    const totalBalance = mockInitialEntries.reduce((sum, entry) => sum + (entry.balance || 0), 0);
    
    expect(screen.getByText(totalDebit.toString())).toBeInTheDocument();
    expect(screen.getByText(totalCredit.toString())).toBeInTheDocument();
    expect(screen.getByText(totalBalance.toString())).toBeInTheDocument();
  });

  test('disables form controls in read-only mode', () => {
    renderComponent({ readOnly: true });
    
    // Check if form controls are disabled
    expect(screen.getByLabelText(/code/i)).toBeDisabled();
    expect(screen.getByLabelText(/head name/i)).toBeDisabled();
    expect(screen.getByLabelText(/opening/i)).toBeDisabled();
    expect(screen.getByLabelText(/debit/i)).toBeDisabled();
    expect(screen.getByLabelText(/credit/i)).toBeDisabled();
    expect(screen.getByRole('button', { name: /add entry/i })).toBeDisabled();
    
    // Check if delete buttons are not present
    const deleteButtons = screen.queryAllByRole('button', { name: /delete/i });
    expect(deleteButtons).toHaveLength(0);
  });
});
