// page/ChangePassword.tsx

import React, { useState } from 'react';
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
  Building2,
  Database
} from 'lucide-react';
import { ConfigProvider, Tooltip } from 'antd';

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
      const response = await fetch('http://localhost:3001/api/v1/auth/change-password', {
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
        <div className="bg-white border-b border-slate-200 px-3 py-1.5 flex items-center justify-between gap-2 z-10 shadow-sm transition-all">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg text-white shadow-md shadow-indigo-100 ring-2 ring-indigo-50">
              <ShieldCheck size={16} />
            </div>
            <div>
              <h1 className="text-sm font-black text-slate-800 tracking-tight leading-tight uppercase">Credential Control</h1>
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

              <div className="p-4 space-y-4">
                {/* User Name */}
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                    <User size={10} className="text-indigo-500" /> Username
                  </label>
                  <div className="relative group">
                    <Key size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                    <input
                      type="text"
                      value={formData.userName}
                      onChange={(e) => updateField('userName', e.target.value)}
                      className={`w-full h-10 bg-slate-50 border rounded-xl pl-10 pr-4 text-xs font-bold text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all ${errors.userName ? 'border-rose-300' : 'border-slate-100'
                        }`}
                      placeholder="e.g. sys_admin_01"
                    />
                  </div>
                  {errors.userName && <p className="text-[8px] font-bold text-rose-500 ml-1 uppercase">{errors.userName}</p>}
                </div>

                {/* Current Password */}
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                    <Lock size={10} className="text-amber-500" /> Current Security Key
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
                  <h3 className="text-xs font-black text-slate-800 tracking-tight uppercase">New Key Allotment</h3>
                  <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest leading-none mt-0.5">Secure Updates</p>
                </div>
              </div>

              <div className="p-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* New Password */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                      <ShieldAlert size={10} className="text-rose-400" /> New Key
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
                      <ShieldCheck size={10} className="text-emerald-500" /> Validate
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
            <div className="bg-slate-900 rounded-2xl p-4 text-white relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent pointer-events-none"></div>
              <div className="relative z-10 flex items-start gap-3">
                <div className="bg-white/10 p-2 rounded-xl h-fit">
                  <CheckCircle2 size={16} className="text-emerald-400" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-[10px] font-black text-indigo-300 uppercase tracking-widest leading-none">Global Security Policy</h4>
                  <p className="text-[9px] text-slate-400 font-semibold leading-relaxed">
                    Account synchronization requires a minimum key entropy of 8 characters. Synchronization is encrypted and real-time across the <span className="text-white">Trust Nagpur</span> network.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default ChangePassword;
