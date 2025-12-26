import { Save, X, Trash2, RefreshCw, Printer, Search, LogOut, Settings, type LucideIcon } from 'lucide-react';
import React from 'react';

// Function to open settings window
const openSettingsWindow = () => {
  if (window.electronAPI) {
    // Use Electron's IPC in production
    window.electronAPI.openSettingsWindow();
  } else {
    // Fallback for development
    console.log('Opening settings in development mode...');
    const width = 800;
    const height = 600;
    const left = (window.screen.width - width) / 2;
    const top = (window.screen.height - height) / 4;
    
    window.open(
      '/settings', 
      'Settings', 
      `width=${width},height=${height},top=${top},left=${left},resizable=yes`
    );
  }
};

interface SubNavbarProps {
  onSave?: () => void;
  onCancel?: () => void;
  onDelete?: () => void;
  onRefresh?: () => void;
  onPrint?: () => void;
  onFind?: () => void;
  onExit?: () => void;
  onSettings?: () => void;
}

interface NavItem {
  icon: LucideIcon;
  label: string;
  onClick: (() => void) | undefined;
}

const SubNavbar: React.FC<SubNavbarProps> = ({ 
  onSave, 
  onCancel, 
  onDelete, 
  onRefresh, 
  onPrint, 
  onFind, 
  onExit,
  onSettings = openSettingsWindow // Default to our openSettingsWindow function
}) => {
  const navItems: NavItem[] = [
    { icon: Save, label: 'Save', onClick: onSave },
    { icon: X, label: 'Cancel', onClick: onCancel },
    { icon: Trash2, label: 'Delete', onClick: onDelete },
    { icon: RefreshCw, label: 'Refresh', onClick: onRefresh },
    { icon: Printer, label: 'Print', onClick: onPrint },
    { icon: Search, label: 'Find', onClick: onFind },
    { icon: LogOut, label: 'Exit', onClick: onExit },
    { icon: Settings, label: 'Settings', onClick: onSettings }
  ].map(item => ({
    ...item,
    onClick: item.onClick || (() => {})  
  }));

  return (
    <div className=" border-b px-4 py-2 shadow-md">
      <div className="flex items-center space-x-1">
        {navItems.map((item, index) => {
          const IconComponent = item.icon;
          return (
            <button
              key={index}
              onClick={item.onClick}
              type="button"
              className={`flex items-center space-x-2 px-3 py-2 text-sm rounded transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 ${
                item.onClick 
                  ? 'text-gray-700 hover:bg-gray-200 hover:text-gray-900 cursor-pointer' 
                  : 'text-gray-400 cursor-not-allowed'
              }`}
            >
              <IconComponent size={16} />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default SubNavbar;
