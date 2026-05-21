// page/RoleManagement.tsx

import React from 'react';
import {
  MoreHorizontal,
  Save,
  RotateCcw,
  CheckSquare,
  Square,
  ShieldCheck,
  UserCheck,
  LayoutGrid,
  ShieldAlert,
  ChevronRight,
  Database,
  Building2,
  LucideIcon,
  CheckCircle2,
  Lock,
  Menu
} from 'lucide-react';
import { useDefaultRights } from '../hook/useDefaultRights';
import type { MenuRight } from '../interface/types';
import { ConfigProvider, Tooltip, message } from 'antd';

interface RoleManagementProps {
  className?: string;
}

const MetricBadge: React.FC<{ icon: LucideIcon, label: string, value: string }> = ({
  icon: Icon, label, value
}) => (
  <div className="bg-white border-2 border-slate-200 rounded-lg p-1 shadow-sm flex items-center gap-1.5 transition-all hover:shadow-md group">
    <div className="p-1 rounded-md bg-slate-50 text-slate-600 group-hover:scale-105 transition-transform">
      <Icon size={12} />
    </div>
    <div className="min-w-0">
      <p className="text-[7px] font-black text-slate-500 uppercase tracking-tight leading-none mb-0.5 whitespace-nowrap overflow-hidden text-ellipsis">{label}</p>
      <p className="text-[9px] font-black text-slate-900 leading-none">{value}</p>
    </div>
  </div>
);

