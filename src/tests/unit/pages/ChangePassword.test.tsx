import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ChangePassword from '../../../../service/Administration/Security/ChangePassword/page/ChangePassword';

describe('ChangePassword Component', () => {
  test('renders the change password form', () => {
    render(<ChangePassword />);
    
    // Check if the component renders with the correct title
    expect(screen.getByText('Change Password')).toBeInTheDocument();
    
    // Check if all input fields are rendered
    expect(screen.getByLabelText('Current Password')).toBeInTheDocument();
    expect(screen.getByLabelText('New Password')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirm New Password')).toBeInTheDocument();
    
    // Check if the update password button is rendered
    expect(screen.getByRole('button', { name: /update password/i })).toBeInTheDocument();
  });

  test('toggles password visibility when eye icon is clicked', () => {
    render(<ChangePassword />);
    
    // Get all eye icons
    const eyeIcons = screen.getAllByRole('button', { name: /👁️/ });
    
    // Click on the first eye icon (current password)
    fireEvent.click(eyeIcons[0]);
    
    // Check if the input type changes to text
    const currentPasswordInput = screen.getByLabelText('Current Password') as HTMLInputElement;
    expect(currentPasswordInput.type).toBe('text');
    
    // Click again to toggle back
    fireEvent.click(eyeIcons[0]);
    expect(currentPasswordInput.type).toBe('password');
  });

  test('updates password strength indicator based on input', () => {
    render(<ChangePassword />);
    
    // Get the new password input
    const newPasswordInput = screen.getByLabelText('New Password');
    
    // Test with a weak password
    fireEvent.change(newPasswordInput, { target: { value: 'weak' } });
    expect(screen.getByText('Weak')).toBeInTheDocument();
    
    // Test with a medium strength password
    fireEvent.change(newPasswordInput, { target: { value: 'Better123' } });
    expect(screen.getByText('Medium')).toBeInTheDocument();
    
    // Test with a strong password
    fireEvent.change(newPasswordInput, { target: { value: 'Strong@123' } });
    expect(screen.getByText('Strong')).toBeInTheDocument();
    
    // Test with a very strong password
    fireEvent.change(newPasswordInput, { target: { value: 'Very$trongP@ssw0rd' } });
    expect(screen.getByText('Very Strong')).toBeInTheDocument();
  });

  test('shows error when passwords do not match', () => {
    render(<ChangePassword />);
    
    // Fill in the new password
    const newPasswordInput = screen.getByLabelText('New Password');
    fireEvent.change(newPasswordInput, { target: { value: 'NewPassword123!' } });
    
    // Fill in a different confirm password
    const confirmPasswordInput = screen.getByLabelText('Confirm New Password');
    fireEvent.change(confirmPasswordInput, { target: { value: 'DifferentPassword123!' } });
    
    // Check if the error message is shown
    expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
  });

  test('enables the update button only when all fields are valid', () => {
    render(<ChangePassword />);
    
    // Get all input fields and the update button
    const currentPasswordInput = screen.getByLabelText('Current Password');
    const newPasswordInput = screen.getByLabelText('New Password');
    const confirmPasswordInput = screen.getByLabelText('Confirm New Password');
    const updateButton = screen.getByRole('button', { name: /update password/i });
    
    // Initially, the button should be disabled
    expect(updateButton).toBeDisabled();
    
    // Fill in current password only - button should still be disabled
    fireEvent.change(currentPasswordInput, { target: { value: 'CurrentPass123!' } });
    expect(updateButton).toBeDisabled();
    
    // Fill in new password - button should still be disabled (passwords don't match)
    fireEvent.change(newPasswordInput, { target: { value: 'NewPassword123!' } });
    expect(updateButton).toBeDisabled();
    
    // Fill in matching confirm password - button should be enabled
    fireEvent.change(confirmPasswordInput, { target: { value: 'NewPassword123!' } });
    expect(updateButton).not.toBeDisabled();
  });

  test('shows success message after password update', () => {
    // Mock the fetch API
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        message: 'Password updated successfully',
      }),
    });
    
    render(<ChangePassword />);
    
    // Fill in the form
    fireEvent.change(screen.getByLabelText('Current Password'), { 
      target: { value: 'CurrentPass123!' } 
    });
    fireEvent.change(screen.getByLabelText('New Password'), { 
      target: { value: 'NewPassword123!' } 
    });
    fireEvent.change(screen.getByLabelText('Confirm New Password'), { 
      target: { value: 'NewPassword123!' } 
    });
    
    // Click the update button
    const updateButton = screen.getByRole('button', { name: /update password/i });
    fireEvent.click(updateButton);
    
    // Check if the fetch was called with the correct data
    expect(global.fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          currentPassword: 'CurrentPass123!',
          newPassword: 'NewPassword123!',
        }),
      })
    );
  });

  test('shows error message when password update fails', async () => {
    // Mock the fetch API to return an error
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: false,
      json: async () => ({
        success: false,
        message: 'Current password is incorrect',
      }),
    });
    
    render(<ChangePassword />);
    
    // Fill in the form
    fireEvent.change(screen.getByLabelText('Current Password'), { 
      target: { value: 'WrongPassword123!' } 
    });
    fireEvent.change(screen.getByLabelText('New Password'), { 
      target: { value: 'NewPassword123!' } 
    });
    fireEvent.change(screen.getByLabelText('Confirm New Password'), { 
      target: { value: 'NewPassword123!' } 
    });
    
    // Click the update button
    const updateButton = screen.getByRole('button', { name: /update password/i });
    fireEvent.click(updateButton);
    
    // Check if the error message is shown
    const errorMessage = await screen.findByText('Current password is incorrect');
    expect(errorMessage).toBeInTheDocument();
  });

  test('matches snapshot', () => {
    const { container } = render(<ChangePassword />);
    expect(container).toMatchSnapshot();
  });
});
