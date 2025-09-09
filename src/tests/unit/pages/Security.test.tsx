import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import '@testing-library/jest-dom';
import Security from '../../../../service/Administration/Security/Security';

// Mock child components
vi.mock('../../../../service/Administration/Security/ChangePassword/page/ChangePassword', () => ({
  __esModule: true,
  default: () => <div>ChangePassword Component</div>,
}));

vi.mock('../../../../service/Administration/Security/CreateModifyUsers/page/CreateModifyUsers', () => ({
  __esModule: true,
  default: () => <div>CreateModifyUsers Component</div>,
}));

vi.mock('../../../../service/Administration/Security/LogoutUser/page/LogoutUser', () => ({
  __esModule: true,
  default: () => <div>LogoutUser Component</div>,
}));

vi.mock('../../../../service/Administration/Security/RoleManagement/page/RoleManagement', () => ({
  __esModule: true,
  default: () => <div>RoleManagement Component</div>,
}));

describe('Security Component', () => {
  const renderWithRouter = (initialRoute = '/security') => {
    return render(
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route path="/security" element={<Security />}>
            <Route index element={<div>Security Dashboard</div>} />
            <Route path="change-password" element={<div>ChangePassword Component</div>} />
            <Route path="create-modify-users" element={<div>CreateModifyUsers Component</div>} />
            <Route path="logout" element={<div>LogoutUser Component</div>} />
            <Route path="role-management" element={<div>RoleManagement Component</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
  };

  test('renders the security dashboard by default', () => {
    renderWithRouter();
    
    // Check if the dashboard is rendered
    expect(screen.getByText('Security Dashboard')).toBeInTheDocument();
    
    // Check if navigation links are present
    expect(screen.getByRole('link', { name: /change password/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /create/modify users/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /logout user/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /role management/i })).toBeInTheDocument();
  });

  test('navigates to change password page', () => {
    renderWithRouter('/security/change-password');
    
    // Check if the ChangePassword component is rendered
    expect(screen.getByText('ChangePassword Component')).toBeInTheDocument();
  });

  test('navigates to create/modify users page', () => {
    renderWithRouter('/security/create-modify-users');
    
    // Check if the CreateModifyUsers component is rendered
    expect(screen.getByText('CreateModifyUsers Component')).toBeInTheDocument();
  });

  test('navigates to logout user page', () => {
    renderWithRouter('/security/logout');
    
    // Check if the LogoutUser component is rendered
    expect(screen.getByText('LogoutUser Component')).toBeInTheDocument();
  });

  test('navigates to role management page', () => {
    renderWithRouter('/security/role-management');
    
    // Check if the RoleManagement component is rendered
    expect(screen.getByText('RoleManagement Component')).toBeInTheDocument();
  });

  test('highlights the active navigation link', () => {
    renderWithRouter('/security/role-management');
    
    // Check if the active link has the active class
    const roleManagementLink = screen.getByRole('link', { name: /role management/i });
    expect(roleManagementLink).toHaveClass('bg-blue-100');
    
    // Check if other links don't have the active class
    const changePasswordLink = screen.getByRole('link', { name: /change password/i });
    expect(changePasswordLink).not.toHaveClass('bg-blue-100');
  });

  test('matches snapshot', () => {
    const { container } = renderWithRouter();
    expect(container).toMatchSnapshot();
  });
});
