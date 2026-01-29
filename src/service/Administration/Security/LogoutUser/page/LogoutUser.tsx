// page/LogoutUser.tsx

import React, { useState } from 'react';
import {
  LogOut,
  X,
  Calendar,
  Clock,
  ShieldCheck,
  UserX,
  Search,
  Activity,
  Building2,
  Lock,
  UserCircle2
} from 'lucide-react';
import { ConfigProvider, message, Modal, Table, Button, Badge } from 'antd';
import { apiService } from '../../../../../services/api';

interface LogoutUserProps {
  className?: string;
}

interface FormData {
  userName: string;
  loginDate: string;
  loginTime: string;
}

const LogoutUser: React.FC<LogoutUserProps> = ({
  className = ''
}) => {
  const [formData, setFormData] = useState<FormData>({
    userName: '',
    loginDate: '',
    loginTime: ''
  });

  const [isLoading, setIsLoading] = useState(false);
  const [activeSessions, setActiveSessions] = useState<any[]>([]);
  const [isMatrixVisible, setIsMatrixVisible] = useState(false);

  const updateField = (field: keyof FormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleLogout = async () => {
    if (!formData.userName.trim()) {
      message.warning('Security Policy: A valid username is required to terminate an active session.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiService.forceLogoutUser(formData.userName);
      if (response.success) {
        message.success(`Session Termination Successful: User "${formData.userName}" has been logged out.`);
        handleClear();
        // Refresh session list if matrix is open
        if (isMatrixVisible) {
          handleShowUsers();
        }
      } else {
        message.error(`Termination Failed: ${response.error || 'Identity verification mismatch'}`);
      }
    } catch (error) {
      message.error('System Error: Session termination failed. Please re-authenticate.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleShowUsers = async () => {
    setIsLoading(true);
    try {
      const response = await apiService.getActiveSessions();
      if (response.success && response.data) {
        setActiveSessions(response.data);
        setIsMatrixVisible(true);
      } else {
        message.error('Matrix Error: Failed to fetch active sessions.');
      }
    } catch (error) {
      message.error('Matrix Error: Identity server unreachable.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExit = () => {
    if (formData.userName || formData.loginDate || formData.loginTime) {
      handleClear();
    }
  };

  const handleClear = () => {
    setFormData({
      userName: '',
      loginDate: '',
      loginTime: ''
    });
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
      <div className={`h-screen flex flex-col bg-slate-50 font-sans selection:bg-rose-100 ${className} overflow-hidden`}>

        {/* Ultra-Compact Session Header */}
        <div className="bg-white border-b border-slate-200 px-3 py-1.5 flex items-center justify-between gap-2 z-10 shadow-sm transition-all">
          <div className="flex items-center gap-2">
            <div className="bg-rose-600 p-1.5 rounded-lg text-white shadow-md shadow-rose-100 ring-2 ring-rose-50">
              <UserX size={16} />
            </div>
            <div>
              <h1 className="text-sm font-black text-slate-800 tracking-tight leading-tight uppercase">Session Manager</h1>
              <div className="flex items-center gap-1.5 text-[8px] font-bold text-slate-500 uppercase tracking-widest leading-none">
                <Building2 size={8} className="text-rose-500" /> Administrative Override
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleExit}
              className="px-2 py-1 text-slate-600 hover:text-indigo-600 hover:bg-slate-50 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1.5 group font-mono"
            >
              <X size={12} className="group-hover:rotate-90 transition-transform" />
              EXIT
            </button>
            <button
              onClick={handleLogout}
              disabled={isLoading || !formData.userName}
              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-lg text-[10px] font-black shadow-md shadow-rose-100 transition-all flex items-center gap-1.5 transform active:scale-95 disabled:cursor-not-allowed uppercase"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                  TERMINATING...
                </>
              ) : (
                <>
                  <LogOut size={14} />
                  LOGOUT SESSION
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto px-3 py-4 flex items-center justify-center bg-slate-50">
          <div className="max-w-md w-full space-y-4 animate-in fade-in zoom-in-95 duration-500">

            {/* Session Parameters Card */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-slate-50 border-b border-slate-100 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="bg-white p-1.5 rounded-lg shadow-sm text-rose-600 ring-1 ring-slate-200">
                    <Activity size={14} />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-slate-800 tracking-tight uppercase">Termination Matrix</h3>
                    <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest leading-none mt-0.5">Define session scope</p>
                  </div>
                </div>
                <button
                  onClick={handleShowUsers}
                  className="px-2 py-1 bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white rounded-md text-[9px] font-black transition-all flex items-center gap-1.5 border border-indigo-100"
                >
                  <Search size={10} />
                  PEEK ACTIVE
                </button>
              </div>

              <div className="p-4 space-y-4">
                {/* Username Input */}
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                    <UserCircle2 size={10} className="text-rose-500" /> Target Identity
                  </label>
                  <div className="relative group">
                    <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-rose-500 transition-colors" />
                    <input
                      type="text"
                      value={formData.userName}
                      onChange={(e) => updateField('userName', e.target.value)}
                      className="w-full h-10 bg-slate-50 border border-slate-100 rounded-xl pl-10 pr-4 text-xs font-bold text-slate-700 outline-none focus:ring-1 focus:ring-rose-500 focus:bg-white transition-all uppercase placeholder:normal-case font-mono"
                      placeholder="e.g. USER_001"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Login Date */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                      <Calendar size={10} className="text-indigo-400" /> Login Date
                    </label>
                    <input
                      type="date"
                      value={formData.loginDate}
                      onChange={(e) => updateField('loginDate', e.target.value)}
                      className="w-full h-10 bg-slate-50 border border-slate-100 rounded-xl px-3 text-xs font-bold text-slate-600 outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all"
                    />
                  </div>

                  {/* Login Time */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                      <Clock size={10} className="text-indigo-400" /> Session Start
                    </label>
                    <input
                      type="time"
                      value={formData.loginTime}
                      onChange={(e) => updateField('loginTime', e.target.value)}
                      className="w-full h-10 bg-slate-50 border border-slate-100 rounded-xl px-3 text-xs font-bold text-slate-600 outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Matrix Guidelines Footer */}
            <div className="bg-slate-900 rounded-2xl p-4 text-white relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-rose-500/10 to-transparent pointer-events-none"></div>
              <div className="relative z-10 flex items-start gap-3">
                <div className="bg-white/10 p-2 rounded-xl h-fit">
                  <ShieldCheck size={16} className="text-rose-400" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-[10px] font-black text-rose-300 uppercase tracking-widest leading-none">Security Override Protocol</h4>
                  <p className="text-[9px] text-slate-400 font-semibold leading-relaxed">
                    Identity-based session termination will immediately revoke all active JWT tokens for <span className="text-white font-bold">Trust Nagpur</span>. Targeted termination based on date-time parameters is recommended for audit-compliant overrides.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Active Session Matrix Modal */}
        <Modal
          title={
            <div className="flex items-center gap-2 text-slate-800">
              <Activity size={18} className="text-rose-600" />
              <span className="text-sm font-black uppercase tracking-tight">Active Identity Matrix</span>
            </div>
          }
          open={isMatrixVisible}
          onCancel={() => setIsMatrixVisible(false)}
          footer={null}
          width={700}
          className="premium-modal"
        >
          <Table
            dataSource={activeSessions}
            rowKey="userId"
            pagination={{ pageSize: 5 }}
            size="small"
            className="mt-4"
            columns={[
              {
                title: 'IDENTITY',
                dataIndex: 'username',
                render: (val) => (
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600 border border-slate-200 uppercase">
                      {val.charAt(0)}
                    </div>
                    <span className="text-[11px] font-black text-slate-700 uppercase tracking-tight">{val}</span>
                  </div>
                )
              },
              {
                title: 'ROLE',
                dataIndex: 'role',
                render: (val) => <Badge status="processing" text={<span className="text-[10px] font-bold text-indigo-600 uppercase italic opacity-70 underline decoration-indigo-200">{val || 'MEMBER'}</span>} />
              },
              {
                title: 'LOGIN DATE',
                dataIndex: 'loginDate',
                render: (val) => <span className="text-[10px] font-bold text-slate-500">{val ? new Date(val).toLocaleDateString() : 'N/A'}</span>
              },
              {
                title: 'START TIME',
                dataIndex: 'loginTime',
                render: (val) => <span className="text-[10px] font-bold text-amber-600 font-mono italic">{val}</span>
              },
              {
                title: 'ACTION',
                render: (_, record) => (
                  <Button
                    type="primary"
                    danger
                    size="small"
                    className="text-[9px] font-black uppercase h-7 shadow-sm shadow-rose-100"
                    onClick={() => {
                      updateField('userName', record.username);
                      if (record.loginDate) {
                        const date = new Date(record.loginDate);
                        updateField('loginDate', date.toISOString().split('T')[0]);
                      }
                      updateField('loginTime', record.loginTime || '');
                      setIsMatrixVisible(false);
                    }}
                  >
                    SELECT
                  </Button>
                )
              }
            ]}
          />
        </Modal>
      </div>
    </ConfigProvider>
  );
};

export default LogoutUser;
