// src/tests/unit/pages/JournalTransferVoucher.test.tsx
import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi } from 'vitest';
import JournalTransferVoucher from '../../../../service/Reports/Monthly/PrintVouchers/JournalTransferVoucher/page/JournalTransferVoucher';
import useVoucher from '../../../../service/Reports/Monthly/PrintVouchers/JournalTransferVoucher/hooks/useVoucher';

// Mock the useVoucher hook
vi.mock('../../../../service/Reports/Monthly/PrintVouchers/JournalTransferVoucher/hooks/useVoucher');

describe('JournalTransferVoucher Component', () => {
  const mockAddEntry = vi.fn();
  const mockRemoveEntry = vi.fn();
  const mockUpdateEntry = vi.fn();
  const mockHandleInputChange = vi.fn();
  const mockHandleSubmit = vi.fn();
  const mockHandlePrint = vi.fn();
  const mockResetForm = vi.fn();

  const mockEntries = [
    {
      id: '1',
      accountHead: 'Cash Account',
      particulars: 'Test Particulars',
      debit: 1000,
      credit: 0,
    },
    {
      id: '2',
      accountHead: 'Bank Account',
      particulars: 'Test Particulars',
      debit: 0,
      credit: 1000,
    },
  ];

  const defaultState = {
    date: '2025-09-09',
    voucherNo: 'JV-001',
    narration: 'Test Narration',
    isLoading: false,
  };

  const mockError = '';

  beforeEach(() => {
    vi.clearAllMocks();
    
    (useVoucher as jest.Mock).mockReturnValue({
      state: defaultState,
      entries: mockEntries,
      error: mockError,
      addEntry: mockAddEntry,
      removeEntry: mockRemoveEntry,
      updateEntry: mockUpdateEntry,
      handleInputChange: mockHandleInputChange,
      handleSubmit: mockHandleSubmit,
      handlePrint: mockHandlePrint,
      resetForm: mockResetForm,
    });
  });

  test('renders the component with title', () => {
    render(<JournalTransferVoucher />);
    expect(screen.getByText('Search Transfer Voucher')).toBeInTheDocument();
  });

  test('displays date input with default value', () => {
    render(<JournalTransferVoucher />);
    const dateInput = screen.getByLabelText('Date');
    expect(dateInput).toHaveValue('2025-09-09');
  });

  test('displays voucher number input', () => {
    render(<JournalTransferVoucher />);
    const voucherNoInput = screen.getByLabelText('Voucher No.');
    expect(voucherNoInput).toHaveValue('JV-001');
  });

  test('displays narration input', () => {
    render(<JournalTransferVoucher />);
    const narrationInput = screen.getByLabelText('Narration');
    expect(narrationInput).toHaveValue('Test Narration');
  });

  test('displays voucher entries', () => {
    render(<JournalTransferVoucher />);
    const entryRows = screen.getAllByRole('row').slice(1); // Skip header row
    expect(entryRows).toHaveLength(2);
  });

  test('calls addEntry when Add Row button is clicked', () => {
    render(<JournalTransferVoucher />);
    const addButton = screen.getByRole('button', { name: /add row/i });
    fireEvent.click(addButton);
    expect(mockAddEntry).toHaveBeenCalledTimes(1);
  });

  test('calls removeEntry when delete button is clicked', () => {
    render(<JournalTransferVoucher />);
    const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
    fireEvent.click(deleteButtons[0]);
    expect(mockRemoveEntry).toHaveBeenCalledWith('1');
  });

  test('calls updateEntry when an entry field is changed', () => {
    render(<JournalTransferVoucher />);
    const accountHeadInputs = screen.getAllByRole('textbox', { name: /account head/i });
    fireEvent.change(accountHeadInputs[0], { target: { value: 'New Account' } });
    
    expect(mockUpdateEntry).toHaveBeenCalledWith('1', {
      accountHead: 'New Account',
      particulars: 'Test Particulars',
      debit: 1000,
      credit: 0,
    });
  });

  test('calls handleSubmit when Save button is clicked', () => {
    render(<JournalTransferVoucher />);
    const saveButton = screen.getByRole('button', { name: /save/i });
    fireEvent.click(saveButton);
    expect(mockHandleSubmit).toHaveBeenCalledTimes(1);
  });

  test('calls handlePrint when Print button is clicked', () => {
    render(<JournalTransferVoucher />);
    const printButton = screen.getByRole('button', { name: /print/i });
    fireEvent.click(printButton);
    expect(mockHandlePrint).toHaveBeenCalledTimes(1);
  });

  test('calls resetForm when Reset button is clicked', () => {
    render(<JournalTransferVoucher />);
    const resetButton = screen.getByRole('button', { name: /reset/i });
    fireEvent.click(resetButton);
    expect(mockResetForm).toHaveBeenCalledTimes(1);
  });

  test('displays error message when there is an error', () => {
    const errorMessage = 'Failed to save voucher';
    (useVoucher as jest.Mock).mockReturnValueOnce({
      ...useVoucher(),
      error: errorMessage,
    });
    
    render(<JournalTransferVoucher />);
    expect(screen.getByText(errorMessage)).toBeInTheDocument();
  });

  test('disables buttons when loading', () => {
    (useVoucher as jest.Mock).mockReturnValueOnce({
      ...useVoucher(),
      state: { ...defaultState, isLoading: true },
    });
    
    render(<JournalTransferVoucher />);
    
    const saveButton = screen.getByRole('button', { name: /save/i });
    const printButton = screen.getByRole('button', { name: /print/i });
    const resetButton = screen.getByRole('button', { name: /reset/i });
    
    expect(saveButton).toBeDisabled();
    expect(printButton).toBeDisabled();
    expect(resetButton).toBeDisabled();
  });

  test('matches snapshot', () => {
    const { container } = render(<JournalTransferVoucher />);
    expect(container).toMatchSnapshot();
  });
});