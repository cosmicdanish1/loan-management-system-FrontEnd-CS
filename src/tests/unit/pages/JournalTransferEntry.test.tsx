// src/tests/unit/pages/JournalTransferEntry.test.tsx
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi } from 'vitest';
import JournalTransferEntry from '../../../../service/Transaction/JournalTransferEntry/page/JournalTransferEntry';
import useJournalEntry from '../../../../service/Transaction/JournalTransferEntry/hooks/useJournalEntry';

// Mock the useJournalEntry hook
vi.mock('../../../../service/Transaction/JournalTransferEntry/hooks/useJournalEntry');

describe('JournalTransferEntry Component', () => {
  // Mock data
  const defaultFormData = {
    voucherNo: 'JV-001',
    transferType: 'journal',
    narration: 'Test Journal Entry',
    chequeNo: '',
    rows: [
      {
        id: '1',
        accountHead: 'Cash Account',
        drAmount: '1000',
        crAmount: '',
        narration: 'Test row 1',
      },
      {
        id: '2',
        accountHead: 'Bank Account',
        drAmount: '',
        crAmount: '1000',
        narration: 'Test row 2',
      },
    ],
  };

  const mockErrors = {
    voucherNo: '',
    rows: [],
  };

  const mockActions = {
    updateField: vi.fn(),
    updateRow: vi.fn(),
    addRow: vi.fn(),
    removeRow: vi.fn(),
    resetForm: vi.fn(),
    handleSubmit: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useJournalEntry as jest.Mock).mockReturnValue({
      formData: defaultFormData,
      errors: mockErrors,
      ...mockActions,
    });
  });

  test('renders the component with title', () => {
    render(<JournalTransferEntry />);
    expect(screen.getByText('Journal / Transfer Entry')).toBeInTheDocument();
  });

  test('displays form fields with default values', () => {
    render(<JournalTransferEntry />);
    
    // Check form fields
    expect(screen.getByDisplayValue('JV-001')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Test Journal Entry')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Cash Account')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Bank Account')).toBeInTheDocument();
  });

  test('calls updateField when form fields are changed', () => {
    render(<JournalTransferEntry />);
    
    // Test voucher number change
    const voucherInput = screen.getByDisplayValue('JV-001');
    fireEvent.change(voucherInput, { target: { value: 'JV-002' } });
    expect(mockActions.updateField).toHaveBeenCalledWith('voucherNo', 'JV-002');
  });

  test('calls updateRow when row fields are changed', () => {
    render(<JournalTransferEntry />);
    
    // Test account head change
    const accountInput = screen.getByDisplayValue('Cash Account');
    fireEvent.change(accountInput, { target: { value: 'Petty Cash' } });
    
    expect(mockActions.updateRow).toHaveBeenCalledWith('1', 'accountHead', 'Petty Cash');
  });

  test('calls addRow when Add Row button is clicked', () => {
    render(<JournalTransferEntry />);
    const addButton = screen.getByRole('button', { name: /add row/i });
    fireEvent.click(addButton);
    expect(mockActions.addRow).toHaveBeenCalledTimes(1);
  });

  test('calls removeRow when delete button is clicked', () => {
    render(<JournalTransferEntry />);
    const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
    fireEvent.click(deleteButtons[0]);
    expect(mockActions.removeRow).toHaveBeenCalledWith('1');
  });

  test('calls resetForm when Reset button is clicked', () => {
    render(<JournalTransferEntry />);
    const resetButton = screen.getByRole('button', { name: /reset/i });
    fireEvent.click(resetButton);
    expect(mockActions.resetForm).toHaveBeenCalledTimes(1);
  });

  test('calls handleSubmit when Save button is clicked', () => {
    render(<JournalTransferEntry />);
    const saveButton = screen.getByRole('button', { name: /save/i });
    fireEvent.click(saveButton);
    expect(mockActions.handleSubmit).toHaveBeenCalledTimes(1);
  });

  test('shows validation errors', () => {
    // Mock with errors
    (useJournalEntry as jest.Mock).mockReturnValueOnce({
      formData: defaultFormData,
      errors: {
        voucherNo: 'Voucher number is required',
        rows: [
          { id: '1', accountHead: 'Account head is required' },
          { id: '2', drAmount: 'Either debit or credit amount is required' },
        ],
      },
      ...mockActions,
    });

    render(<JournalTransferEntry />);
    
    // Check if error messages are displayed
    expect(screen.getByText('Voucher number is required')).toBeInTheDocument();
    expect(screen.getByText('Account head is required')).toBeInTheDocument();
    expect(screen.getByText('Either debit or credit amount is required')).toBeInTheDocument();
  });

  test('matches snapshot', () => {
    const { container } = render(<JournalTransferEntry />);
    expect(container).toMatchSnapshot();
  });
});