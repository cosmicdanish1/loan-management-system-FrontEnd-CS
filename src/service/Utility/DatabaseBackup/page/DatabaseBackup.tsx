import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Download, 
  AlertCircle, 
  CheckCircle, 
  RefreshCw, 
  Folder,
  Settings,
  Clock,
  HardDrive,
  FileText,
  Trash2,
  Info,
  X
} from 'lucide-react';
import { apiService } from '../../../../services/api';

interface BackupInfo {
  fileName: string;
  filePath: string;
  fileSize: number;
  createdAt: string;
  type: 'full' | 'schema' | 'data';
}

interface DatabaseInfo {
  host: string;
  port: number;
  database: string;
  username: string;
}

const DatabaseBackup: React.FC = () => {
  const [destinationPath, setDestinationPath] = useState('C:\\DatabaseBackups');
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backupProgress, setBackupProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [dbInfo, setDbInfo] = useState<DatabaseInfo | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'unknown' | 'connected' | 'disconnected'>('unknown');
  const [backupList, setBackupList] = useState<BackupInfo[]>([]);
  const [backupOptions, setBackupOptions] = useState({
    includeSchema: true,
    includeData: true,
    customName: '',
  });

  // Add scrollbar-hide CSS
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .scrollbar-hide {
        -ms-overflow-style: none;
        scrollbar-width: none;
      }
      .scrollbar-hide::-webkit-scrollbar {
        display: none;
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  // Initialize component
  useEffect(() => {
    initializeComponent();
  }, []);

  const initializeComponent = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Test database connection
      await testConnection();
      
      // Get database info
      await loadDatabaseInfo();
      
      // Load existing backups
      await loadBackupList();
      
    } catch (err) {
      console.error('Failed to initialize:', err);
      setError('Failed to initialize backup utility');
    } finally {
      setIsLoading(false);
    }
  };

  const testConnection = async () => {
    try {
      const response = await apiService.testDatabaseConnection();
      if (response.success && response.data) {
        // Handle nested data structure
        const connectionData = response.data.data || response.data;
        setConnectionStatus(connectionData.connected ? 'connected' : 'disconnected');
        if (!connectionData.connected) {
          setError(connectionData.message);
        } else {
          setError(null); // Clear any previous errors
        }
      } else {
        setConnectionStatus('disconnected');
        setError(response.error || 'Connection test failed');
      }
    } catch (err) {
      setConnectionStatus('disconnected');
      const errorMessage = err instanceof Error ? err.message : 'Failed to test database connection';
      
      // Check if it's a 404 error (module not loaded)
      if (errorMessage.includes('404') || errorMessage.includes('Cannot GET')) {
        setError('Backup service not available. Please restart the backend server.');
      } else {
        setError(errorMessage);
      }
    }
  };

  const loadDatabaseInfo = async () => {
    try {
      const response = await apiService.getDatabaseInfo();
      if (response.success && response.data) {
        // Handle nested data structure
        const dbData = response.data.data || response.data;
        setDbInfo(dbData);
      }
    } catch (err) {
      console.error('Failed to load database info:', err);
      // Don't show error for database info failure, it's not critical
    }
  };

  const loadBackupList = async () => {
    try {
      const response = await apiService.getBackupList();
      if (response.success && response.data) {
        // Handle nested data structure from backend
        const backups = response.data.data || response.data;
        setBackupList(Array.isArray(backups) ? backups : []);
      }
    } catch (err) {
      console.error('Failed to load backup list:', err);
      // Set empty list if API fails
      setBackupList([]);
    }
  };

  const validateDestination = async (path: string) => {
    try {
      const response = await apiService.validateBackupDestination(path);
      if (response.success && response.data) {
        // Handle nested data structure
        const validationData = response.data.data || response.data;
        return validationData;
      }
      return { valid: false, message: response.error || 'Validation failed' };
    } catch (err) {
      return { valid: false, message: 'Failed to validate destination' };
    }
  };

  const handleBackup = async () => {
    if (connectionStatus !== 'connected') {
      setError('Database connection is not available');
      return;
    }

    // Validate destination
    const validation = await validateDestination(destinationPath);
    if (!validation.valid) {
      setError(validation.message);
      return;
    }

    setIsBackingUp(true);
    setBackupProgress(0);
    setError(null);
    setSuccess(null);

    try {
      // Progress simulation
      const progressInterval = setInterval(() => {
        setBackupProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 500);

      const backupParams: any = {
        destinationPath,
        includeSchema: backupOptions.includeSchema,
        includeData: backupOptions.includeData,
      };
      
      if (backupOptions.customName.trim()) {
        backupParams.customName = backupOptions.customName;
      }

      const response = await apiService.createDatabaseBackup(backupParams);

      clearInterval(progressInterval);
      setBackupProgress(100);

      if (response.success && response.data) {
        // Handle nested data structure
        const result = response.data.data || response.data;
        const sizeInfo = result.fileSize ? ` (${formatFileSize(result.fileSize)})` : '';
        const durationInfo = result.duration ? ` in ${formatDuration(result.duration)}` : '';

        setSuccess(`Database backup completed successfully!${durationInfo}\nSaved to: ${result.filePath}${sizeInfo}`);
        
        // Reload backup list
        await loadBackupList();
      } else {
        throw new Error(response.error || 'Backup failed');
      }

    } catch (error) {
      console.error('Backup failed:', error);
      setError(`Backup failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsBackingUp(false);
      setBackupProgress(0);
    }
  };

  const handleBrowseFolder = () => {
    // For web version, show input dialog
    const newPath = prompt('Enter backup destination path:', destinationPath);
    if (newPath && newPath.trim()) {
      setDestinationPath(newPath.trim());
    }
  };

  const handleCleanupOldBackups = async () => {
    if (!confirm('This will delete backups older than 30 days. Continue?')) {
      return;
    }

    try {
      setIsLoading(true);
      const response = await apiService.cleanupOldBackups();
      
      if (response.success && response.data) {
        // Handle nested data structure
        const cleanupData = response.data.data || response.data;
        setSuccess(`Cleaned up ${cleanupData.deletedCount} old backup files`);
        await loadBackupList();
      } else {
        setError(response.error || 'Cleanup failed');
      }
    } catch (err) {
      setError('Failed to cleanup old backups');
    } finally {
      setIsLoading(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDuration = (milliseconds: number): string => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    
    if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    }
    return `${seconds}s`;
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex flex-col overflow-hidden">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-2 py-1.5 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="p-1 bg-white/20 rounded-md backdrop-blur-sm">
              <Database className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white">Database Backup</h1>
              <p className="text-blue-100 text-xs">PostgreSQL backup & restore utility</p>
            </div>
          </div>
          <button
            onClick={() => window.close()}
            className="p-1 bg-white/20 text-white rounded-md hover:bg-white/30 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden p-1.5">
        <div className="max-w-7xl mx-auto h-full">
          <div className="grid grid-cols-12 gap-1.5 h-full overflow-y-auto scrollbar-hide">
            
            {/* Left Panel - Status & Controls */}
            <div className="col-span-12 lg:col-span-5 space-y-1.5">
          
          {/* Status Cards */}
          <div className="bg-white rounded-md shadow-md border border-blue-100 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-2 py-1.5">
              <div className="flex items-center gap-1">
                <HardDrive className="w-3 h-3 text-white" />
                <h2 className="text-white font-semibold text-xs">System Status</h2>
              </div>
            </div>
            
            <div className="p-2 space-y-2">
              {/* Connection Status */}
              <div className="flex items-center justify-between p-2 bg-gray-50 rounded border">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${
                    connectionStatus === 'connected' ? 'bg-green-500' : 
                    connectionStatus === 'disconnected' ? 'bg-red-500' : 'bg-yellow-500'
                  }`}></div>
                  <div>
                    <p className="text-xs font-medium text-gray-900">Database</p>
                    <p className="text-xs text-gray-600">
                      {connectionStatus === 'connected' ? 'Connected' : 
                       connectionStatus === 'disconnected' ? 'Disconnected' : 'Testing...'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={testConnection}
                  disabled={isLoading}
                  className="p-1 text-gray-400 hover:text-gray-600"
                >
                  <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {/* Database Info */}
              <div className="flex items-center justify-between p-2 bg-blue-50 rounded border border-blue-200">
                <div className="flex items-center gap-2">
                  <Database className="w-3 h-3 text-blue-600" />
                  <div>
                    <p className="text-xs font-medium text-blue-900">Database Info</p>
                    <p className="text-xs text-blue-700">
                      {dbInfo ? `${dbInfo.database} @ ${dbInfo.host}:${dbInfo.port}` : 'Loading...'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Backup Count */}
              <div className="flex items-center justify-between p-2 bg-green-50 rounded border border-green-200">
                <div className="flex items-center gap-2">
                  <FileText className="w-3 h-3 text-green-600" />
                  <div>
                    <p className="text-xs font-medium text-green-900">Backups</p>
                    <p className="text-xs text-green-700">{Array.isArray(backupList) ? backupList.length : 0} files</p>
                  </div>
                </div>
                <button
                  onClick={loadBackupList}
                  disabled={isLoading}
                  className="p-1 text-green-400 hover:text-green-600"
                >
                  <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Error/Success Messages */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <p className="text-red-800 font-medium">Error</p>
              </div>
              <p className="text-red-700 mt-1 text-sm">{error}</p>
              
              {/* Show installation help for PostgreSQL client tools error */}
              {error.includes('PostgreSQL client tools') && (
                <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
                  <p className="text-yellow-800 text-sm font-medium mb-2">💡 Quick Fix for Windows:</p>
                  <ol className="text-yellow-700 text-xs space-y-1 ml-4">
                    <li>1. Download PostgreSQL from: <a href="https://www.postgresql.org/download/windows/" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">postgresql.org</a></li>
                    <li>2. During installation, ensure "Command Line Tools" is selected</li>
                    <li>3. Add PostgreSQL bin folder to your system PATH</li>
                    <li>4. Restart your application and try again</li>
                  </ol>
                  <p className="text-yellow-600 text-xs mt-2">
                    See POSTGRESQL_WINDOWS_SETUP.md for detailed instructions
                  </p>
                </div>
              )}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <p className="text-green-800 font-medium">Success</p>
              </div>
              <p className="text-green-700 mt-1 text-sm whitespace-pre-line">{success}</p>
            </div>
          )}

          {/* Backup Configuration */}
          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <div className="flex items-center gap-2 mb-4">
              <Settings className="w-5 h-5 text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-900">Backup Configuration</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column - Settings */}
              <div className="space-y-4">
                {/* Destination Path */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Destination Path
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={destinationPath}
                      onChange={(e) => setDestinationPath(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter backup destination path"
                    />
                    <button
                      onClick={handleBrowseFolder}
                      className="px-3 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg transition-colors"
                    >
                      <Folder className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Custom Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Custom Backup Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={backupOptions.customName}
                    onChange={(e) => setBackupOptions(prev => ({ ...prev, customName: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Leave empty for auto-generated name"
                  />
                </div>

                {/* Backup Options */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Backup Options
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={backupOptions.includeSchema}
                        onChange={(e) => setBackupOptions(prev => ({ ...prev, includeSchema: e.target.checked }))}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Include Database Schema</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={backupOptions.includeData}
                        onChange={(e) => setBackupOptions(prev => ({ ...prev, includeData: e.target.checked }))}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Include Data</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Right Column - Actions */}
              <div className="space-y-4">
                {/* Action Buttons */}
                <div className="space-y-3">
                  <button
                    onClick={handleBackup}
                    disabled={isBackingUp || !destinationPath.trim()}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors disabled:cursor-not-allowed"
                  >
                    {isBackingUp ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Creating Backup...
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        {connectionStatus === 'connected' ? 'Create Backup' : 'Try Backup (Tools Missing)'}
                      </>
                    )}
                  </button>

                  <button
                    onClick={initializeComponent}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors disabled:cursor-not-allowed"
                  >
                    <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                    Refresh Status
                  </button>

                  <button
                    onClick={handleCleanupOldBackups}
                    disabled={isLoading || !Array.isArray(backupList) || backupList.length === 0}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 font-medium rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                    Cleanup Old Backups
                  </button>
                </div>

                {/* Progress Bar */}
                {isBackingUp && (
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-4 h-4 text-blue-600" />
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

                {/* Info */}
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-yellow-600 mt-0.5" />
                    <div>
                      <p className="text-yellow-800 text-sm font-medium">Backup Information</p>
                      <p className="text-yellow-700 text-xs mt-1">
                        Backups are created using PostgreSQL's pg_dump utility. 
                        Ensure you have sufficient disk space at the destination.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

            </div>

            {/* Right Panel - Backup History */}
            <div className="col-span-12 lg:col-span-7 space-y-1.5">
              
              {/* Error/Success Messages */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-2">
                  <div className="flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 text-red-600" />
                    <p className="text-red-800 font-medium text-xs">Error</p>
                  </div>
                  <p className="text-red-700 text-xs mt-0.5">{error}</p>
                  
                  {/* Show installation help for PostgreSQL client tools error */}
                  {error.includes('PostgreSQL client tools') && (
                    <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded">
                      <p className="text-yellow-800 text-xs font-medium mb-1">💡 Quick Fix:</p>
                      <ol className="text-yellow-700 text-xs space-y-0.5 ml-3">
                        <li>1. Download PostgreSQL from postgresql.org</li>
                        <li>2. Select "Command Line Tools" during install</li>
                        <li>3. Add PostgreSQL bin to system PATH</li>
                        <li>4. Restart application</li>
                      </ol>
                    </div>
                  )}
                </div>
              )}

              {success && (
                <div className="bg-green-50 border border-green-200 rounded-md p-2">
                  <div className="flex items-center gap-1">
                    <CheckCircle className="w-3 h-3 text-green-600" />
                    <p className="text-green-800 font-medium text-xs">Success</p>
                  </div>
                  <p className="text-green-700 text-xs mt-0.5 whitespace-pre-line">{success}</p>
                </div>
              )}

              {/* Backup Configuration */}
              <div className="bg-white rounded-md shadow-md border border-blue-100 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-2 py-1.5">
                  <div className="flex items-center gap-1">
                    <Settings className="w-3 h-3 text-white" />
                    <h2 className="text-white font-semibold text-xs">Backup Configuration</h2>
                  </div>
                </div>

                <div className="p-2 space-y-2">
                  {/* Destination Path */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Destination Path
                    </label>
                    <div className="flex gap-1">
                      <input
                        type="text"
                        value={destinationPath}
                        onChange={(e) => setDestinationPath(e.target.value)}
                        className="flex-1 px-2 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter backup destination path"
                      />
                      <button
                        onClick={handleBrowseFolder}
                        className="px-2 py-1.5 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded transition-colors"
                      >
                        <Folder className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Custom Name */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Custom Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={backupOptions.customName}
                      onChange={(e) => setBackupOptions(prev => ({ ...prev, customName: e.target.value }))}
                      className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Auto-generated if empty"
                    />
                  </div>

                  {/* Backup Options */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Options
                    </label>
                    <div className="space-y-1">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={backupOptions.includeSchema}
                          onChange={(e) => setBackupOptions(prev => ({ ...prev, includeSchema: e.target.checked }))}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-1 text-xs text-gray-700">Include Schema</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={backupOptions.includeData}
                          onChange={(e) => setBackupOptions(prev => ({ ...prev, includeData: e.target.checked }))}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-1 text-xs text-gray-700">Include Data</span>
                      </label>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-1.5 pt-2">
                    <button
                      onClick={handleBackup}
                      disabled={isBackingUp || !destinationPath.trim()}
                      className="w-full flex items-center justify-center gap-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded text-xs transition-colors disabled:cursor-not-allowed"
                    >
                      {isBackingUp ? (
                        <>
                          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                          Creating...
                        </>
                      ) : (
                        <>
                          <Download className="w-3 h-3" />
                          Create Backup
                        </>
                      )}
                    </button>

                    <button
                      onClick={initializeComponent}
                      disabled={isLoading}
                      className="w-full flex items-center justify-center gap-1 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded text-xs transition-colors disabled:cursor-not-allowed"
                    >
                      <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
                      Refresh
                    </button>

                    <button
                      onClick={handleCleanupOldBackups}
                      disabled={isLoading || !Array.isArray(backupList) || backupList.length === 0}
                      className="w-full flex items-center justify-center gap-1 px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 font-medium rounded text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 className="w-3 h-3" />
                      Cleanup Old
                    </button>
                  </div>

                  {/* Progress Bar */}
                  {isBackingUp && (
                    <div className="p-2 bg-blue-50 border border-blue-200 rounded">
                      <div className="flex items-center gap-1 mb-1">
                        <Clock className="w-3 h-3 text-blue-600" />
                        <span className="text-blue-800 font-medium text-xs">Backup in Progress...</span>
                      </div>
                      <div className="w-full bg-blue-200 rounded-full h-1.5">
                        <div
                          className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${backupProgress}%` }}
                        ></div>
                      </div>
                      <div className="text-blue-700 text-xs mt-0.5">{backupProgress}% Complete</div>
                    </div>
                  )}

                  {/* Info */}
                  <div className="p-2 bg-yellow-50 border border-yellow-200 rounded">
                    <div className="flex items-start gap-1">
                      <Info className="w-3 h-3 text-yellow-600 mt-0.5" />
                      <div>
                        <p className="text-yellow-800 text-xs font-medium">Info</p>
                        <p className="text-yellow-700 text-xs mt-0.5">
                          Uses PostgreSQL pg_dump for reliable backups. Ensure sufficient disk space.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Backup History */}
              <div className="bg-white rounded-md shadow-md border border-blue-100 flex flex-col overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-2 py-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <FileText className="w-3 h-3 text-white" />
                      <h2 className="text-white font-semibold text-xs">Backup History</h2>
                    </div>
                    <button
                      onClick={loadBackupList}
                      disabled={isLoading}
                      className="p-1 text-blue-100 hover:text-white"
                    >
                      <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-hidden">
                  {!Array.isArray(backupList) || backupList.length === 0 ? (
                    <div className="text-center py-6">
                      <Database className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500 text-xs">No backup files found</p>
                      <p className="text-gray-400 text-xs">Create your first backup to see it here</p>
                    </div>
                  ) : (
                    <div className="overflow-y-auto scrollbar-hide max-h-64">
                      <table className="w-full text-xs">
                        <thead className="bg-gray-50 sticky top-0">
                          <tr>
                            <th className="px-2 py-1.5 text-left font-medium text-gray-700">File Name</th>
                            <th className="px-2 py-1.5 text-left font-medium text-gray-700">Size</th>
                            <th className="px-2 py-1.5 text-left font-medium text-gray-700">Type</th>
                            <th className="px-2 py-1.5 text-left font-medium text-gray-700">Created</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {backupList.map((backup, index) => (
                            <tr key={index} className="hover:bg-gray-50">
                              <td className="px-2 py-1.5 font-mono text-xs truncate max-w-32" title={backup.fileName}>
                                {backup.fileName}
                              </td>
                              <td className="px-2 py-1.5">{formatFileSize(backup.fileSize)}</td>
                              <td className="px-2 py-1.5">
                                <span className={`inline-flex px-1.5 py-0.5 text-xs font-medium rounded-full ${
                                  backup.type === 'full' ? 'bg-green-100 text-green-800' :
                                  backup.type === 'schema' ? 'bg-blue-100 text-blue-800' :
                                  'bg-yellow-100 text-yellow-800'
                                }`}>
                                  {backup.type}
                                </span>
                              </td>
                              <td className="px-2 py-1.5">{formatDate(backup.createdAt)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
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
