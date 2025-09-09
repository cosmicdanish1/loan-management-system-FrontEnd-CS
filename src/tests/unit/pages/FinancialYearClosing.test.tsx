import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi } from 'vitest';
import FinancialYearClosing, { CarryForwardBalances, useCarryForwardBalances } from '../../../../service/Administration/FinancialYear/FinancialYearClosing/page/FinancialYearClosing';

// Mock the lucide-react icons
vi.mock('lucide-react', () => ({
  X: () => <span data-testid="close-icon">×</span>,
  Folder: () => <span data-testid="folder-icon">📁</span>,
}));

describe('FinancialYearClosing Component', () => {
  describe('useCarryForwardBalances Hook', () => {
    test('initializes with default values', () => {
      const { result } = renderHook(() => 
        useCarryForwardBalances('01-Apr-2023', '31-Mar-2024')
      );

      expect(result.current.state.startDate).toBe('01-Apr-2023');
      expect(result.current.state.endDate).toBe('31-Mar-2024');
      expect(result.current.state.isProcessing).toBe(false);
      expect(result.current.state.isWindowOpen).toBe(false);
      expect(result.current.isValidRange).toBe(true);
    });

    test('validates date range correctly', () => {
      const { result, rerender } = renderHook(
        ({ start, end }) => useCarryForwardBalances(start, end),
        { initialProps: { start: '01-Apr-2023', end: '31-Mar-2024' } }
      );

      // Valid range
      expect(result.current.isValidRange).toBe(true);

      // Update to invalid range
      rerender({ start: '31-Mar-2024', end: '01-Apr-2023' });
      expect(result.current.isValidRange).toBe(false);
    });

    test('updates dates correctly', () => {
      const { result } = renderHook(() => 
        useCarryForwardBalances('01-Apr-2023', '31-Mar-2024')
      );

      act(() => {
        result.current.updateStartDate('01-Apr-2024');
      });
      expect(result.current.state.startDate).toBe('01-Apr-2024');

      act(() => {
        result.current.updateEndDate('31-Mar-2025');
      });
      expect(result.current.state.endDate).toBe('31-Mar-2025');
    });
  });

  describe('CarryForwardBalances Component', () => {
    const mockOnClose = vi.fn();
    const mockOnProcess = vi.fn().mockResolvedValue(undefined);

    beforeEach(() => {
      vi.clearAllMocks();
    });

    test('renders with default props', () => {
      render(
        <CarryForwardBalances 
          isOpen={true}
          onClose={mockOnClose}
          onProcess={mockOnProcess}
        />
      );

      // Check title and headers
      expect(screen.getByText('CARRY FORWARD BALANCES')).toBeInTheDocument();
      expect(screen.getByText('Carry Forward Balances')).toBeInTheDocument();
      
      // Check input fields
      expect(screen.getByDisplayValue('01-Apr-2024')).toBeInTheDocument();
      expect(screen.getByDisplayValue('31-Mar-2025')).toBeInTheDocument();
      
      // Check process button
      expect(screen.getByRole('button', { name: /process carry forward/i })).toBeInTheDocument();
    });

    test('calls onClose when close button is clicked', () => {
      render(
        <CarryForwardBalances 
          isOpen={true}
          onClose={mockOnClose}
          onProcess={mockOnProcess}
        />
      );

      const closeButton = screen.getByRole('button', { name: /close window/i });
      fireEvent.click(closeButton);
      
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    test('validates date range and disables button when invalid', () => {
      render(
        <CarryForwardBalances 
          isOpen={true}
          onClose={mockOnClose}
          onProcess={mockOnProcess}
          initialStartDate="31-Mar-2025"
          initialEndDate="01-Apr-2024"
        />
      );

      // Check validation message
      expect(screen.getByText(/please ensure start date is before end date/i)).toBeInTheDocument();
      
      // Check button is disabled
      const processButton = screen.getByRole('button', { name: /process carry forward/i });
      expect(processButton).toBeDisabled();
    });

    test('calls onProcess with correct date range when process button is clicked', async () => {
      render(
        <CarryForwardBalances 
          isOpen={true}
          onClose={mockOnClose}
          onProcess={mockOnProcess}
          initialStartDate="01-Apr-2024"
          initialEndDate="31-Mar-2025"
        />
      );

      const processButton = screen.getByRole('button', { name: /process carry forward/i });
      fireEvent.click(processButton);
      
      await waitFor(() => {
        expect(mockOnProcess).toHaveBeenCalledWith({
          startDate: '01-Apr-2024',
          endDate: '31-Mar-2025'
        });
      });
    });
  });

  describe('FinancialYearClosing Demo Component', () => {
    test('renders open button when window is closed', () => {
      render(<FinancialYearClosing />);
      
      const openButton = screen.getByRole('button', { name: /open carry forward balances/i });
      expect(openButton).toBeInTheDocument();
    });

    test('opens window when open button is clicked', () => {
      render(<FinancialYearClosing />);
      
      const openButton = screen.getByRole('button', { name: /open carry forward balances/i });
      fireEvent.click(openButton);
      
      expect(screen.getByText('CARRY FORWARD BALANCES')).toBeInTheDocument();
    });
  });
});

// Helper function to render hooks in tests
function renderHook(hook: any, options: any = {}) {
  const result = { current: null };
  function TestComponent() {
    result.current = hook(options.initialProps || {});
    return null;
  }
  render(<TestComponent />);
  return { result };
}

// Helper function to wrap state updates in act
function act(callback: () => void) {
  const { act: reactAct } = require('@testing-library/react');
  return reactAct(() => {
    callback();
  });
}
