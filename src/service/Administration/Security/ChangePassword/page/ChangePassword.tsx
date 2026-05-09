// page/ChangePassword.tsx

import React, { useState, useEffect, useRef } from 'react';
import {
  Save,
  RotateCcw,
  Eye,
  EyeOff,
  ShieldCheck,
  User,
  Lock,
  ShieldAlert,
  Key,
  LockKeyhole,
  CheckCircle2,
  ChevronDown,
  Search,
  Building2,
  Database
} from 'lucide-react';
import { ConfigProvider, Tooltip } from 'antd';
import { API_BASE_URL } from '../../../../../services/apiVersionConfig';

interface ChangePasswordProps {
  className?: string;
}

interface FormData {
  userName: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface FormErrors {
  userName?: string;
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
  general?: string;
}

const ChangePassword: React.FC<ChangePasswordProps> = ({
  className = ''
}) => {
  const [formData, setFormData] = useState<FormData>({
    userName: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false
  });

  // User dropdown state
  const [users, setUsers] = useState<{ userid: number; susername: string }[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load users on mount
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/users-list`);
        if (res.ok) {
          const data = await res.json();
          setUsers(data.data || data || []);
        }
      } catch { /* silent */ }
    };
    loadUsers();
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filteredUsers = users.filter(u =>
    u.susername.toLowerCase().includes(userSearch.toLowerCase())
  );

  const updateField = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.userName.trim()) newErrors.userName = 'Username is required';
    if (!formData.currentPassword) newErrors.currentPassword = 'Current password is required';
    if (!formData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (formData.newPassword.length < 8) {
      newErrors.newPassword = 'Minimum 8 characters required';
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Confirmation required';
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isFormValid = (): boolean => {
    return !!(formData.userName.trim() &&
      formData.currentPassword &&
      formData.newPassword &&
      formData.confirmPassword &&
      formData.newPassword === formData.confirmPassword &&
      formData.newPassword.length >= 8);
  };

  const submitPasswordChange = async () => {
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.userName,
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        alert('Password synchronized successfully.');
        resetForm();
      } else {
        setErrors({ general: data.message || 'Verification failed. Please check current credentials.' });
      }
    } catch (error) {
      setErrors({ general: 'Identity server unreachable. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ userName: '', currentPassword: '', newPassword: '', confirmPassword: '' });
    setErrors({});
    setShowPassword({ current: false, new: false, confirm: false });
  };

  const togglePasswordVisibility = (field: keyof typeof showPassword) => {
    setShowPassword(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitPasswordChange();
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

        {/* Ultra-Compact Control Header */}
        <div className="bg-white border-b border-slate-200 px-2 py-1.5 flex items-center justify-between gap-2 z-10 shadow-sm transition-all">
          <div className="flex items-center gap-1">
            <div className="bg-indigo-600 p-1.5 rounded-lg text-white shadow-md shadow-indigo-100 ring-2 ring-indigo-50">
              <ShieldCheck size={16} />
            </div>
            <div>
              <h1 className="text-sm font-black text-slate-800 tracking-tight leading-tight uppercase">Change Password</h1>
              <div className="flex items-center gap-1.5 text-[8px] font-bold text-slate-500 uppercase tracking-widest leading-none">
                <Building2 size={8} className="text-indigo-500" /> Identity Matrix Update
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={resetForm}
              disabled={isLoading}
              className="px-2 py-1 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1.5 group disabled:opacity-50"
            >
              <RotateCcw size={12} className="group-hover:-rotate-90 transition-transform" />
              Reset
            </button>
            <button
              onClick={submitPasswordChange}
              disabled={!isFormValid() || isLoading}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-lg text-[10px] font-black shadow-md shadow-indigo-100 transition-all flex items-center gap-1.5 transform active:scale-95 disabled:cursor-not-allowed uppercase"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                  Syncing...
                </>
              ) : (
                <>
                  <Save size={14} />
                  Change Password
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto px-3 py-4 flex items-center justify-center bg-slate-50">
          <div className="max-w-md w-full space-y-4 animate-in fade-in zoom-in-95 duration-500">

            {/* Identity Ledger Card */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-indigo-50/50 border-b border-indigo-100 px-4 py-3 flex items-center gap-3">
                <div className="bg-white p-2 rounded-xl shadow-sm text-indigo-600">
                  <Database size={16} />
                </div>
                <div>
                  <h3 className="text-xs font-black text-slate-800 tracking-tight uppercase">Identity Verification</h3>
                  <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest leading-none mt-0.5">Primary Credentials</p>
                </div>
              </div>

              <div className="p-1 space-y-2">
                {/* User Name - Searchable Dropdown */}
                <div className="space-y-1" ref={dropdownRef}>
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                    <User size={10} className="text-indigo-500" /> Username
                  </label>
                  <div className="relative">
                    {/* Trigger button */}
                    <button
                      type="button"
                      onClick={() => setShowDropdown(!showDropdown)}
                      className={`w-full h-10 bg-slate-50 border rounded-xl pl-10 pr-8 text-xs font-bold text-left outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all flex items-center ${errors.userName ? 'border-rose-300' : 'border-slate-100'} ${formData.userName ? 'text-slate-800' : 'text-slate-400'}`}
                    >
                      <Key size={14} className="absolute left-3 text-slate-300" />
                      <span className="flex-1 truncate">{formData.userName || 'Select user...'}</span>
                      {formData.userName
                        ? <span className="text-[10px] text-rose-400 font-bold px-1" onClick={(e) => { e.stopPropagation(); updateField('userName', ''); setUserSearch(''); }}>✕</span>
                        : <ChevronDown size={14} className="text-slate-400" />}
                    </button>

                    {/* Dropdown panel */}
                    {showDropdown && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-2xl z-50 overflow-hidden">
                        {/* Search inside dropdown */}
                        <div className="p-2 border-b border-slate-100 bg-slate-50">
                          <div className="relative">
                            <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                              type="text"
                              value={userSearch}
                              onChange={(e) => setUserSearch(e.target.value)}
                              className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-indigo-400 bg-white"
                              placeholder="Type to search..."
                              autoFocus
                            />
                          </div>
                        </div>
                        {/* User list */}
                        <div className="overflow-y-auto max-h-40">
                          {filteredUsers.length === 0 ? (
                            <p className="text-[10px] text-slate-400 text-center py-4">No users found</p>
                          ) : filteredUsers.map(u => (
                            <button key={u.userid} type="button"
                              onClick={() => { updateField('userName', u.susername); setUserSearch(''); setShowDropdown(false); }}
                              className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors flex items-center gap-2 border-b border-slate-50 last:border-0">
                              <User size={10} className="text-slate-400 shrink-0" />
                              {u.susername}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  {errors.userName && <p className="text-[8px] font-bold text-rose-500 ml-1 uppercase">{errors.userName}</p>}
                </div>

                {/* Current Password */}
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                    <Lock size={10} className="text-amber-500" /> Password
                  </label>
                  <div className="relative group">
                    <input
                      type={showPassword.current ? 'text' : 'password'}
                      value={formData.currentPassword}
                      onChange={(e) => updateField('currentPassword', e.target.value)}
                      className={`w-full h-10 bg-slate-50 border rounded-xl px-4 pr-10 text-xs font-bold text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all font-mono ${errors.currentPassword ? 'border-rose-300' : 'border-slate-100'
                        }`}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('current')}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      {showPassword.current ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                  {errors.currentPassword && <p className="text-[8px] font-bold text-rose-500 ml-1 uppercase">{errors.currentPassword}</p>}
                </div>
              </div>
            </div>

            {/* New Key Allotment Card */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-emerald-50/50 border-b border-emerald-100 px-4 py-3 flex items-center gap-3">
                <div className="bg-white p-2 rounded-xl shadow-sm text-emerald-600">
                  <LockKeyhole size={16} />
                </div>
                <div>
                  <h3 className="text-xs font-black text-slate-800 tracking-tight uppercase">New Password</h3>
                  <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest leading-none mt-0.5">Secure Updates</p>
                </div>
              </div>

              <div className="p-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* New Password */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                      <ShieldAlert size={10} className="text-rose-400" /> New Password
                    </label>
                    <div className="relative group">
                      <input
                        type={showPassword.new ? 'text' : 'password'}
                        value={formData.newPassword}
                        onChange={(e) => updateField('newPassword', e.target.value)}
                        className={`w-full h-10 bg-slate-50 border rounded-xl px-4 pr-10 text-xs font-bold text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all font-mono ${errors.newPassword ? 'border-rose-300' : 'border-slate-100'
                          }`}
                        placeholder="New Password"
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility('new')}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {showPassword.new ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                      <ShieldCheck size={10} className="text-emerald-500" /> Confirm Password
                    </label>
                    <div className="relative group">
                      <input
                        type={showPassword.confirm ? 'text' : 'password'}
                        value={formData.confirmPassword}
                        onChange={(e) => updateField('confirmPassword', e.target.value)}
                        className={`w-full h-10 bg-slate-50 border rounded-xl px-4 pr-10 text-xs font-bold text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all font-mono ${errors.confirmPassword ? 'border-rose-300' : 'border-slate-100'
                          }`}
                        placeholder="Confirm Key"
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility('confirm')}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {showPassword.confirm ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                </div>
                {(errors.newPassword || errors.confirmPassword) && (
                  <p className="text-[8px] font-bold text-rose-500 ml-1 uppercase">
                    {errors.newPassword || errors.confirmPassword}
                  </p>
                )}

                {/* General Error Display */}
                {errors.general && (
                  <div className="bg-rose-50 border border-rose-100 rounded-xl p-2.5 flex items-center gap-2 animate-pulse">
                    <ShieldAlert size={14} className="text-rose-500 shrink-0" />
                    <p className="text-[10px] text-rose-700 font-bold uppercase leading-tight">{errors.general}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Policy Snapshot Footer */}
          

          </div>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default ChangePassword;
