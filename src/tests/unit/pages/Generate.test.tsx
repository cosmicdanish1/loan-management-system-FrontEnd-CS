// src/tests/unit/pages/Generate.test.tsx
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi } from 'vitest';
import { ChevronDown } from 'lucide-react';
import Generate from '../../../../service/Transaction/Demand&RecoveryList/Generate/page/Generate';

// Mock the ChevronDown icon
vi.mock('lucide-react', () => ({
  ChevronDown: ({ className }: { className?: string }) => (
    <div className={className}>▼</div>
  ),
}));

describe('Generate Component', () => {
  // Mock data
  const mockOptions = {
    months: ['JAN', 'FEB', 'MAR'],
    years: ['2024', '2025', '2026'],
    divisions: ['Division 1', 'Division 2'],
    destinations: ['Destination 1', 'Destination 2'],
  };

  const mockFormData = {
    month: 'AUG',
    year: '2025',
    divisionRO: 'Division 1',
    from: 'Start Point',
    to: 'Destination 1',
  };

  const mockUpdateField = vi.fn();
  const mockToggleDropdown = vi.fn();
  const mockHandleGenerate = vi.fn();
  const mockHandleReset = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Mock the custom hook
    vi.mock('../../../../service/Transaction/Demand&RecoveryList/Generate/page/Generate', () => {
      return {
        __esModule: true,
        default: vi.fn().mockImplementation(() => ({
          state: {
            formData: mockFormData,
            dropdowns: {
              month: false,
              year: false,
              divisionRO: false,
              to: false,
            },
          },
          options: mockOptions,
          updateField: mockUpdateField,
          toggleDropdown: mockToggleDropdown,
          handleGenerate: mockHandleGenerate,
          handleReset: mockHandleReset,
        })),
      };
    });
  });

  test('renders the component with title', () => {
    render(<Generate />);
    expect(screen.getByText('Demand Generation')).toBeInTheDocument();
  });

  test('displays form fields with default values', () => {
    render(<Generate />);
    
    // Check default values
    expect(screen.getByDisplayValue('AUG')).toBeInTheDocument();
    expect(screen.getByDisplayValue('2025')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Division 1')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Start Point')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Destination 1')).toBeInTheDocument();
  });

  test('calls updateField when form fields are changed', () => {
    render(<Generate />);
    
    // Test month change
    const monthInput = screen.getByDisplayValue('AUG');
    fireEvent.change(monthInput, { target: { value: 'SEP' } });
    expect(mockUpdateField).toHaveBeenCalledWith('month', 'SEP');
    
    // Test year change
    const yearInput = screen.getByDisplayValue('2025');
    fireEvent.change(yearInput, { target: { value: '2026' } });
    expect(mockUpdateField).toHaveBeenCalledWith('year', '2026');
  });

  test('calls handleGenerate when Generate button is clicked', () => {
    render(<Generate />);
    const generateButton = screen.getByRole('button', { name: /generate/i });
    fireEvent.click(generateButton);
    expect(mockHandleGenerate).toHaveBeenCalledTimes(1);
  });

  test('calls handleReset when Reset button is clicked', () => {
    render(<Generate />);
    const resetButton = screen.getByRole('button', { name: /reset/i });
    fireEvent.click(resetButton);
    expect(mockHandleReset).toHaveBeenCalledTimes(1);
  });

  test('disables Generate button when required fields are missing', () => {
    // Mock empty form data
    vi.mocked(Generate).mockImplementationOnce(() => ({
      state: {
        formData: {
          ...mockFormData,
          month: '',
          divisionRO: '',
        },
        dropdowns: {
          month: false,
          year: false,
          divisionRO: false,
          to: false,
        },
      },
      options: mockOptions,
      updateField: mockUpdateField,
      toggleDropdown: mockToggleDropdown,
      handleGenerate: mockHandleGenerate,
      handleReset: mockHandleReset,
    }));

    render(<Generate />);
    const generateButton = screen.getByRole('button', { name: /generate/i });
    expect(generateButton).toBeDisabled();
  });

  test('matches snapshot', () => {
    const { container } = render(<Generate />);
    expect(container).toMatchSnapshot();
  });
});