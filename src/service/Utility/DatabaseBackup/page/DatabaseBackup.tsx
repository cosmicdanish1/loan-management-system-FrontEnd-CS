import React, { useState, useEffect } from 'react';
import { X, HardDrive, Folder, FolderOpen, Database, Download, AlertCircle, RefreshCw } from 'lucide-react';
import { backupService } from '../api/backupService';
import CustomTitleBar from '../../../../components/navigation/CustomTitleBar';

interface FolderItem {
  name: string;
  type: 'folder' | 'file';
  path: string;
  children?: FolderItem[];
  isExpanded?: boolean;
}

interface DriveInfo {
  drive: string;
  label: string;
  type: string;
  available: boolean;
}

const DatabaseBackup: React.FC = () => {
  const [selectedDrive, setSelectedDrive] = useState('');
  const [selectedPath, setSelectedPath] = useState('');
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backupProgress, setBackupProgress] = useState(0);
  const [showModal, setShowModal] = useState(true);
  const [folderStructure, setFolderStructure] = useState<FolderItem[]>([]);
  const [drives, setDrives] = useState<DriveInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize component - load drives and default folder structure
  useEffect(() => {
    initializeComponent();
  }, []);

  const initializeComponent = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Check if Electron API is available
      if (window.electronAPI) {
        // Load available drives
        const availableDrives = await window.electronAPI.getDrives();
        setDrives(availableDrives);

        if (availableDrives.length > 0) {
          const defaultDrive = availableDrives[0];
          setSelectedDrive(`${defaultDrive.drive} [${defaultDrive.label}]`);

          // Load initial folder structure for the default drive
          await loadFolderStructure(defaultDrive.drive);

          // Set default path
          const defaultPath = `${defaultDrive.drive}\\`;
          setSelectedPath(defaultPath);
        }
      } else {
        // Fallback for non-Electron environment
        setError('File system access not available. Running in browser mode.');
        loadFallbackData();
      }
    } catch (err) {
      console.error('Failed to initialize:', err);
      setError('Failed to load system information');
      loadFallbackData();
    } finally {
      setIsLoading(false);
    }
  };

  const loadFallbackData = () => {
    // Fallback data for browser environment
    const fallbackDrives: DriveInfo[] = [
      { drive: 'C:', label: 'System', type: 'fixed', available: true },
      { drive: 'D:', label: 'Data', type: 'fixed', available: true }
    ];
    setDrives(fallbackDrives);
    setSelectedDrive('C: [System]');
    setSelectedPath('C:\\');

    const fallbackStructure: FolderItem[] = [
      {
        name: 'C:\\',
        type: 'folder',
        path: 'C:\\',
        isExpanded: true,
        children: [
          {
            name: 'Program Files',
            type: 'folder',
            path: 'C:\\Program Files',
            children: []
          },
          {
            name: 'Users',
            type: 'folder',
            path: 'C:\\Users',
            children: []
          }
        ]
      }
    ];
    setFolderStructure(fallbackStructure);
  };

  const loadFolderStructure = async (drivePath: string) => {
    if (!window.electronAPI) return;

    try {
      const folders = await window.electronAPI.getFolders(drivePath);
      setFolderStructure(folders);
    } catch (err) {
      console.error('Failed to load folders:', err);
      setError('Failed to load folder structure');
    }
  };

  const toggleFolder = async (path: string) => {
    const updateFolder = async (items: FolderItem[]): Promise<FolderItem[]> => {
      const updatedItems: FolderItem[] = [];

      for (const item of items) {
        if (item.path === path) {
          const updatedItem = { ...item, isExpanded: !item.isExpanded };

          // Load children if expanding and not already loaded
          if (updatedItem.isExpanded && window.electronAPI && (!item.children || item.children.length === 0)) {
            try {
              const children = await window.electronAPI.getFolders(path);
              updatedItem.children = children;
            } catch (err) {
              console.error('Failed to load folder contents:', err);
            }
          }

          updatedItems.push(updatedItem);
        } else if (item.children) {
          updatedItems.push({
            ...item,
            children: await updateFolder(item.children)
          });
        } else {
          updatedItems.push(item);
        }
      }

      return updatedItems;
    };

    const updated = await updateFolder(folderStructure);
    setFolderStructure(updated);
  };

  const selectFolder = async (path: string) => {
    // Validate path if Electron API is available
    if (window.electronAPI) {
      try {
        const pathInfo = await window.electronAPI.checkPath(path);
        if (pathInfo.exists && pathInfo.isDirectory) {
          setSelectedPath(path);
          setError(null);
        } else {
          setError('Selected path is not accessible');
        }
      } catch (err) {
        console.error('Path validation failed:', err);
        setError('Failed to validate selected path');
      }
    } else {
      setSelectedPath(path);
    }
  };

  const handleBrowseFolder = async () => {
    if (window.electronAPI) {
      try {
        const selectedFolder = await window.electronAPI.selectFolder();
        if (selectedFolder) {
          setSelectedPath(selectedFolder);
          setError(null);
        }
      } catch (err) {
        console.error('Folder selection failed:', err);
        setError('Failed to open folder browser');
      }
    } else {
      alert('Folder browser not available in web mode');
    }
  };

  const handleBackup = async () => {
    // Validate destination first
    const validation = await backupService.validateDestination(selectedPath);
    if (!validation.valid) {
      setError(validation.message);
      return;
    }

    setIsBackingUp(true);
    setBackupProgress(0);
    setError(null);

    try {
      const sourcePath = process.env.DATABASE_PATH || 'C:\\EmployeeSociety\\Database\\ndcckatol.mdb';

      // Progress simulation
      const progressInterval = setInterval(() => {
        setBackupProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 15;
        });
      }, 300);

      const result = await backupService.createBackup({
        sourcePath,
        destinationPath: selectedPath,
        compressionLevel: 6,
        includeSchema: true,
        includeData: true
      });

      clearInterval(progressInterval);
      setBackupProgress(100);

      if (result.success) {
        const sizeInfo = result.fileSize ? ` (${backupService.formatFileSize(result.fileSize)})` : '';
        const durationInfo = result.duration ? ` in ${backupService.formatDuration(result.duration)}` : '';

        alert(`Database backup completed successfully!${durationInfo}\nSaved to: ${result.filePath}${sizeInfo}`);
      } else {
        throw new Error(result.message);
      }

    } catch (error) {
      console.error('Backup failed:', error);
      setError(`Backup failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsBackingUp(false);
      setBackupProgress(0);
    }
  };

  const handleDriveChange = async (driveLabel: string) => {
    setSelectedDrive(driveLabel);
    setIsLoading(true);

    try {
      // Extract drive letter from label (e.g., "C: [System]" -> "C:")
      const driveLetter = driveLabel.split(' ')[0] || driveLabel;
      await loadFolderStructure(driveLetter);
      setSelectedPath(`${driveLetter}\\`);
      setError(null);
    } catch (err) {
      console.error('Failed to change drive:', err);
      setError('Failed to load drive contents');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExit = () => {
    if (isBackingUp) {
      if (window.confirm('Backup is in progress. Are you sure you want to exit?')) {
        setShowModal(false);
      }
    } else {
      setShowModal(false);
    }
  };

  const renderFolderTree = (items: FolderItem[], level: number = 0) => {
    return items.map((item, index) => (
      <div key={index} style={{ marginLeft: `${level * 20}px` }}>
        <div
          className={`flex items-center gap-2 py-1 px-2 cursor-pointer hover:bg-blue-100 rounded ${item.path === selectedPath ? 'bg-blue-500 text-white' : 'text-slate-700'
            }`}
          onClick={() => {
            if (item.type === 'folder') {
              toggleFolder(item.path);
              selectFolder(item.path);
            }
          }}
        >
          {item.type === 'folder' ? (
            item.isExpanded ? (
              <FolderOpen className="w-4 h-4 text-yellow-600" />
            ) : (
              <Folder className="w-4 h-4 text-yellow-600" />
            )
          ) : (
            <div className="w-4 h-4" />
          )}
          <span className="text-sm">{item.name}</span>
        </div>
        {item.isExpanded && item.children && renderFolderTree(item.children, level + 1)}
      </div>
    ));
  };

  if (!showModal) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100">
        <CustomTitleBar
          title="Database Backup"
          onClose={() => window.electronAPI?.closeWindow?.()}
          onMinimize={() => window.electronAPI?.minimizeWindow?.()}
          onMaximize={() => window.electronAPI?.maximizeWindow?.()}
        />
        <div className="p-6 flex items-center justify-center" style={{ height: 'calc(100vh - 32px)' }}>
          <div className="text-center">
            <Database className="w-16 h-16 text-blue-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-800 mb-2">Database Backup</h2>
            <p className="text-slate-600 mb-6">Backup utility closed</p>
            <button
              onClick={() => setShowModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium rounded-lg shadow-md transition-all duration-200"
            >
              Open Backup Utility
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100">
      <CustomTitleBar
        title="Database Backup"
        onClose={() => window.electronAPI?.closeWindow?.()}
        onMinimize={() => window.electronAPI?.minimizeWindow?.()}
        onMaximize={() => window.electronAPI?.maximizeWindow?.()}
      />
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          {/* Modal Backdrop */}
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" />

          {/* Modal Window */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-2xl border border-slate-300 w-full max-w-3xl overflow-hidden">

              {/* Title Bar - Matching screenshot */}
              <div className="bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 px-4 py-3 border-b border-blue-700 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Database className="w-5 h-5 text-white" />
                  <h1 className="text-white font-semibold text-base">
                    BackUp On Node...
                  </h1>
                </div>
                <button
                  onClick={handleExit}
                  className="text-white hover:bg-white/20 p-1.5 rounded transition-colors"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Main Content */}
              <div className="p-6 bg-gradient-to-b from-slate-50 to-white">

                {/* Error Display */}
                {error && (
                  <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600" />
                      <span className="text-red-800 text-sm font-medium">{error}</span>
                    </div>
                  </div>
                )}

                {/* Drive Selection */}
                <div className="mb-6">
                  <div className="flex items-center gap-3 mb-2">
                    <HardDrive className="w-4 h-4 text-slate-600" />
                    <select
                      value={selectedDrive}
                      onChange={(e) => handleDriveChange(e.target.value)}
                      disabled={isLoading || isBackingUp}
                      className="flex-1 px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm disabled:bg-slate-100 disabled:cursor-not-allowed"
                    >
                      {drives.length === 0 ? (
                        <option value="">Loading drives...</option>
                      ) : (
                        drives.map(drive => (
                          <option key={drive.drive} value={`${drive.drive} [${drive.label}]`}>
                            {drive.drive} [{drive.label}] - {drive.type}
                          </option>
                        ))
                      )}
                    </select>
                    <button
                      onClick={initializeComponent}
                      disabled={isLoading || isBackingUp}
                      className="px-3 py-2 bg-slate-200 hover:bg-slate-300 border border-slate-400 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Refresh drives"
                    >
                      <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Main Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                  {/* Folder Tree */}
                  <div className="lg:col-span-2">
                    <div className="border-2 border-slate-300 rounded-lg bg-white shadow-sm max-h-80 overflow-y-auto">
                      <div className="p-3">
                        {renderFolderTree(folderStructure)}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-4">
                    <button
                      onClick={handleBrowseFolder}
                      disabled={isLoading || isBackingUp}
                      className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-medium rounded-lg shadow-md transition-all duration-200 disabled:cursor-not-allowed text-sm"
                    >
                      <Folder className="w-4 h-4" />
                      Browse
                    </button>

                    <button
                      onClick={handleBackup}
                      disabled={isBackingUp || !selectedPath || isLoading}
                      className="flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-medium rounded-lg shadow-md transition-all duration-200 disabled:cursor-not-allowed"
                    >
                      {isBackingUp ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          Backing Up...
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4" />
                          Backup
                        </>
                      )}
                    </button>

                    <button
                      onClick={handleExit}
                      disabled={isBackingUp}
                      className="px-6 py-4 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-medium rounded-lg shadow-md transition-all duration-200 disabled:cursor-not-allowed"
                    >
                      Exit
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                {isBackingUp && (
                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-3 mb-2">
                      <AlertCircle className="w-4 h-4 text-blue-600" />
                      <span className="text-blue-800 font-medium text-sm">Backup in Progress...</span>
                    </div>
                    <div className="w-full bg-blue-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${backupProgress}%` }}
                      ></div>
                    </div>
                    <div className="text-blue-700 text-xs mt-1">{backupProgress}% Complete</div>
                  </div>
                )}

                {/* Selected Path Display */}
                <div className="mt-6 p-3 bg-orange-50 border-2 border-orange-300 rounded-lg">
                  <div className="text-blue-600 font-mono text-sm break-all">
                    {selectedPath}\\ndcckatol{new Date().toISOString().slice(0, 10).replace(/-/g, '-')}.bak
                  </div>
                </div>

                {/* Info Section */}
                <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-yellow-800 text-sm">
                    <strong>Instructions:</strong> Select the destination folder for your database backup.
                    The backup file will be saved with today's date. Ensure you have sufficient disk space.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DatabaseBackup;
