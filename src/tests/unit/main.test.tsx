import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { createRoot } from 'react-dom/client';
import { StyleProvider } from '@ant-design/cssinjs';
import { StrictMode } from 'react';
import App from '../../renderer/App';

// Mock ReactDOM.createRoot
vi.mock('react-dom/client', () => ({
  createRoot: vi.fn().mockImplementation(() => ({
    render: vi.fn(),
  })),
}));

// Mock App component
vi.mock('../../renderer/App', () => ({
  __esModule: true,
  default: () => <div data-testid="app">Mock App</div>,
}));

describe('main', () => {
  const originalConsoleError = console.error;
  
  beforeAll(() => {
    // Mock console.error to avoid React 18 act() warnings
    console.error = vi.fn();
  });
  
  afterAll(() => {
    // Restore console.error
    console.error = originalConsoleError;
    vi.restoreAllMocks();
  });
  
  test('renders App inside StrictMode and StyleProvider', async () => {
    // Import the main file to execute it
    await import('../../renderer/main');
    
    // Verify createRoot was called with the correct container
    expect(createRoot).toHaveBeenCalledWith(expect.any(HTMLElement));
    
    // Get the render function passed to createRoot
    const mockCreateRoot = vi.mocked(createRoot);
    expect(mockCreateRoot.mock.results[0]?.value).toBeDefined();
    const rootInstance = mockCreateRoot.mock.results[0]!.value;
    
    expect(rootInstance.render).toHaveBeenCalled();
    const renderCall = rootInstance.render.mock.calls[0]?.[0];
    expect(renderCall).toBeDefined();
    
    // Render the component to inspect its structure
    render(renderCall);
    
    // Check if StrictMode is used by checking the component type
    expect(renderCall.type).toBe(StrictMode);
    
    // Get the StyleProvider component inside StrictMode
    const styleProvider = renderCall.props.children;
    expect(styleProvider.type).toBe(StyleProvider);
    
    // Check if App is rendered inside StyleProvider
    expect(styleProvider.props.children.type).toBe(App);
    
    // Verify the rendered output
    expect(screen.getByTestId('app')).toBeInTheDocument();
  });
});
