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
      <div className={`min-h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 ${className}`}>

        {/* Premium Security Header */}
        <div className="bg-white border-b border-slate-200 px-4 py-2 flex flex-col md:flex-row md:items-center justify-between gap-3 sticky top-0 z-10 shadow-sm transition-all">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2.5 rounded-2xl text-white shadow-lg shadow-indigo-100 ring-4 ring-indigo-50">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight leading-none uppercase">Identity & Security</h1>
              <div className="flex items-center gap-2 mt-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-50 px-2 py-0.5 rounded-full border border-slate-100 max-w-fit">
                <Fingerprint size={10} className="text-indigo-500" /> User Access Management
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsLookupVisible(true)}
              className="px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-xl text-xs font-black transition-all flex items-center gap-2 border border-indigo-100 shadow-sm"
            >
              <Search size={16} />
              SEARCH IDENTITIES
            </button>
            <button
              onClick={resetForm}
              className="px-4 py-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl text-sm font-bold transition-all flex items-center gap-2 group"
            >
              <RotateCcw size={16} className="group-hover:-rotate-90 transition-transform" />
              Reset
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-black shadow-lg shadow-indigo-100 transition-all flex items-center gap-2 transform active:scale-95"
            >
              <Save size={18} />
              {isUpdating ? 'UPDATE USER IDENTITY' : 'SYNC USER IDENTITY'}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4 lg:p-6">
          <div className="max-w-6xl mx-auto space-y-4">

            {/* Split Layout: Profiles & Matrix */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

              {/* Profile Configuration Ledger */}
              <div className="lg:col-span-5 space-y-4 animate-in fade-in slide-in-from-left-4 duration-500">
                <div className="bg-white border-2 border-slate-100 rounded-3xl p-6 shadow-xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-700">
                    <User size={120} strokeWidth={1} />
                  </div>

                  <div className="flex items-center gap-3 mb-6">
                    <div className="bg-indigo-50 p-2 rounded-xl text-indigo-600">
                      <UserCheck size={18} />
                    </div>
                    <h3 className="text-base font-black text-slate-800 tracking-tight uppercase">Identity Profile</h3>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 ml-1">
                        <Key size={12} className="text-indigo-500" /> User Name
                      </label>
                      <div className="flex gap-2 group">
                        <div className="relative flex-1">
                          <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                          <input
                            type="text"
                            value={formData.username}
                            onChange={(e) => updateFormData('username', e.target.value)}
                            onBlur={() => formData.username && fetchUser()}
                            className="w-full h-11 bg-slate-50 border-2 border-slate-50 rounded-2xl pl-12 pr-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-sm"
                            placeholder="e.g. admin_pro_01"
                          />
                        </div>
                        <button
                          onClick={() => setIsLookupVisible(true)}
                          className="h-11 px-4 bg-slate-900 border-2 border-slate-900 text-white rounded-2xl hover:bg-slate-800 transition-all flex items-center justify-center shadow-lg active:scale-95"
                          title="Search Identities"
                        >
                          <Search size={18} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 ml-1">
                          <Lock size={12} className="text-rose-400" /> Password
                        </label>
                        <div className="relative group">
                          <LockKeyhole size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-rose-500 transition-colors" />
                          <input
                            type="password"
                            value={formData.password}
                            onChange={(e) => updateFormData('password', e.target.value)}
                            className="w-full h-11 bg-slate-50 border-2 border-slate-50 rounded-2xl pl-12 pr-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-rose-400 focus:bg-white transition-all font-mono"
                            placeholder={isUpdating ? '•••••••• (Leave blank to keep)' : '••••••••'}
                          />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 ml-1">
                          <Shield size={12} className="text-emerald-400" /> Confirm Password
                        </label>
                        <input
                          type="password"
                          value={formData.confirmPassword}
                          onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                          className="w-full h-11 bg-slate-50 border-2 border-slate-50 rounded-2xl px-4 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-400 focus:bg-white transition-all font-mono"
                          placeholder="••••••••"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white border-2 border-slate-100 rounded-3xl p-6 shadow-xl space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 ml-1">
                        <ShieldAlert size={12} className="text-amber-500" /> User Level
                      </label>
                      <select
                        value={formData.userLevel}
                        onChange={(e) => updateFormData('userLevel', e.target.value)}
                        className="w-full h-11 bg-slate-50 border-2 border-slate-50 rounded-2xl px-4 text-sm font-black text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer hover:bg-slate-100 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%236b7280%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1.25rem_1.25rem] bg-[right_0.5rem_center] bg-no-repeat"
                      >
                        {userLevels.map((level) => (
                          <option key={level.value} value={level.value} className="font-bold">
                            {level.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="relative flex flex-col items-center justify-center p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 group cursor-pointer active:scale-95 transition-all">
                      <input
                        type="checkbox"
                        id="allowTransactions"
                        checked={formData.allowPassTransactions}
                        onChange={(e) => updateFormData('allowPassTransactions', e.target.checked)}
                        className="peer absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm text-indigo-400 peer-checked:text-indigo-600 peer-checked:bg-white peer-checked:ring-4 peer-checked:ring-indigo-100 transition-all mb-2">
                        <Fingerprint size={20} />
                      </div>
                      <span className="text-[10px] font-black text-slate-600 uppercase tracking-tighter peer-checked:text-indigo-700 transition-colors">
                        Transaction Auth
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rights Access Matrix */}
              <div className="lg:col-span-7 bg-white border-2 border-slate-100 rounded-[2.5rem] p-6 shadow-2xl animate-in fade-in slide-in-from-right-4 duration-700 relative overflow-hidden">
                <div className="absolute top-0 right-0 m-8 opacity-[0.03] pointer-events-none">
                  <ShieldCheck size={240} strokeWidth={1} />
                </div>

                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-lg shadow-indigo-100">
                      <Settings2 size={18} />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-slate-800 tracking-tight uppercase">Access Privilege Matrix</h3>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Control hierarchical permissions</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">

                  {/* Available Permissions Pool */}
                  <div className="md:col-span-5 space-y-3">
                    <div className="flex items-center justify-between px-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Available Rights</label>
                      <span className="text-[9px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{formData.availablePermissions.length} POOL</span>
                    </div>
                    <select
                      multiple
                      value={selectedDefaultRights}
                      onChange={handleDefaultRightsSelection}
                      className="w-full h-72 px-2 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl text-xs font-bold text-slate-600 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all scrollbar-thin overflow-y-auto"
                    >
                      {formData.availablePermissions.map((right: string, index: number) => (
                        <option key={index} value={right} className="px-4 py-2 my-1 rounded-xl cursor-pointer hover:bg-slate-200 transition-colors checked:bg-indigo-600 checked:text-white">
                          {right}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Matrix Transfer Control Terminal */}
                  <div className="md:col-span-2 flex md:flex-col items-center justify-center gap-2 pt-6">
                    <div className="bg-slate-50 p-2 rounded-2xl border border-slate-100 flex md:flex-col gap-2 shadow-inner">
                      <Tooltip title="Synchronize Selected" placement="right">
                        <button
                          onClick={() => handleMoveSelected('right')}
                          disabled={selectedDefaultRights.length === 0}
                          className="w-10 h-10 bg-white hover:bg-indigo-600 hover:text-white text-indigo-500 border border-slate-200 rounded-xl shadow-sm disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-indigo-400 transition-all flex items-center justify-center transform active:scale-90"
                        >
                          <ChevronRight size={18} />
                        </button>
                      </Tooltip>
                      <Tooltip title="Synchronize All" placement="right">
                        <button
                          onClick={() => handleMoveAll('right')}
                          disabled={formData.availablePermissions.length === 0}
                          className="w-10 h-10 bg-white hover:bg-indigo-600 hover:text-white text-indigo-500 border border-slate-200 rounded-xl shadow-sm disabled:opacity-30 transition-all flex items-center justify-center transform active:scale-90"
                        >
                          <ChevronsRight size={18} />
                        </button>
                      </Tooltip>
                      <div className="h-px w-6 md:w-full md:h-px bg-slate-200 mx-2 my-1"></div>
                      <Tooltip title="Revoke Selected" placement="left">
                        <button
                          onClick={() => handleMoveSelected('left')}
                          disabled={selectedRightsAllot.length === 0}
                          className="w-10 h-10 bg-white hover:bg-rose-600 hover:text-white text-rose-500 border border-slate-200 rounded-xl shadow-sm disabled:opacity-30 transition-all flex items-center justify-center transform active:scale-90"
                        >
                          <ChevronLeft size={18} />
                        </button>
                      </Tooltip>
                      <Tooltip title="Revoke All" placement="left">
                        <button
                          onClick={() => handleMoveAll('left')}
                          disabled={formData.assignedPermissions.length === 0}
                          className="w-10 h-10 bg-white hover:bg-rose-600 hover:text-white text-rose-500 border border-slate-200 rounded-xl shadow-sm disabled:opacity-30 transition-all flex items-center justify-center transform active:scale-90"
                        >
                          <ChevronsLeft size={18} />
                        </button>
                      </Tooltip>
                    </div>
                  </div>

                  {/* Allotted Privileges Matrix */}
                  <div className="md:col-span-5 space-y-3">
                    <div className="flex items-center justify-between px-2">
                      <label className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Active Privileges</label>
                      <span className="text-[9px] font-black bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{formData.assignedPermissions.length} GRANTED</span>
                    </div>
                    <select
                      multiple
                      value={selectedRightsAllot}
                      onChange={handleRightsAllotSelection}
                      className="w-full h-72 px-2 py-3 bg-indigo-50/10 border-2 border-indigo-50/50 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all scrollbar-thin overflow-y-auto"
                    >
                      {formData.assignedPermissions.map((right: string, index: number) => (
                        <option key={index} value={right} className="px-4 py-2 my-1 rounded-xl cursor-pointer hover:bg-indigo-100 transition-colors checked:bg-indigo-600 checked:text-white">
                          {right}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Matrix Guidelines */}
            <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-transparent pointer-events-none"></div>
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="flex gap-4">
                  <div className="bg-white/10 p-3 rounded-2xl h-fit">
                    <ShieldCheck size={24} className="text-indigo-400" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest leading-none">Access Control</p>
                    <p className="text-xs text-slate-400 leading-relaxed font-semibold">User levels strictly define the organizational scope. Administrators have full system overrides, while Managers focus on tactical operations.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="bg-white/10 p-3 rounded-2xl h-fit">
                    <Fingerprint size={24} className="text-emerald-400" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-emerald-300 uppercase tracking-widest leading-none">Transaction Verification</p>
                    <p className="text-xs text-slate-400 leading-relaxed font-semibold">Enabling 'Transaction Auth' allows users to bypass multi-step verification for financial record posting.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="bg-white/10 p-3 rounded-2xl h-fit">
                    <LockKeyhole size={24} className="text-rose-400" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-rose-300 uppercase tracking-widest leading-none">Security Policy</p>
                    <p className="text-xs text-slate-400 leading-relaxed font-semibold">Synchronization of identities across the ledger requires unique usernames and high-entropy security keys.</p>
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
