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
import { ConfigProvider, Tooltip } from 'antd';

interface RoleManagementProps {
  className?: string;
}

const MetricBadge: React.FC<{ icon: LucideIcon, label: string, value: string, colorClass: string }> = ({
  icon: Icon, label, value, colorClass
}) => (
  <div className="bg-white border border-slate-100 rounded-lg p-2 shadow-sm flex items-center gap-2 transition-all hover:shadow-md border-b-2 group">
    <div className={`p-1.5 rounded-md ${colorClass} group-hover:scale-105 transition-transform`}>
      <Icon size={14} />
    </div>
    <div className="min-w-0">
      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tight leading-none mb-0.5 whitespace-nowrap overflow-hidden text-ellipsis">{label}</p>
      <p className="text-xs font-black text-slate-800 leading-none">{value}</p>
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
      alert('Action Required: Please assign a user level to finalize rights.');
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
      <div className={`h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 ${className} overflow-hidden`}>

        {/* Compact Control Header */}
        <div className="bg-white border-b border-slate-200 px-3 py-1.5 flex items-center justify-between gap-2 z-10 shadow-sm transition-all">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg text-white shadow-md shadow-indigo-100 ring-2 ring-indigo-50">
              <ShieldCheck size={16} />
            </div>
            <div>
              <h1 className="text-sm font-black text-slate-800 tracking-tight leading-tight uppercase">Role Governance</h1>
              <div className="flex items-center gap-1.5 text-[8px] font-bold text-slate-500 uppercase tracking-widest leading-none">
                <Building2 size={8} className="text-indigo-500" /> Default Access Matrix
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={resetForm}
              className="px-2 py-1 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1.5 group"
            >
              <RotateCcw size={12} className="group-hover:-rotate-90 transition-transform" />
              Reset
            </button>
            <button
              onClick={handleSave}
              disabled={!selectedUserLevel}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-lg text-[10px] font-black shadow-md shadow-indigo-100 transition-all flex items-center gap-1.5 transform active:scale-95 disabled:cursor-not-allowed uppercase"
            >
              <Save size={14} />
              Authorize Rights
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto px-3 py-2 space-y-2">
          <div className="max-w-7xl mx-auto space-y-2">

            {/* Ultra-Compact Summary Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
              <MetricBadge
                icon={LayoutGrid}
                label="Total Subsystems"
                value={`${getTotalRightsCount()} Active`}
                colorClass="bg-indigo-50 text-indigo-600 border-indigo-400"
              />
              <MetricBadge
                icon={UserCheck}
                label="Selected"
                value={`${getSelectedRightsCount()} Units`}
                colorClass="bg-emerald-50 text-emerald-600 border-emerald-400"
              />
              <MetricBadge
                icon={ShieldAlert}
                label="Restricted"
                value={`${getTotalRightsCount() - getSelectedRightsCount()} Revoked`}
                colorClass="bg-rose-50 text-rose-600 border-rose-400"
              />
              <MetricBadge
                icon={CheckCircle2}
                label="Control Status"
                value={selectedUserLevel ? 'Active Policy' : 'No Policy'}
                colorClass="bg-blue-50 text-blue-600 border-blue-400"
              />
            </div>

            {/* Tight Level Selection */}
            <div className="bg-white border border-slate-200 rounded-xl p-2 shadow-sm flex items-center gap-3 animate-in fade-in slide-in-from-left-2 duration-400">
              <div className="flex-1 space-y-0.5">
                <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                  <Lock size={10} className="text-indigo-500" /> Control Hierarchy
                </label>
                <div className="relative group">
                  <select
                    value={selectedUserLevel}
                    onChange={(e) => updateUserLevel(e.target.value)}
                    className="w-full h-8 bg-slate-50 border border-slate-200 rounded-lg px-3 text-[11px] font-bold text-indigo-600 outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all cursor-pointer hover:bg-slate-100 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%236366f1%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%222%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1rem_1rem] bg-[right_0.5rem_center] bg-no-repeat pr-8"
                  >
                    {userLevels.map((level) => (
                      <option key={level.value} value={level.value} className="bg-white text-slate-800 font-bold">
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <Tooltip title="Create New Role Level" placement="top">
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="h-8 w-8 flex items-center justify-center bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg transition-all self-end shadow-sm border border-indigo-100"
                >
                  <MoreHorizontal size={14} className="rotate-90" />
                </button>
              </Tooltip>
            </div>

            {/* Permissions Master Matrix - High Density */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-lg flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500 overflow-hidden">
              <div className="bg-slate-50 border-b border-slate-100 px-3 py-1.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="bg-white p-1.5 rounded-lg shadow-sm text-indigo-600 ring-1 ring-slate-200">
                    <Menu size={14} />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-slate-800 tracking-tight uppercase">
                      Subsystem Matrix
                    </h3>
                    <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1 leading-none mt-0.5">
                      <Database size={8} /> Modular Grid
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-1 px-2 py-0.5 bg-white border border-slate-200 rounded-full text-[8px] font-black text-slate-500">
                    <div className="w-1 h-1 bg-indigo-500 rounded-full animate-pulse"></div>
                    DYNAMIC
                  </div>
                  <div className="flex gap-1.5">
                    <Tooltip title="All" placement="top">
                      <button
                        onClick={handleSelectAll}
                        className="w-7 h-7 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-lg transition-all flex items-center justify-center shadow-sm border border-emerald-100"
                      >
                        <CheckSquare size={14} />
                      </button>
                    </Tooltip>
                    <Tooltip title="None" placement="top">
                      <button
                        onClick={handleDeselectAll}
                        className="w-7 h-7 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white rounded-lg transition-all flex items-center justify-center shadow-sm border border-rose-100"
                      >
                        <Square size={14} />
                      </button>
                    </Tooltip>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-auto max-h-[calc(100vh-280px)]">
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-[1px] bg-slate-100">
                  {formData.menuRights.map((right: MenuRight) => (
                    <div
                      key={right.id}
                      onClick={() => toggleMenuRight(right.id)}
                      className={`group p-2.5 flex items-center gap-2.5 cursor-pointer transition-all relative overflow-hidden bg-white ${right.isSelected
                        ? 'bg-indigo-50/50 hover:bg-indigo-100/40'
                        : 'hover:bg-slate-50'
                        }`}
                    >
                      {right.isSelected && (
                        <div className="absolute top-0 left-0 w-0.5 h-full bg-indigo-500"></div>
                      )}

                      <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${right.isSelected
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'border-slate-300 bg-white group-hover:border-indigo-400 shadow-inner'
                        }`}>
                        {right.isSelected && <CheckSquare size={10} strokeWidth={4} />}
                      </div>

                      <div className="flex-1 min-w-0 space-y-0.5">
                        <div className="flex items-center justify-between">
                          <span className={`text-[7px] font-black uppercase tracking-tighter leading-none ${right.isSelected ? 'text-indigo-600' : 'text-slate-400'
                            }`}>
                            ID {right.code}
                          </span>
                        </div>
                        <h4 className={`text-[10px] font-bold transition-colors leading-tight truncate ${right.isSelected ? 'text-indigo-900' : 'text-slate-600 group-hover:text-slate-900'
                          }`}>
                          {right.description}
                        </h4>
                      </div>
                      <ChevronRight size={10} className={`transition-all shrink-0 ${right.isSelected ? 'text-indigo-300 opacity-100' : 'opacity-0'
                        }`} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Minimal Policy Footer */}
              <div className="bg-slate-900 px-4 py-2 text-white relative flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div className="bg-white/10 p-1 rounded-md">
                    <ShieldCheck size={12} className="text-indigo-400" />
                  </div>
                  <p className="text-[9px] text-slate-400 font-bold leading-none">
                    Syncing <span className="text-white">{selectedUserLevel || 'Global'}</span> Policy
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-tighter leading-none">GRANTED</span>
                    <span className="text-sm font-black text-emerald-400 leading-none">{getSelectedRightsCount()}</span>
                  </div>
                  <div className="w-px h-6 bg-slate-800"></div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-tighter leading-none">TOTAL</span>
                    <span className="text-sm font-black text-white leading-none">{getTotalRightsCount()}</span>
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
