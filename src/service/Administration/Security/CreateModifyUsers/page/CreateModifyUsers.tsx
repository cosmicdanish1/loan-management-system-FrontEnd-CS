// page/CreateModifyUsers.tsx

import React, { useState } from 'react';
import {
  ChevronRight,
  ChevronsRight,
  ChevronLeft,
  ChevronsLeft,
  Save,
  RotateCcw,
  ShieldCheck,
  User,
  Lock,
  Shield,
  Key,
  ShieldAlert,
  Fingerprint,
  UserCheck,
  Settings2,
  LockKeyhole,
  Search
} from 'lucide-react';
import { useUserManagement } from '../hook/useUserManagement';
import type { UserLevel } from '../interface/types';
import { ConfigProvider, Tooltip, Modal } from 'antd';
import UserLookup from '@/components/shared/UserLookup/UserLookup';

interface CreateModifyUsersProps {
  className?: string;
}

const CreateModifyUsers: React.FC<CreateModifyUsersProps> = ({
  className = ''
}) => {
  const {
    formData,
    selectedDefaultRights,
    selectedRightsAllot,
    setSelectedDefaultRights,
    setSelectedRightsAllot,
    updateFormData,
    moveRights,
    moveAllRights,
    resetForm,
    saveUser,
    isUpdating,
    fetchUser,
    loadUser
  } = useUserManagement();

  const [isLookupVisible, setIsLookupVisible] = useState(false);

  const userLevels: { value: UserLevel | '', label: string }[] = [
    { value: '', label: 'Select Level' },
    { value: 'system', label: 'SYSTEM' },
    { value: 'administrator', label: 'ADMINISTRATOR' },
    { value: 'branch_manager', label: 'BRANCH MANAGER' },
    { value: 'officer', label: 'OFFICER' },
    { value: 'passing_officer', label: 'PASSING OFFICER' },
    { value: 'clerk', label: 'CLERK' },
    { value: 'auditor', label: 'AUDITOR' },
    { value: 'cashier', label: 'CASHIER' },
    { value: 'user', label: 'USER' }
  ];


  const handleDefaultRightsSelection = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = Array.from(e.target.selectedOptions, option => option.value);
    setSelectedDefaultRights(selected);
  };

  const handleRightsAllotSelection = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = Array.from(e.target.selectedOptions, option => option.value);
    setSelectedRightsAllot(selected);
  };

  const handleMoveSelected = (direction: 'right' | 'left') => {
    if (direction === 'right') {
      moveRights('default', 'allot');
    } else {
      moveRights('allot', 'default');
    }
  };

  const handleMoveAll = (direction: 'right' | 'left') => {
    if (direction === 'right') {
      moveAllRights('default', 'allot');
    } else {
      moveAllRights('allot', 'default');
    }
  };

  const handleSave = async () => {
    await saveUser();
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#4f46e5', // indigo-600
          borderRadius: 12,
        },
      }}
    >
      <div className={`min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-white to-slate-50 font-sans selection:bg-indigo-100 ${className}`}>

        {/* Ultra-Compact Security Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 border-b border-slate-700 px-2 py-1 flex flex-col md:flex-row md:items-center justify-between gap-1.5 sticky top-0 z-10 shadow-lg transition-all">
          <div className="flex items-center gap-2">
            <div className="bg-white/10 p-1 rounded-lg text-white backdrop-blur-sm">
              <ShieldCheck size={14} />
            </div>
            <div>
              <h1 className="text-[10px] font-black text-white tracking-tight leading-none uppercase">CREATE/MODIFY USER</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[7px] font-bold text-slate-300 uppercase tracking-wider">
                <Fingerprint size={8} className="text-indigo-300" /> User Access Management
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsLookupVisible(true)}
              className="px-2 py-0.5 h-5 bg-white/10 text-white hover:bg-white/20 rounded text-[7px] font-black transition-all flex items-center gap-1"
            >
              <Search size={10} />
              SEARCH
            </button>
            <button
              onClick={resetForm}
              className="px-2 py-0.5 h-5 text-slate-300 hover:text-white hover:bg-white/10 rounded text-[7px] font-bold transition-all flex items-center gap-1 group"
            >
              <RotateCcw size={10} className="group-hover:-rotate-90 transition-transform" />
              Reset
            </button>
            <button
              onClick={handleSave}
              className="px-2 py-0.5 h-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[7px] font-black shadow-md transition-all flex items-center gap-1 transform active:scale-95"
            >
              <Save size={10} />
              {isUpdating ? 'UPDATE' : 'SAVE'}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-2">
          <div className="max-w-6xl mx-auto space-y-2">

            {/* Ultra-Compact Split Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 items-start">

              {/* Ultra-Compact Profile Configuration */}
              <div className="lg:col-span-5 space-y-2 animate-in fade-in slide-in-from-left-2 duration-300">
                <div className="bg-white border-2 border-slate-200 rounded-lg p-2 shadow-md relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-2 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-700">
                    <User size={60} strokeWidth={1} />
                  </div>

                  <div className="flex items-center gap-1.5 mb-2">
                    <div className="bg-slate-50 p-1 rounded-md text-slate-600">
                      <UserCheck size={12} />
                    </div>
                    <h3 className="text-[9px] font-black text-slate-900 tracking-tight uppercase">Identity Profile</h3>
                  </div>

                  <div className="space-y-2">
                    <div className="space-y-0.5">
                      <label className="text-[8px] font-black text-slate-600 uppercase tracking-wider flex items-center gap-1 ml-0.5">
                        <Key size={10} className="text-slate-600" /> User Name
                      </label>
                      <div className="flex gap-1 group">
                        <div className="relative flex-1">
                          <User size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
                          <input
                            type="text"
                            value={formData.username}
                            onChange={(e) => updateFormData('username', e.target.value)}
                            onBlur={() => formData.username && fetchUser()}
                            className="w-full h-6 bg-slate-50 border-2 border-slate-200 rounded-lg pl-7 pr-2 text-[10px] font-black text-slate-900 outline-none focus:ring-2 focus:ring-slate-400 focus:bg-white transition-all"
                            placeholder="e.g. admin_pro_01"
                          />
                        </div>
                        <button
                          onClick={() => setIsLookupVisible(true)}
                          className="h-6 px-2 bg-slate-800 border-2 border-slate-800 text-white rounded-lg hover:bg-slate-700 transition-all flex items-center justify-center active:scale-95"
                          title="Search Identities"
                        >
                          <Search size={12} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="space-y-0.5">
                        <label className="text-[8px] font-black text-slate-600 uppercase tracking-wider flex items-center gap-1 ml-0.5">
                          <Lock size={10} className="text-slate-600" /> Password
                        </label>
                        <div className="relative group">
                          <LockKeyhole size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
                          <input
                            type="password"
                            value={formData.password}
                            onChange={(e) => updateFormData('password', e.target.value)}
                            className="w-full h-6 bg-slate-50 border-2 border-slate-200 rounded-lg pl-7 pr-2 text-[10px] font-black text-slate-900 outline-none focus:ring-2 focus:ring-slate-400 focus:bg-white transition-all font-mono"
                            placeholder={isUpdating ? '•••• (blank=keep)' : '••••••••'}
                          />
                        </div>
                      </div>
                      <div className="space-y-0.5">
                        <label className="text-[8px] font-black text-slate-600 uppercase tracking-wider flex items-center gap-1 ml-0.5">
                          <Shield size={10} className="text-slate-600" /> Confirm Password
                        </label>
                        <input
                          type="password"
                          value={formData.confirmPassword}
                          onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                          className="w-full h-6 bg-slate-50 border-2 border-slate-200 rounded-lg px-2 text-[10px] font-black text-slate-900 outline-none focus:ring-2 focus:ring-slate-400 focus:bg-white transition-all font-mono"
                          placeholder="••••••••"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white border-2 border-slate-200 rounded-lg p-2 shadow-md space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
                    <div className="space-y-0.5">
                      <label className="text-[8px] font-black text-slate-600 uppercase tracking-wider flex items-center gap-1 ml-0.5">
                        <ShieldAlert size={10} className="text-slate-600" /> User Level
                      </label>
                      <select
                        value={formData.userLevel}
                        onChange={(e) => updateFormData('userLevel', e.target.value)}
                        className="w-full h-6 bg-slate-50 border-2 border-slate-200 rounded-lg px-2 text-[10px] font-black text-slate-900 outline-none focus:ring-2 focus:ring-slate-400 transition-all cursor-pointer hover:bg-slate-100 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%236b7280%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1rem_1rem] bg-[right_0.25rem_center] bg-no-repeat"
                      >
                        {userLevels.map((level) => (
                          <option key={level.value} value={level.value} className="font-bold">
                            {level.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="relative flex flex-col items-center justify-center p-1.5 bg-slate-50 rounded-lg border-2 border-slate-200 group cursor-pointer active:scale-95 transition-all">
                      <input
                        type="checkbox"
                        id="allowTransactions"
                        checked={formData.allowPassTransactions}
                        onChange={(e) => updateFormData('allowPassTransactions', e.target.checked)}
                        className="peer absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-sm text-slate-500 peer-checked:text-slate-700 peer-checked:bg-white peer-checked:ring-2 peer-checked:ring-slate-300 transition-all mb-0.5">
                        <Fingerprint size={14} />
                      </div>
                      <span className="text-[7px] font-black text-slate-600 uppercase tracking-tight peer-checked:text-slate-900 transition-colors">
                        Transaction Auth
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ultra-Compact Rights Access Matrix */}
              <div className="lg:col-span-7 bg-white border-2 border-slate-200 rounded-lg p-2 shadow-md animate-in fade-in slide-in-from-right-2 duration-300 relative overflow-hidden">
                <div className="absolute top-0 right-0 m-4 opacity-[0.03] pointer-events-none">
                  <ShieldCheck size={120} strokeWidth={1} />
                </div>

                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <div className="bg-slate-50 p-1 rounded-md text-slate-600">
                      <Settings2 size={12} />
                    </div>
                    <div>
                      <h3 className="text-[9px] font-black text-slate-900 tracking-tight uppercase">Access Privilege Matrix</h3>
                      <p className="text-[7px] text-slate-600 font-bold uppercase tracking-wider mt-0.5">Control hierarchical permissions</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">

                  {/* Ultra-Compact Available Permissions Pool */}
                  <div className="md:col-span-5 space-y-1">
                    <div className="flex items-center justify-between px-1">
                      <label className="text-[8px] font-black text-slate-600 uppercase tracking-wider">Available Rights</label>
                      <span className="text-[7px] font-black bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full">{formData.availablePermissions.length} POOL</span>
                    </div>
                    <select
                      multiple
                      value={selectedDefaultRights}
                      onChange={handleDefaultRightsSelection}
                      className="w-full h-64 px-1.5 py-1.5 bg-slate-50 border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-900 outline-none focus:ring-2 focus:ring-slate-400 focus:bg-white transition-all scrollbar-thin overflow-y-auto"
                    >
                      {formData.availablePermissions.map((right: string, index: number) => (
                        <option key={index} value={right} className="px-2 py-1 my-0.5 rounded-md cursor-pointer hover:bg-slate-200 transition-colors checked:bg-slate-700 checked:text-white">
                          {right}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Ultra-Compact Matrix Transfer Control */}
                  <div className="md:col-span-2 flex md:flex-col items-center justify-center gap-1 pt-3">
                    <div className="bg-slate-50 p-1 rounded-lg border-2 border-slate-200 flex md:flex-col gap-1 shadow-sm">
                      <Tooltip title="Move Selected" placement="right">
                        <button
                          onClick={() => handleMoveSelected('right')}
                          disabled={selectedDefaultRights.length === 0}
                          className="w-7 h-7 bg-white hover:bg-slate-700 hover:text-white text-slate-600 border border-slate-200 rounded-md shadow-sm disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-slate-400 transition-all flex items-center justify-center transform active:scale-90"
                        >
                          <ChevronRight size={14} />
                        </button>
                      </Tooltip>
                      <Tooltip title="Move All" placement="right">
                        <button
                          onClick={() => handleMoveAll('right')}
                          disabled={formData.availablePermissions.length === 0}
                          className="w-7 h-7 bg-white hover:bg-slate-700 hover:text-white text-slate-600 border border-slate-200 rounded-md shadow-sm disabled:opacity-30 transition-all flex items-center justify-center transform active:scale-90"
                        >
                          <ChevronsRight size={14} />
                        </button>
                      </Tooltip>
                      <div className="h-px w-4 md:w-full md:h-px bg-slate-300 mx-1 my-0.5"></div>
                      <Tooltip title="Remove Selected" placement="left">
                        <button
                          onClick={() => handleMoveSelected('left')}
                          disabled={selectedRightsAllot.length === 0}
                          className="w-7 h-7 bg-white hover:bg-slate-700 hover:text-white text-slate-600 border border-slate-200 rounded-md shadow-sm disabled:opacity-30 transition-all flex items-center justify-center transform active:scale-90"
                        >
                          <ChevronLeft size={14} />
                        </button>
                      </Tooltip>
                      <Tooltip title="Remove All" placement="left">
                        <button
                          onClick={() => handleMoveAll('left')}
                          disabled={formData.assignedPermissions.length === 0}
                          className="w-7 h-7 bg-white hover:bg-slate-700 hover:text-white text-slate-600 border border-slate-200 rounded-md shadow-sm disabled:opacity-30 transition-all flex items-center justify-center transform active:scale-90"
                        >
                          <ChevronsLeft size={14} />
                        </button>
                      </Tooltip>
                    </div>
                  </div>

                  {/* Ultra-Compact Allotted Privileges Matrix */}
                  <div className="md:col-span-5 space-y-1">
                    <div className="flex items-center justify-between px-1">
                      <label className="text-[8px] font-black text-slate-600 uppercase tracking-wider">Active Privileges</label>
                      <span className="text-[7px] font-black bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full">{formData.assignedPermissions.length} GRANTED</span>
                    </div>
                    <select
                      multiple
                      value={selectedRightsAllot}
                      onChange={handleRightsAllotSelection}
                      className="w-full h-64 px-1.5 py-1.5 bg-slate-50 border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-900 outline-none focus:ring-2 focus:ring-slate-400 focus:bg-white transition-all scrollbar-thin overflow-y-auto"
                    >
                      {formData.assignedPermissions.map((right: string, index: number) => (
                        <option key={index} value={right} className="px-2 py-1 my-0.5 rounded-md cursor-pointer hover:bg-slate-200 transition-colors checked:bg-slate-700 checked:text-white">
                          {right}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Ultra-Compact Guidelines */}
            <div className="bg-white border-2 border-slate-200 rounded-lg p-2 shadow-sm relative overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div className="flex gap-1.5">
                  <div className="bg-slate-50 p-1 rounded-md h-fit">
                    <ShieldCheck size={14} className="text-slate-600" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[7px] font-black text-slate-600 uppercase tracking-wider leading-none">Access Control</p>
                    <p className="text-[9px] text-slate-600 leading-tight font-bold">User levels strictly define the organizational scope. Administrators have full system overrides, while Managers focus on tactical operations.</p>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <div className="bg-slate-50 p-1 rounded-md h-fit">
                    <Fingerprint size={14} className="text-slate-600" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[7px] font-black text-slate-600 uppercase tracking-wider leading-none">Transaction Verification</p>
                    <p className="text-[9px] text-slate-600 leading-tight font-bold">Enabling 'Transaction Auth' allows users to bypass multi-step verification for financial record posting.</p>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <div className="bg-slate-50 p-1 rounded-md h-fit">
                    <LockKeyhole size={14} className="text-slate-600" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[7px] font-black text-slate-600 uppercase tracking-wider leading-none">Security Policy</p>
                    <p className="text-[9px] text-slate-600 leading-tight font-bold">Synchronization of identities across the ledger requires unique usernames and high-entropy security keys.</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* User Identity Lookup Modal */}
        <Modal
          open={isLookupVisible}
          onCancel={() => setIsLookupVisible(false)}
          footer={null}
          width={900}
          className="premium-modal p-0 overflow-hidden"
          centered
          styles={{ body: { padding: 0 } }}
          destroyOnClose
        >
          <UserLookup
            isModal={true}
            onSelect={(user) => {
              loadUser(user);
              setIsLookupVisible(false);
            }}
            onClose={() => setIsLookupVisible(false)}
          />
        </Modal>

      </div>
    </ConfigProvider>
  );
};

export default CreateModifyUsers;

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
    background: #64748b;
    border-radius: 3px;
  }
  .scrollbar-thin::-webkit-scrollbar-thumb:hover {
    background: #475569;
  }
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}
