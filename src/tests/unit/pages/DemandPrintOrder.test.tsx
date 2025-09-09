import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi } from 'vitest';
import DemandPrintOrder from '../../../../service/Administration/DemandPrintOrder/page/DemandPrintOrder';
import * as demandPrintOrderHook from '../../../../service/Administration/DemandPrintOrder/hook/useDemandPrintOrder';

// Mock the MDLAmountDetails component
vi.mock('../../../../service/Administration/DemandPrintOrder/components/MDAmountDetails', () => ({
  __esModule: true,
  default: () => <div data-testid="md-amount-details">MD Amount Details</div>,
}));

// Mock the useDemandPrintOrder hook
const mockRows = [
  {
    headCode: 'A1002',
    headType: 'RLN',
    inttType: 'N',
    description: 'Regular Loan Account',
    mapColName: 'RLN_installment_amo',
    printOrder: 1,
  },
  {
    headCode: 'L1002',
    headType: 'MD',
    inttType: 'N',
    description: 'FAMILY RELIEF SCHEME',
    mapColName: 'MD_Amount',
    printOrder: 5,
  },
];

describe('DemandPrintOrder Component', () => {
  beforeEach(() => {
    // Mock the hook return value
    vi.spyOn(demandPrintOrderHook, 'useDemandPrintOrder').mockReturnValue({
      rows: mockRows,
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  test('renders the component with table headers', () => {
    render(<DemandPrintOrder />);
    
    // Check if the title is rendered
    expect(screen.getByText('Demand Print Order...')).toBeInTheDocument();
    
    // Check if table headers are rendered
    expect(screen.getByText('Head Code')).toBeInTheDocument();
    expect(screen.getByText('Head Type')).toBeInTheDocument();
    expect(screen.getByText('Intt Type')).toBeInTheDocument();
    expect(screen.getByText('Description')).toBeInTheDocument();
    expect(screen.getByText('Map Col Name')).toBeInTheDocument();
    expect(screen.getByText('PrintOrder')).toBeInTheDocument();
  });

  test('displays the correct number of rows', () => {
    render(<DemandPrintOrder />);
    
    // Check if all rows are rendered
    const tableRows = screen.getAllByRole('row');
    // +1 for the header row
    expect(tableRows).toHaveLength(mockRows.length + 1);
  });

  test('displays the correct data in the table', () => {
    render(<DemandPrintOrder />);
    
    // Check if the first row data is displayed correctly
    expect(screen.getByText('A1002')).toBeInTheDocument();
    expect(screen.getByText('Regular Loan Account')).toBeInTheDocument();
    expect(screen.getByText('RLN_installment_amo')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  test('renders MD_Amount as a clickable button', () => {
    render(<DemandPrintOrder />);
    
    // Check if MD_Amount is rendered as a button
    const mdButton = screen.getByText('MD_Amount');
    expect(mdButton).toBeInTheDocument();
    expect(mdButton.tagName).toBe('BUTTON');
  });

  test('opens MD Amount modal when MD_Amount button is clicked', () => {
    render(<DemandPrintOrder />);
    
    // Click the MD_Amount button
    const mdButton = screen.getByText('MD_Amount');
    fireEvent.click(mdButton);
    
    // Check if the modal is opened with the correct head code
    expect(screen.getByText('MD Amount Details - L1002')).toBeInTheDocument();
    expect(screen.getByTestId('md-amount-details')).toBeInTheDocument();
  });

  test('closes MD Amount modal when close button is clicked', () => {
    render(<DemandPrintOrder />);
    
    // Open the modal
    const mdButton = screen.getByText('MD_Amount');
    fireEvent.click(mdButton);
    
    // Close the modal
    const closeButton = screen.getByLabelText('Close');
    fireEvent.click(closeButton);
    
    // Check if the modal is closed
    expect(screen.queryByText('MD Amount Details - L1002')).not.toBeInTheDocument();
  });

  test('does not render MD Amount modal by default', () => {
    render(<DemandPrintOrder />);
    
    // Check if the modal is not rendered initially
    expect(screen.queryByText('MD Amount Details')).not.toBeInTheDocument();
  });
});
