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
import { ConfigProvider, Tooltip, message } from 'antd';
import { API_BASE_URL, getApiBaseUrl } from '../../../../../services/apiVersionConfig';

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
        const res = await fetch(`${await getApiBaseUrl()}/auth/users-list`);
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
      const response = await fetch(`${await getApiBaseUrl()}/auth/change-password`, {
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
        message.success('Password synchronized successfully.');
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
      <div className={`h-screen flex flex-col bg-gradient-to-br from-slate-50 via-white to-slate-50 font-sans selection:bg-indigo-100 ${className} overflow-hidden`}>

        {/* Ultra-Compact Control Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 border-b border-slate-700 px-2 py-1 flex items-center justify-between gap-1.5 z-10 shadow-lg transition-all">
          <div className="flex items-center gap-1.5">
            <div className="bg-white/10 p-1 rounded-lg text-white backdrop-blur-sm">
              <ShieldCheck size={12} />
            </div>
            <div>
              <h1 className="text-[10px] font-black text-white tracking-tight leading-tight uppercase">Change Password</h1>
              <div className="flex items-center gap-1 text-[7px] font-bold text-slate-300 uppercase tracking-wider leading-none">
                <Building2 size={7} className="text-indigo-300" /> Identity Matrix Update
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={resetForm}
              disabled={isLoading}
              className="px-2 py-0.5 h-5 text-slate-300 hover:text-white hover:bg-white/10 rounded text-[7px] font-bold transition-all flex items-center gap-1 group disabled:opacity-50"
            >
              <RotateCcw size={10} className="group-hover:-rotate-90 transition-transform" />
              Reset
            </button>
            <button
              onClick={submitPasswordChange}
              disabled={!isFormValid() || isLoading}
              className="px-2 py-0.5 h-5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-600 disabled:text-slate-400 text-white rounded text-[7px] font-black shadow-md transition-all flex items-center gap-1 transform active:scale-95 disabled:cursor-not-allowed uppercase"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-2 w-2 border border-white border-t-transparent"></div>
                  Syncing...
                </>
              ) : (
                <>
                  <Save size={10} />
                  Change
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto px-2 py-2 flex items-center justify-center">
          <div className="max-w-md w-full space-y-2 animate-in fade-in zoom-in-95 duration-300">

            {/* Ultra-Compact Identity Ledger Card */}
            <div className="bg-white border-2 border-slate-200 rounded-lg shadow-md overflow-hidden">
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200 px-2 py-1 flex items-center gap-1.5">
                <div className="bg-white p-1 rounded-md shadow-sm text-slate-600">
                  <Database size={10} />
                </div>
                <div>
                  <h3 className="text-[9px] font-black text-slate-900 tracking-tight uppercase">Identity Verification</h3>
                  <p className="text-[7px] text-slate-600 font-bold uppercase tracking-wider leading-none mt-0.5">Primary Credentials</p>
                </div>
              </div>

              <div className="p-2 space-y-2">
                {/* User Name - Searchable Dropdown */}
                <div className="space-y-0.5" ref={dropdownRef}>
                  <label className="text-[8px] font-black text-slate-600 uppercase tracking-wider flex items-center gap-1 ml-0.5">
                    <User size={9} className="text-slate-600" /> Username
                  </label>
                  <div className="relative">
                    {/* Trigger button */}
                    <button
                      type="button"
                      onClick={() => setShowDropdown(!showDropdown)}
                      className={`w-full h-6 bg-slate-50 border-2 rounded-lg pl-7 pr-6 text-[10px] font-black text-left outline-none focus:ring-2 focus:ring-slate-400 focus:bg-white transition-all flex items-center ${errors.userName ? 'border-rose-300' : 'border-slate-200'} ${formData.userName ? 'text-slate-900' : 'text-slate-500'}`}
                    >
                      <Key size={11} className="absolute left-2 text-slate-400" />
                      <span className="flex-1 truncate">{formData.userName || 'Select user...'}</span>
                      {formData.userName
                        ? <span className="text-[9px] text-slate-500 font-bold px-0.5" onClick={(e) => { e.stopPropagation(); updateField('userName', ''); setUserSearch(''); }}>✕</span>
                        : <ChevronDown size={11} className="text-slate-400" />}
                    </button>

                    {/* Dropdown panel */}
                    {showDropdown && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border-2 border-slate-200 rounded-lg shadow-xl z-50 overflow-hidden">
                        {/* Search inside dropdown */}
                        <div className="p-1.5 border-b border-slate-200 bg-slate-50">
                          <div className="relative">
                            <Search size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                              type="text"
                              value={userSearch}
                              onChange={(e) => setUserSearch(e.target.value)}
                              className="w-full pl-7 pr-2 py-1 text-[9px] border-2 border-slate-200 rounded-md outline-none focus:ring-2 focus:ring-slate-400 bg-white font-bold"
                              placeholder="Type to search..."
                              autoFocus
                            />
                          </div>
                        </div>
                        {/* User list */}
                        <div className="overflow-y-auto max-h-32 scrollbar-thin scrollbar-thumb-slate-400 scrollbar-track-slate-100">
                          {filteredUsers.length === 0 ? (
                            <p className="text-[9px] text-slate-500 text-center py-3 font-bold">No users found</p>
                          ) : filteredUsers.map(u => (
                            <button key={u.userid} type="button"
                              onClick={() => { updateField('userName', u.susername); setUserSearch(''); setShowDropdown(false); }}
                              className="w-full text-left px-2 py-1.5 text-[9px] font-black text-slate-900 hover:bg-slate-100 transition-colors flex items-center gap-1.5 border-b border-slate-100 last:border-0">
                              <User size={9} className="text-slate-500 shrink-0" />
                              {u.susername}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  {errors.userName && <p className="text-[7px] font-bold text-rose-600 ml-0.5 uppercase">{errors.userName}</p>}
                </div>

                {/* Current Password */}
                <div className="space-y-0.5">
                  <label className="text-[8px] font-black text-slate-600 uppercase tracking-wider flex items-center gap-1 ml-0.5">
                    <Lock size={9} className="text-slate-600" /> Current Password
                  </label>
                  <div className="relative group">
                    <input
                      type={showPassword.current ? 'text' : 'password'}
                      value={formData.currentPassword}
                      onChange={(e) => updateField('currentPassword', e.target.value)}
                      className={`w-full h-6 bg-slate-50 border-2 rounded-lg px-2 pr-7 text-[10px] font-black text-slate-900 outline-none focus:ring-2 focus:ring-slate-400 focus:bg-white transition-all font-mono ${errors.currentPassword ? 'border-rose-300' : 'border-slate-200'
                        }`}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('current')}
                      className="absolute inset-y-0 right-0 pr-2 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      {showPassword.current ? <EyeOff size={11} /> : <Eye size={11} />}
                    </button>
                  </div>
                  {errors.currentPassword && <p className="text-[7px] font-bold text-rose-600 ml-0.5 uppercase">{errors.currentPassword}</p>}
                </div>
              </div>
            </div>

            {/* Ultra-Compact New Key Allotment Card */}
            <div className="bg-white border-2 border-slate-200 rounded-lg shadow-md overflow-hidden">
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200 px-2 py-1 flex items-center gap-1.5">
                <div className="bg-white p-1 rounded-md shadow-sm text-slate-600">
                  <LockKeyhole size={10} />
                </div>
                <div>
                  <h3 className="text-[9px] font-black text-slate-900 tracking-tight uppercase">New Password</h3>
                  <p className="text-[7px] text-slate-600 font-bold uppercase tracking-wider leading-none mt-0.5">Secure Updates</p>
                </div>
              </div>

              <div className="p-2 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {/* New Password */}
                  <div className="space-y-0.5">
                    <label className="text-[8px] font-black text-slate-600 uppercase tracking-wider flex items-center gap-1 ml-0.5">
                      <ShieldAlert size={9} className="text-slate-600" /> New Password
                    </label>
                    <div className="relative group">
                      <input
                        type={showPassword.new ? 'text' : 'password'}
                        value={formData.newPassword}
                        onChange={(e) => updateField('newPassword', e.target.value)}
                        className={`w-full h-6 bg-slate-50 border-2 rounded-lg px-2 pr-7 text-[10px] font-black text-slate-900 outline-none focus:ring-2 focus:ring-slate-400 focus:bg-white transition-all font-mono ${errors.newPassword ? 'border-rose-300' : 'border-slate-200'
                          }`}
                        placeholder="New Password"
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility('new')}
                        className="absolute inset-y-0 right-0 pr-2 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {showPassword.new ? <EyeOff size={11} /> : <Eye size={11} />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div className="space-y-0.5">
                    <label className="text-[8px] font-black text-slate-600 uppercase tracking-wider flex items-center gap-1 ml-0.5">
                      <ShieldCheck size={9} className="text-slate-600" /> Confirm Password
                    </label>
                    <div className="relative group">
                      <input
                        type={showPassword.confirm ? 'text' : 'password'}
                        value={formData.confirmPassword}
                        onChange={(e) => updateField('confirmPassword', e.target.value)}
                        className={`w-full h-6 bg-slate-50 border-2 rounded-lg px-2 pr-7 text-[10px] font-black text-slate-900 outline-none focus:ring-2 focus:ring-slate-400 focus:bg-white transition-all font-mono ${errors.confirmPassword ? 'border-rose-300' : 'border-slate-200'
                          }`}
                        placeholder="Confirm Key"
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility('confirm')}
                        className="absolute inset-y-0 right-0 pr-2 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {showPassword.confirm ? <EyeOff size={11} /> : <Eye size={11} />}
                      </button>
                    </div>
                  </div>
                </div>
                {(errors.newPassword || errors.confirmPassword) && (
                  <p className="text-[7px] font-bold text-rose-600 ml-0.5 uppercase">
                    {errors.newPassword || errors.confirmPassword}
                  </p>
                )}

                {/* General Error Display */}
                {errors.general && (
                  <div className="bg-rose-50 border-2 border-rose-200 rounded-lg p-1.5 flex items-center gap-1.5 animate-pulse">
                    <ShieldAlert size={11} className="text-rose-600 shrink-0" />
                    <p className="text-[9px] text-rose-700 font-bold uppercase leading-tight">{errors.general}</p>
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
    background: #94a3b8;
    border-radius: 3px;
  }
  .scrollbar-thin::-webkit-scrollbar-thumb:hover {
    background: #64748b;
  }
  .scrollbar-track-slate-100::-webkit-scrollbar-track {
    background: #f1f5f9;
  }
  .scrollbar-thumb-slate-400::-webkit-scrollbar-thumb {
    background: #94a3b8;
  }
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}