const RoleManagement: React.FC<RoleManagementProps> = ({
  className = ''
}) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [newRoleName, setNewRoleName] = React.useState('');

  const {
    formData,
    selectedUserLevel,
    updateUserLevel,
    toggleMenuRight,
    toggleAllRights,
    saveDefaultRights,
    resetForm,
    getSelectedRightsCount,
    getTotalRightsCount,
    createRole,
    userLevels: dynamicUserLevels
  } = useDefaultRights();

  // Mapping for premium labels
  const roleLabelMap: Record<string, string> = {
    'SYSTEM': 'System Administrator',
    'ADMINISTRATOR': 'Global Administrator',
    'BRANCH MANAGER': 'Branch Executive',
    'OFFICER': 'Systems Officer',
    'PASSING OFFICER': 'Authorizing Officer',
    'CLERK': 'Administrative Clerk',
    'AUDITOR': 'Compliance Auditor',
    'CASHIER': 'Financial Cashier',
    'DATA OPERATOR': 'Information Operator',
    'USER': 'Standard User'
  };

  const userLevels = [
    { value: '', label: 'Select Control Level' },
    ...dynamicUserLevels.map(l => ({
      value: l.value,
      label: roleLabelMap[l.label.toUpperCase()] || l.label
    }))
  ];

  const handleSelectAll = () => {
    toggleAllRights(true);
  };

  const handleDeselectAll = () => {
    toggleAllRights(false);
  };

  const handleSave = () => {
    if (!selectedUserLevel) {
      message.warning('Action Required: Please assign a user level to finalize rights.');
      return;
    }
    saveDefaultRights();
  };

  const handleCreateRole = async () => {
    if (!newRoleName.trim()) return;
    await createRole(newRoleName);
    setNewRoleName('');
    setIsCreateModalOpen(false);
  };



  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#4f46e5', // indigo-600
          borderRadius: 8,
        },
      }}
    >
      <div className={`h-screen flex flex-col bg-gradient-to-br from-slate-50 via-white to-slate-50 font-sans selection:bg-indigo-100 ${className} overflow-hidden`}>

        {/* Ultra-Compact Control Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 border-b border-slate-700 px-2 py-1 flex items-center justify-between gap-1.5 z-10 shadow-lg transition-all">
          <div className="flex items-center gap-1.5">
            <div className="bg-white/10 p-1 rounded-lg text-white backdrop-blur-sm">
              <ShieldCheck size={12} />
            </div>
            <div>
              <h1 className="text-[10px] font-black text-white tracking-tight leading-tight uppercase">Role Governance</h1>
              <div className="flex items-center gap-1 text-[7px] font-bold text-slate-300 uppercase tracking-wider leading-none">
                <Building2 size={7} className="text-indigo-300" /> Default Access Matrix
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={resetForm}
              className="px-2 py-0.5 h-5 text-slate-300 hover:text-white hover:bg-white/10 rounded text-[7px] font-bold transition-all flex items-center gap-1 group"
            >
              <RotateCcw size={10} className="group-hover:-rotate-90 transition-transform" />
              Reset
            </button>
            <button
              onClick={handleSave}
              disabled={!selectedUserLevel}
              className="px-2 py-0.5 h-5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-600 disabled:text-slate-400 text-white rounded text-[7px] font-black shadow-md transition-all flex items-center gap-1 transform active:scale-95 disabled:cursor-not-allowed uppercase"
            >
              <Save size={10} />
              Authorize
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto px-2 py-1.5 space-y-1.5">
          <div className="max-w-7xl mx-auto space-y-1.5">

            {/* Ultra-Compact Summary Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 animate-in fade-in slide-in-from-top-2 duration-300">
              <MetricBadge
                icon={LayoutGrid}
                label="Total Subsystems"
                value={`${getTotalRightsCount()} Active`}
              />
              <MetricBadge
                icon={UserCheck}
                label="Selected"
                value={`${getSelectedRightsCount()} Units`}
              />
              <MetricBadge
                icon={ShieldAlert}
                label="Restricted"
                value={`${getTotalRightsCount() - getSelectedRightsCount()} Revoked`}
              />
              <MetricBadge
                icon={CheckCircle2}
                label="Control Status"
                value={selectedUserLevel ? 'Active Policy' : 'No Policy'}
              />
            </div>

            {/* Ultra-Compact Level Selection */}
            <div className="bg-white border-2 border-slate-200 rounded-lg p-1.5 shadow-sm flex items-center gap-2 animate-in fade-in slide-in-from-left-2 duration-400">
              <div className="flex-1 space-y-0.5">
                <label className="text-[7px] font-black text-slate-600 uppercase tracking-wider flex items-center gap-1 ml-0.5">
                  <Lock size={8} className="text-slate-600" /> Control Hierarchy
                </label>
                <div className="relative group">
                  <select
                    value={selectedUserLevel}
                    onChange={(e) => updateUserLevel(e.target.value)}
                    className="w-full h-6 bg-slate-50 border-2 border-slate-200 rounded-lg px-2 text-[10px] font-black text-slate-900 outline-none focus:ring-2 focus:ring-slate-400 focus:bg-white transition-all cursor-pointer hover:bg-slate-100 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%236b7280%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%222%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-[length:0.875rem_0.875rem] bg-[right_0.25rem_center] bg-no-repeat pr-6"
                  >
                    {userLevels.map((level) => (
                      <option key={level.value} value={level.value} className="bg-white text-slate-900 font-bold">
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <Tooltip title="Create New Role Level" placement="top">
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="h-6 w-6 flex items-center justify-center bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-lg transition-all self-end shadow-sm border-2 border-slate-200"
                >
                  <MoreHorizontal size={12} className="rotate-90" />
                </button>
              </Tooltip>
            </div>

            {/* Ultra-Compact Permissions Master Matrix */}
            <div className="bg-white border-2 border-slate-200 rounded-lg shadow-md flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500 overflow-hidden">
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200 px-2 py-1 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className="bg-white p-1 rounded-md shadow-sm text-slate-600 ring-1 ring-slate-200">
                    <Menu size={10} />
                  </div>
                  <div>
                    <h3 className="text-[9px] font-black text-slate-900 tracking-tight uppercase">
                      Subsystem Matrix
                    </h3>
                    <p className="text-[7px] text-slate-600 font-bold uppercase tracking-wider flex items-center gap-0.5 leading-none mt-0.5">
                      <Database size={7} /> Modular Grid
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 bg-white border border-slate-200 rounded-full text-[7px] font-black text-slate-600">
                    <div className="w-0.5 h-0.5 bg-indigo-500 rounded-full animate-pulse"></div>
                    DYNAMIC
                  </div>
                  <div className="flex gap-1">
                    <Tooltip title="All" placement="top">
                      <button
                        onClick={handleSelectAll}
                        className="w-6 h-6 bg-slate-50 text-slate-600 hover:bg-slate-700 hover:text-white rounded-md transition-all flex items-center justify-center shadow-sm border-2 border-slate-200"
                      >
                        <CheckSquare size={12} />
                      </button>
                    </Tooltip>
                    <Tooltip title="None" placement="top">
                      <button
                        onClick={handleDeselectAll}
                        className="w-6 h-6 bg-slate-50 text-slate-600 hover:bg-slate-700 hover:text-white rounded-md transition-all flex items-center justify-center shadow-sm border-2 border-slate-200"
                      >
                        <Square size={12} />
                      </button>
                    </Tooltip>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-auto max-h-[calc(100vh-200px)] scrollbar-thin scrollbar-thumb-indigo-500 scrollbar-track-slate-100">
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-[1px] bg-slate-100">
                  {formData.menuRights.map((right: MenuRight) => (
                    <div
                      key={right.id}
                      onClick={() => toggleMenuRight(right.id)}
                      className={`group p-1.5 flex items-center gap-1.5 cursor-pointer transition-all relative overflow-hidden bg-white ${right.isSelected
                        ? 'bg-slate-50 hover:bg-slate-100'
                        : 'hover:bg-slate-50'
                        }`}
                    >
                      {right.isSelected && (
                        <div className="absolute top-0 left-0 w-0.5 h-full bg-slate-600"></div>
                      )}

                      <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-all ${right.isSelected
                        ? 'bg-slate-700 border-slate-700 text-white'
                        : 'border-slate-300 bg-white group-hover:border-slate-400 shadow-inner'
                        }`}>
                        {right.isSelected && <CheckSquare size={9} strokeWidth={4} />}
                      </div>

                      <div className="flex-1 min-w-0 space-y-0.5">
                        <div className="flex items-center justify-between">
                          <span className={`text-[7px] font-black uppercase tracking-tight leading-none ${right.isSelected ? 'text-slate-700' : 'text-slate-500'
                            }`}>
                            ID {right.code}
                          </span>
                        </div>
                        <h4 className={`text-[9px] font-black transition-colors leading-tight truncate ${right.isSelected ? 'text-slate-900' : 'text-slate-600 group-hover:text-slate-900'
                          }`}>
                          {right.description}
                        </h4>
                      </div>
                      <ChevronRight size={9} className={`transition-all shrink-0 ${right.isSelected ? 'text-slate-400 opacity-100' : 'opacity-0'
                        }`} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Ultra-Compact Policy Footer */}
              <div className="bg-slate-800 px-2 py-1 text-white relative flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <div className="bg-white/10 p-0.5 rounded-md">
                    <ShieldCheck size={10} className="text-slate-400" />
                  </div>
                  <p className="text-[8px] text-slate-400 font-bold leading-none">
                    Syncing <span className="text-white font-black">{selectedUserLevel || 'Global'}</span> Policy
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <span className="text-[7px] font-black text-slate-500 uppercase tracking-tight leading-none">GRANTED</span>
                    <span className="text-[10px] font-black text-white leading-none">{getSelectedRightsCount()}</span>
                  </div>
                  <div className="w-px h-4 bg-slate-700"></div>
                  <div className="flex items-center gap-1">
                    <span className="text-[7px] font-black text-slate-500 uppercase tracking-tight leading-none">TOTAL</span>
                    <span className="text-[10px] font-black text-white leading-none">{getTotalRightsCount()}</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Create Role Modal */}
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md space-y-4 animate-in zoom-in-95 duration-200">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="bg-indigo-100 p-2 rounded-xl text-indigo-600">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-800 tracking-tight uppercase">Establish New Role</h3>
                  <p className="text-xs text-slate-500 font-bold">Define a new control hierarchy level</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Role Designation</label>
                <input
                  autoFocus
                  type="text"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  placeholder="e.g. SENIOR AUDITOR"
                  className="w-full h-11 bg-slate-50 border-2 border-slate-100 rounded-xl px-4 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all uppercase placeholder:normal-case placeholder:font-medium"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="flex-1 h-10 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-black uppercase tracking-wide transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateRole}
                  disabled={!newRoleName.trim()}
                  className="flex-1 h-10 bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-xs font-black uppercase tracking-wide shadow-lg shadow-indigo-100 transition-all"
                >
                  Create Level
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </ConfigProvider>
  );
};

export default RoleManagement;

// Ultra-Compact Scrollbar Styles
const styles = `
  .scrollbar-thin::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }
  .scrollbar-thin::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 3px;
  }
  .scrollbar-thin::-webkit-scrollbar-thumb {
    background: #6366f1;
    border-radius: 3px;
  }
  .scrollbar-thin::-webkit-scrollbar-thumb:hover {
    background: #4f46e5;
  }
  .scrollbar-track-slate-100::-webkit-scrollbar-track {
    background: #f1f5f9;
  }
  .scrollbar-thumb-indigo-500::-webkit-scrollbar-thumb {
    background: #6366f1;
  }
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}
