import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Database,
  Download,
  RefreshCw,
  Folder,
  Settings,
  Clock,
  HardDrive,
  FileText,
  Trash2,
  Lock,
  Info,
  ShieldCheck,
  Building2,
  Activity,
  History,
  Terminal,
  Server,
  Search
} from 'lucide-react';
import { apiService } from '../../../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ConfigProvider,
  Switch,
  Spin,
  Button,
  Input,
  Badge,
  Empty,
} from 'antd';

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

const showDialog = async (
  type: 'info' | 'warning' | 'error',
  msg: string,
  detail: string,
): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({
      type, title: 'electron-react-ts', message: msg, detail, buttons: ['OK'], defaultId: 0,
    });
  } else {
    alert(`[${type.toUpperCase()}] ${msg}\n\n${detail}`);
  }
};

const showConfirm = async (title: string, detail: string): Promise<boolean> => {
  if ((window as any).electronAPI?.showMessageBox) {
    const result = await (window as any).electronAPI.showMessageBox({
      type: 'question', title: 'electron-react-ts', message: title, detail,
      buttons: ['Confirm', 'Cancel'], defaultId: 0, cancelId: 1,
    });
    return result?.response === 0;
  }
  return window.confirm(`${title}\n\n${detail}`);
};

const DatabaseBackup: React.FC = () => {
  // States
  const [destinationPath, setDestinationPath] = useState('C:\\DatabaseBackups');
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backupProgress, setBackupProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [dbInfo, setDbInfo] = useState<DatabaseInfo | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'unknown' | 'connected' | 'disconnected'>('unknown');
  const [backupList, setBackupList] = useState<BackupInfo[]>([]);
  const [backupOptions, setBackupOptions] = useState({
    includeSchema: true,
    includeData: true,
    customName: '',
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [lastBackupDate, setLastBackupDate] = useState<string | null>(null);

  // Initialize
  useEffect(() => {
    initializeComponent();
  }, []);

  const initializeComponent = useCallback(async () => {
    setIsLoading(true);
    try {
      await Promise.all([
        testConnection(),
        loadDatabaseInfo(),
        loadBackupList()
      ]);
    } catch (err) {
      await showDialog('error', 'Initialization Error', 'Failed to initialize backup utility. Please refresh and try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const testConnection = useCallback(async () => {
    try {
      const response = await apiService.testDatabaseConnection();
      if (response.success && response.data) {
        setConnectionStatus(response.data.connected ? 'connected' : 'disconnected');
        if (!response.data.connected) {
          await showDialog('warning', 'Connection Warning', response.data.message || 'Database connection issue detected. Backup may fail.');
        }
      } else {
        setConnectionStatus('disconnected');
      }
    } catch (err) {
      setConnectionStatus('disconnected');
    }
  }, []);

  const loadDatabaseInfo = useCallback(async () => {
    try {
      const response = await apiService.getDatabaseInfo();
      if (response.success && response.data) {
        setDbInfo(response.data);
      }
    } catch (err) {
      // Silent fail
    }
  }, []);

  const loadBackupList = useCallback(async () => {
    try {
      const response = await apiService.getBackupList();
      if (response.success && response.data) {
        const backups = response.data;
        setBackupList(Array.isArray(backups) ? backups : []);
        if (backups.length > 0) {
          setLastBackupDate(backups[0].createdAt);
        }
      }
    } catch (err) {
      setBackupList([]);
    }
  }, []);

  const handleBackup = useCallback(async () => {
    if (connectionStatus !== 'connected') {
      await showDialog('error', 'Connection Unavailable', 'Database connection is not available. Please check connection status before proceeding.');
      return;
    }

    setIsBackingUp(true);
    setBackupProgress(0);

    try {
      const progressInterval = setInterval(() => {
        setBackupProgress(prev => {
          if (prev >= 95) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + (prev < 30 ? 5 : prev < 70 ? 2 : 1);
        });
      }, 500);

      const response = await apiService.createDatabaseBackup({
        destinationPath,
        includeSchema: backupOptions.includeSchema,
        includeData: backupOptions.includeData,
        customName: backupOptions.customName,
      });

      clearInterval(progressInterval);
      setBackupProgress(100);

      if (response.success && response.data) {
        localStorage.setItem('lastBackupDate', new Date().toISOString());
        await showDialog('info', 'Backup Successful', 'Database backup completed successfully!');
        await loadBackupList();
      } else {
        throw new Error(response.message || 'Backup failed');
      }
    } catch (error) {
      await showDialog('error', 'Backup Failed', error instanceof Error ? error.message : 'An unknown error occurred during backup.');
    } finally {
      setTimeout(() => {
        setIsBackingUp(false);
        setBackupProgress(0);
      }, 1000);
    }
  }, [connectionStatus, destinationPath, backupOptions, loadBackupList]);

  const handleCleanup = useCallback(async () => {
    const confirmed = await showConfirm(
      'Cleanup Old Backups',
      'This will permanently delete backups older than 30 days. This action cannot be undone.'
    );
    if (!confirmed) return;

    setIsLoading(true);
    try {
      const response = await apiService.cleanupOldBackups();
      if (response.success) {
        await showDialog('info', 'Cleanup Complete', response.data?.message || 'Old backups have been removed successfully.');
        await loadBackupList();
      } else {
        await showDialog('error', 'Cleanup Failed', response.message || 'Cleanup operation failed.');
      }
    } catch (err) {
      await showDialog('error', 'Cleanup Error', 'Failed to cleanup old backups. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [loadBackupList]);

  const formatFileSize = useCallback((bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }, []);

  const filteredBackups = useMemo(() => {
    return backupList.filter(b =>
      b.fileName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [backupList, searchQuery]);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#4f46e5',
          borderRadius: 8,
          fontFamily: 'Inter, system-ui, Avenir, Helvetica, Arial, sans-serif',
        },
      }}
    >
      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-50 overflow-hidden selection:bg-indigo-100">
        <Spin spinning={isLoading} tip="Syncing with database server..." size="large">

          {/* Professional Header */}
          <div className="bg-gradient-to-r from-white via-indigo-50/20 to-white border-b border-indigo-100/50 px-3 py-1.5 flex items-center justify-between z-10 shadow-sm shadow-indigo-100/20 relative backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-br from-indigo-500 via-indigo-600 to-indigo-700 p-1.5 rounded-lg text-white shadow-lg shadow-indigo-300/50 ring-2 ring-indigo-100"
              >
                <Database size={14} />
              </motion.div>
              <div>
                <h1 className="text-sm font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-800 via-indigo-900 to-slate-800 tracking-tight leading-none uppercase">Database Backup Registry</h1>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Badge
                    status={connectionStatus === 'connected' ? 'success' : 'error'}
                    text={<span className="text-[8px] font-black text-slate-400 uppercase tracking-wider leading-none">
                      {connectionStatus === 'connected' ? 'Live Connection' : 'Disconnected'}
                    </span>}
                  />
                  <span className="text-slate-300">|</span>
                  <div className="flex items-center gap-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-wider leading-none">
                    <Building2 size={8} className="text-indigo-500" /> Asset Protection
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <div className="hidden lg:flex items-center gap-1.5 bg-gradient-to-br from-indigo-50 to-purple-50 px-2 py-1 rounded-lg border border-indigo-100 shadow-sm shadow-indigo-100/50">
                <div className="flex flex-col items-end">
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-tight">Last Activity</span>
                  <span className="text-[9px] font-bold text-slate-700">
                    {lastBackupDate ? new Date(lastBackupDate).toLocaleString() : 'Never'}
                  </span>
                </div>
                <div className="w-px h-4 bg-slate-200" />
                <Activity size={12} className="text-indigo-400" />
              </div>

              <Button
                type="primary"
                icon={<Download size={11} />}
                onClick={handleBackup}
                loading={isBackingUp}
                className="h-7 px-3 bg-gradient-to-r from-indigo-600 via-indigo-600 to-purple-600 hover:from-indigo-700 hover:via-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-200/50 rounded-lg text-[9px] font-black uppercase tracking-wider border-0"
              >
                Trigger Backup
              </Button>
            </div>
          </div>

          {/* Main Dashboard Area */}
          <div className="flex-1 overflow-auto p-2 bg-gradient-to-br from-slate-50/50 via-indigo-50/20 to-slate-50/50">
            <div className="max-w-7xl mx-auto space-y-2 pb-2">

              {/* Stats Overview */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
                {[
                  { label: 'Registered Backups', value: backupList.length, icon: FileText, color: 'indigo' },
                  { label: 'Database Node', value: dbInfo?.host || 'N/A', icon: Server, color: 'blue' },
                  { label: 'Port Protocol', value: dbInfo?.port || 'N/A', icon: Terminal, color: 'slate' },
                  { label: 'Backup Engine', value: 'pg_dump v14+', icon: Activity, color: 'emerald' }
                ].map((stat, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-gradient-to-br from-white to-indigo-50/30 p-2 rounded-xl border border-indigo-100/50 shadow-sm hover:shadow-lg hover:shadow-indigo-100/30 transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <div className={`p-1.5 rounded-lg ${
                        stat.color === 'indigo' ? 'bg-gradient-to-br from-indigo-50 to-indigo-100 text-indigo-600 group-hover:from-indigo-600 group-hover:to-indigo-700' :
                        stat.color === 'blue' ? 'bg-gradient-to-br from-blue-50 to-blue-100 text-blue-600 group-hover:from-blue-600 group-hover:to-blue-700' :
                        stat.color === 'slate' ? 'bg-gradient-to-br from-slate-50 to-slate-100 text-slate-600 group-hover:from-slate-600 group-hover:to-slate-700' :
                        'bg-gradient-to-br from-emerald-50 to-emerald-100 text-emerald-600 group-hover:from-emerald-600 group-hover:to-emerald-700'
                      } group-hover:text-white transition-all shadow-sm`}>
                        <stat.icon size={14} />
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-wider">{stat.label}</span>
                        <span className="text-sm font-black text-slate-800 tracking-tight">{stat.value}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">

                {/* Configuration Panel */}
                <div className="lg:col-span-4 space-y-2">
                  <div className="bg-gradient-to-br from-white to-indigo-50/20 rounded-xl border border-indigo-100/50 overflow-hidden shadow-sm hover:shadow-md hover:shadow-indigo-100/30 transition-all flex flex-col">
                    <div className="bg-gradient-to-r from-indigo-50 via-purple-50/50 to-indigo-50 border-b border-indigo-100 px-3 py-1.5">
                      <h3 className="text-[9px] font-black text-slate-700 tracking-wider uppercase flex items-center gap-1.5">
                        <Settings size={12} className="text-indigo-500" />
                        Infrastructure Config
                      </h3>
                    </div>
                    <div className="p-2.5 space-y-2">
                      <div className="space-y-1">
                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-tight ml-1">Archive Destination</label>
                        <Input
                          prefix={<Folder size={11} className="text-indigo-400" />}
                          value={destinationPath}
                          onChange={(e) => setDestinationPath(e.target.value)}
                          placeholder="e.g. C:\Backups"
                          className="h-7 rounded-lg border-indigo-200 focus:border-indigo-500 hover:border-indigo-400 shadow-inner bg-gradient-to-br from-slate-50 to-indigo-50/30 text-xs focus:ring-2 focus:ring-indigo-200"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-tight ml-1">Custom Archive Name</label>
                        <Input
                          prefix={<FileText size={11} className="text-indigo-400" />}
                          value={backupOptions.customName}
                          onChange={(e) => setBackupOptions(prev => ({ ...prev, customName: e.target.value }))}
                          placeholder="Auto-generated if empty"
                          className="h-7 rounded-lg border-indigo-200 focus:border-indigo-500 hover:border-indigo-400 shadow-inner bg-gradient-to-br from-slate-50 to-indigo-50/30 text-xs focus:ring-2 focus:ring-indigo-200"
                        />
                      </div>

                      <div className="pt-0.5 space-y-1.5">
                        <div className="flex items-center justify-between p-1.5 rounded-lg border border-indigo-100 bg-gradient-to-br from-indigo-50/30 to-purple-50/20 hover:from-indigo-50 hover:to-purple-50 transition-all shadow-sm">
                          <div className="flex items-center gap-1">
                            <Database size={11} className="text-indigo-500" />
                            <span className="text-[9px] font-bold text-indigo-900 uppercase tracking-tight">Include Schema</span>
                          </div>
                          <Switch
                            size="small"
                            checked={backupOptions.includeSchema}
                            onChange={(val) => setBackupOptions(prev => ({ ...prev, includeSchema: val }))}
                          />
                        </div>

                        <div className="flex items-center justify-between p-1.5 rounded-lg border border-emerald-100 bg-gradient-to-br from-emerald-50/30 to-teal-50/20 hover:from-emerald-50 hover:to-teal-50 transition-all shadow-sm">
                          <div className="flex items-center gap-1">
                            <HardDrive size={11} className="text-emerald-500" />
                            <span className="text-[9px] font-bold text-emerald-900 uppercase tracking-tight">Include Full Data</span>
                          </div>
                          <Switch
                            size="small"
                            checked={backupOptions.includeData}
                            onChange={(val) => setBackupOptions(prev => ({ ...prev, includeData: val }))}
                          />
                        </div>
                      </div>

                      <div className="pt-1 grid grid-cols-2 gap-1.5">
                        <Button
                          icon={<RefreshCw size={11} />}
                          onClick={initializeComponent}
                          className="h-7 rounded-lg text-[8px] font-black uppercase tracking-wider border-slate-200 text-slate-500"
                        >
                          Refresh
                        </Button>
                        <Button
                          danger
                          icon={<Trash2 size={11} />}
                          onClick={handleCleanup}
                          className="h-7 rounded-lg text-[8px] font-black uppercase tracking-wider"
                        >
                          Purge Old
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Operational Notice */}
                  <div className="bg-gradient-to-br from-indigo-50 via-purple-50/50 to-indigo-50 border border-indigo-200 rounded-xl p-2.5 shadow-md shadow-indigo-100/50 overflow-hidden relative group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 group-hover:opacity-10 transition-all duration-500">
                      <ShieldCheck size={80} className="text-indigo-600" />
                    </div>
                    <div className="relative z-10">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <div className="bg-white p-1.5 rounded-lg text-indigo-600 shadow-md shadow-indigo-200/50">
                          <Info size={13} />
                        </div>
                        <h4 className="text-[9px] font-black text-indigo-900 uppercase tracking-wider">System Protocols</h4>
                      </div>
                      <p className="text-[9px] text-indigo-900/80 font-semibold leading-relaxed">
                        Database backups utilize the <strong className="text-indigo-950 font-black">pg_dump</strong> engine.
                        Ensure sufficient partition space on drive <code className="bg-white/70 px-1 rounded text-indigo-800 font-bold shadow-sm">C:</code> before execution.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Backup History Table */}
                <div className="lg:col-span-8 flex flex-col">
                  <div className="bg-gradient-to-br from-white to-slate-50 rounded-xl border border-slate-200 shadow-md shadow-slate-100/50 overflow-hidden flex flex-col flex-1">
                    <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 px-3 py-1.5 flex items-center justify-between border-b border-indigo-800/50 shadow-lg shadow-indigo-900/20">
                      <div className="flex items-center gap-1.5">
                        <History size={14} className="text-indigo-400 drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
                        <h3 className="text-[9px] font-black text-white tracking-wider uppercase drop-shadow-sm">Archive Ledger</h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="relative hidden sm:block">
                          <Search size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-500" />
                          <input
                            type="text"
                            placeholder="Locate archive..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-lg pl-7 pr-2 py-0.5 text-[9px] text-white outline-none focus:bg-white/10 focus:border-indigo-400 transition-all w-32"
                          />
                        </div>
                        <div className="bg-emerald-500/10 px-1.5 py-0.5 rounded-full border border-emerald-400/30 shadow-sm shadow-emerald-400/20">
                          <span className="text-[7px] font-black text-emerald-400 uppercase drop-shadow-sm">{backupList.length} Entries</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 overflow-auto min-h-[250px]">
                      {filteredBackups.length > 0 ? (
                        <table className="w-full">
                          <thead className="bg-slate-50/80 sticky top-0 z-10 backdrop-blur-md">
                            <tr>
                              <th className="px-3 py-1.5 text-left text-[8px] font-black text-slate-400 uppercase tracking-wider">Architecture Log</th>
                              <th className="px-3 py-1.5 text-left text-[8px] font-black text-slate-400 uppercase tracking-wider">Volume</th>
                              <th className="px-3 py-1.5 text-left text-[8px] font-black text-slate-400 uppercase tracking-wider">Protocol</th>
                              <th className="px-3 py-1.5 text-[8px] font-black text-slate-400 uppercase tracking-wider text-right">Sync Date</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            <AnimatePresence>
                              {filteredBackups.map((backup) => (
                                <motion.tr
                                  key={backup.fileName}
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  className="hover:bg-slate-50/50 transition-colors group cursor-default"
                                >
                                  <td className="px-3 py-1.5">
                                    <div className="flex items-center gap-1.5">
                                      <div className="p-1 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500 group-hover:from-indigo-600 group-hover:to-purple-600 group-hover:text-white transition-all transform group-hover:rotate-12 shadow-sm group-hover:shadow-md group-hover:shadow-indigo-300/50">
                                        <FileText size={12} />
                                      </div>
                                      <div className="flex flex-col">
                                        <div className="flex items-center gap-0.5">
                                          <span className="text-[10px] font-black text-slate-700 tracking-tight leading-none truncate max-w-[180px]" title={backup.fileName}>
                                            {backup.fileName}
                                          </span>
                                          {backup.fileName.endsWith('.safe') && (
                                            <div className="p-0.5 rounded bg-gradient-to-br from-emerald-50 to-emerald-100 text-emerald-600 shadow-sm" title="Password Protected">
                                              <Lock size={8} />
                                            </div>
                                          )}
                                        </div>
                                        <span className="text-[7px] font-bold text-slate-400 uppercase mt-0.5 tracking-tighter truncate max-w-[180px]" title={backup.filePath}>
                                          Path: {backup.filePath}
                                        </span>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-3 py-1.5">
                                    <span className="text-[9px] font-black text-slate-600 tracking-tight">
                                      {formatFileSize(backup.fileSize)}
                                    </span>
                                  </td>
                                  <td className="px-3 py-1.5">
                                    <span className={`inline-flex px-1.5 py-0.5 text-[7px] font-black rounded-lg border uppercase tracking-wider shadow-sm ${
                                      backup.type === 'full' ? 'bg-gradient-to-br from-indigo-50 to-indigo-100 text-indigo-600 border-indigo-200 shadow-indigo-100' :
                                      backup.type === 'schema' ? 'bg-gradient-to-br from-blue-50 to-blue-100 text-blue-600 border-blue-200 shadow-blue-100' :
                                        'bg-gradient-to-br from-emerald-50 to-emerald-100 text-emerald-600 border-emerald-200 shadow-emerald-100'
                                      }`}>
                                      {backup.type}
                                    </span>
                                  </td>
                                  <td className="px-3 py-1.5 text-right">
                                    <div className="flex flex-col items-end">
                                      <span className="text-[9px] font-bold text-slate-700">
                                        {new Date(backup.createdAt).toLocaleDateString()}
                                      </span>
                                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">
                                        {new Date(backup.createdAt).toLocaleTimeString()}
                                      </span>
                                    </div>
                                  </td>
                                </motion.tr>
                              ))}
                            </AnimatePresence>
                          </tbody>
                        </table>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-12 space-y-2">
                          <div className="bg-slate-50 p-4 rounded-full">
                            <Empty description={false} />
                          </div>
                          <div className="text-center">
                            <h4 className="text-[10px] font-black text-slate-700 uppercase tracking-wider">No Archives Detected</h4>
                            <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Initialize your first backup</p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="px-3 py-1.5 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between text-slate-400">
                      <span className="text-[7px] font-black uppercase tracking-wider">End of Ledger</span>
                      <div className="flex gap-1">
                        <div className="w-1 h-1 rounded-full bg-slate-200" />
                        <div className="w-1 h-1 rounded-full bg-slate-200" />
                        <div className="w-1 h-1 rounded-full bg-slate-200" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Minimal Process Footer */}
          <div className="bg-gradient-to-r from-white via-indigo-50/20 to-white border-t border-indigo-100/50 px-3 py-1.5 flex items-center justify-between text-slate-300 pointer-events-none sticky bottom-0 z-20 backdrop-blur-sm shadow-[0_-2px_10px_rgba(99,102,241,0.05)]">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <Building2 size={10} className="text-slate-400" />
                <span className="text-[7px] font-black text-slate-400 uppercase tracking-wider">Trust Nagpur - Asset Protection</span>
              </div>
              <div className="hidden sm:flex items-center gap-1">
                <Server size={10} className="text-indigo-300" />
                <span className="text-[7px] font-black text-slate-400 uppercase tracking-wider">Core Database Node V14.0.2</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5 text-indigo-500/70">
                <ShieldCheck size={10} className="drop-shadow-[0_0_4px_rgba(99,102,241,0.3)]" />
                <span className="text-[7px] font-black uppercase">FIPS Compliant</span>
              </div>
              <div className="w-px h-2 bg-slate-200"></div>
              <span className="text-[7px] font-bold text-slate-300 uppercase tracking-wider">SYS_BACKUP_v2.0</span>
            </div>
          </div>

        </Spin>

        {/* Floating Backup Progress Overlay */}
        <AnimatePresence>
          {isBackingUp && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[100] flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-gradient-to-br from-white via-indigo-50/30 to-white w-full max-w-md rounded-[2rem] p-6 shadow-2xl shadow-indigo-200/50 border border-indigo-100/50 space-y-5"
              >
                <div className="text-center space-y-3">
                  <div className="mx-auto w-20 h-20 bg-gradient-to-br from-indigo-50 via-purple-50 to-indigo-50 rounded-[1.5rem] flex items-center justify-center text-indigo-600 relative overflow-hidden shadow-lg shadow-indigo-200/50 border border-indigo-100">
                    <motion.div
                      animate={{
                        rotate: 360,
                      }}
                      transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: "linear"
                      }}
                      className="absolute inset-0 border-4 border-transparent border-t-indigo-600 rounded-full opacity-30 shadow-[0_0_20px_rgba(99,102,241,0.5)]"
                    />
                    <Database size={32} className="relative z-10 drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-800 via-indigo-900 to-slate-800 tracking-tight uppercase">Snapshot in Progress</h2>
                    <p className="text-[10px] text-indigo-600/70 font-bold uppercase tracking-widest mt-0.5">Serializing Database State to Archive</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-end">
                    <span className="text-[9px] font-black text-indigo-600/70 uppercase tracking-widest">System Progress</span>
                    <span className="text-[12px] font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">{backupProgress}%</span>
                  </div>
                  <div className="h-3 w-full bg-gradient-to-r from-slate-100 via-indigo-50 to-slate-100 rounded-full overflow-hidden p-0.5 border border-indigo-200 shadow-inner">
                    <motion.div
                      className="h-full bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 rounded-full shadow-lg shadow-indigo-300/50"
                      initial={{ width: 0 }}
                      animate={{ width: `${backupProgress}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 shadow-sm">
                    <div className="text-[9px] font-black text-indigo-600/70 uppercase mb-1">Source Node</div>
                    <div className="text-[10px] font-bold text-indigo-900 uppercase">{dbInfo?.database}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 shadow-sm">
                    <div className="text-[9px] font-black text-emerald-600/70 uppercase mb-1">Archive Format</div>
                    <div className="text-[10px] font-bold text-emerald-900 uppercase">SQL Dump</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 justify-center text-[10px] font-bold text-indigo-600/70 uppercase">
                  <Clock size={12} className="text-indigo-500" />
                  Estimated Time: ~45 Seconds
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </ConfigProvider>
  );
};

export default DatabaseBackup;
