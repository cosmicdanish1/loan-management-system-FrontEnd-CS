import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi } from 'vitest';
import RoleManagement from '../../../../service/Administration/Security/RoleManagement/page/RoleManagement';
import { useDefaultRights } from '../../../../service/Administration/Security/RoleManagement/hook/useDefaultRights';

// Mock the useDefaultRights hook
vi.mock('../../../../service/Administration/Security/RoleManagement/hook/useDefaultRights');

const mockUseDefaultRights = useDefaultRights as jest.MockedFunction<typeof useDefaultRights>;

describe('RoleManagement Component', () => {
  const mockMenuRights = [
    { id: '1', code: '1.1', description: 'Cash Book (Receipt-wise Rough)', isSelected: false, isEnabled: true },
    { id: '2', code: '1.2', description: 'Cash Book', isSelected: false, isEnabled: true },
    { id: '3', code: '1.3', description: 'Day Book', isSelected: false, isEnabled: true },
  ];

  const mockFunctions = {
    updateUserLevel: vi.fn(),
    toggleMenuRight: vi.fn(),
    toggleAllRights: vi.fn(),
    saveDefaultRights: vi.fn(),
    resetForm: vi.fn(),
    getSelectedRightsCount: vi.fn().mockReturnValue(0),
    getTotalRightsCount: vi.fn().mockReturnValue(mockMenuRights.length)
  };

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Reset the mock implementation
    mockUseDefaultRights.mockReturnValue({
      formData: {
        userLevel: '',
        menuRights: [...mockMenuRights]
      },
      selectedUserLevel: '',
      ...mockFunctions
    });
  });

  test('renders the component with title and user level selection', () => {
    render(<RoleManagement />);
    
    // Check if the main title is rendered
    expect(screen.getByText('DEFAULT RIGHTS FOR USERLEVEL')).toBeInTheDocument();
    
    // Check if user level selection is rendered
    expect(screen.getByLabelText('User Level')).toBeInTheDocument();
    
    // Check if the menu description section is rendered
    expect(screen.getByText('Menu Description')).toBeInTheDocument();
    
    // Check if action buttons are rendered
    expect(screen.getByRole('button', { name: /select all/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /deselect all/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /reset/i })).toBeInTheDocument();
  });

  test('displays the correct number of menu rights', () => {
    render(<RoleManagement />);
    
    // Check if all menu rights are rendered
    const menuItems = screen.getAllByRole('checkbox');
    expect(menuItems).toHaveLength(mockMenuRights.length);
    
    // Check if each menu item has the correct description
    mockMenuRights.forEach(menuItem => {
      expect(screen.getByText(menuItem.description)).toBeInTheDocument();
    });
  });

  test('allows selecting a user level', () => {
    render(<RoleManagement />);
    
    const userLevelSelect = screen.getByLabelText('User Level');
    fireEvent.change(userLevelSelect, { target: { value: 'admin' } });
    
    expect(mockFunctions.updateUserLevel).toHaveBeenCalledWith('admin');
  });

  test('toggles menu rights when clicked', () => {
    render(<RoleManagement />);
    
    // Click on the first menu item
    const firstMenuItem = screen.getByText(mockMenuRights[0].description);
    fireEvent.click(firstMenuItem);
    
    expect(mockFunctions.toggleMenuRight).toHaveBeenCalledWith('1');
  });

  test('allows selecting all menu rights', () => {
    render(<RoleManagement />);
    
    const selectAllButton = screen.getByRole('button', { name: /select all/i });
    fireEvent.click(selectAllButton);
    
    expect(mockFunctions.toggleAllRights).toHaveBeenCalledWith(true);
  });

  test('allows deselecting all menu rights', () => {
    render(<RoleManagement />);
    
    const deselectAllButton = screen.getByRole('button', { name: /deselect all/i });
    fireEvent.click(deselectAllButton);
    
    expect(mockFunctions.toggleAllRights).toHaveBeenCalledWith(false);
  });

  test('shows selected count in the header', () => {
    // Mock getSelectedRightsCount to return 2
    mockUseDefaultRights.mockReturnValueOnce({
      formData: {
        userLevel: 'admin',
        menuRights: mockMenuRights.map((item, index) => ({
          ...item,
          isSelected: index < 2 // First two items selected
        }))
      },
      selectedUserLevel: 'admin',
      ...mockFunctions,
      getSelectedRightsCount: vi.fn().mockReturnValue(2)
    });
    
    render(<RoleManagement />);
    
    // Check if the selected count is displayed correctly
    expect(screen.getByText('2 of 3 selected')).toBeInTheDocument();
  });

  test('calls save function when save button is clicked', () => {
    // Mock selected user level
    mockUseDefaultRights.mockReturnValueOnce({
      formData: {
        userLevel: 'admin',
        menuRights: mockMenuRights
      },
      selectedUserLevel: 'admin',
      ...mockFunctions
    });
    
    render(<RoleManagement />);
    
    // Click the save button
    const saveButton = screen.getByRole('button', { name: /save/i });
    fireEvent.click(saveButton);
    
    // Check if saveDefaultRights was called
    expect(mockFunctions.saveDefaultRights).toHaveBeenCalled();
  });

  test('shows alert when saving without selecting a user level', () => {
    // Mock window.alert
    const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {});
    
    render(<RoleManagement />);
    
    // Click the save button without selecting a user level
    const saveButton = screen.getByRole('button', { name: /save/i });
    fireEvent.click(saveButton);
    
    // Check if alert was shown
    expect(alertMock).toHaveBeenCalledWith('Please select a user level first.');
    
    // Clean up
    alertMock.mockRestore();
  });

  test('calls reset function when reset button is clicked', () => {
    render(<RoleManagement />);
    
    // Click the reset button
    const resetButton = screen.getByRole('button', { name: /reset/i });
    fireEvent.click(resetButton);
    
    // Check if resetForm was called
    expect(mockFunctions.resetForm).toHaveBeenCalled();
  });

  test('matches snapshot', () => {
    const { container } = render(<RoleManagement />);
    expect(container).toMatchSnapshot();
  });
});
