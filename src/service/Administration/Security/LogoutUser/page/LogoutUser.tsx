// page/LogoutUser.tsx

import React, { useState, useEffect, useRef } from 'react';
import {
  LogOut,
  X,
  Calendar,
  Clock,
  ShieldCheck,
  UserX,
  ChevronDown,
  Search,
  Activity,
  Building2,
  Lock,
  UserCircle2
} from 'lucide-react';
import { ConfigProvider, message, Modal, Table, Button, Badge } from 'antd';
import { apiService } from '../../../../../services/api';
import { API_BASE_URL, getApiBaseUrl } from '../../../../../services/apiVersionConfig';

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

  // User dropdown state — shows only currently logged-in users
  const [loggedInUsers, setLoggedInUsers] = useState<{ userid: number; susername: string }[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load logged-in users on mount
  useEffect(() => {
    const loadLoggedInUsers = async () => {
      try {
        // BUG FIX 6: users-list now requires authentication — send token
        const token = localStorage.getItem('token');
        const res = await fetch(`${await getApiBaseUrl()}/auth/users-list`, {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });
        if (res.ok) {
          const data = await res.json();
          const all = data.data || data || [];
          // Filter only users with login_status = 'Y'
          setLoggedInUsers(all.filter((u: any) => u.login_status === 'Y'));
        }
      } catch { /* silent */ }
    };
    loadLoggedInUsers();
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

  const filteredUsers = loggedInUsers.filter(u =>
    u.susername.toLowerCase().includes(userSearch.toLowerCase())
  );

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
      // BUG FIX 8: Pass loginDate and loginTime to the API so the backend can
      // target the specific session instead of always picking the most recent one.
      const response = await apiService.forceLogoutUser(
        formData.userName,
        formData.loginDate || undefined,
        formData.loginTime || undefined,
      );
      if (response.success) {
        message.success(`Session Termination Successful: User "${formData.userName}" has been logged out.`);
        handleClear();
        // Refresh logged-in users list
        const token = localStorage.getItem('token');
        const res = await fetch(`${await getApiBaseUrl()}/auth/users-list`, {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        });
        if (res.ok) {
          const data = await res.json();
          const all = data.data || data || [];
          setLoggedInUsers(all.filter((u: any) => u.login_status === 'Y'));
        }
        if (isMatrixVisible) handleShowUsers();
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
      <div className={`h-screen flex flex-col bg-gradient-to-br from-slate-50 via-white to-slate-50 font-sans selection:bg-rose-100 ${className} overflow-hidden`}>

        {/* Ultra-Compact Session Header */}
        <div className="bg-gradient-to-r from-slate-900 via-rose-900 to-slate-900 border-b border-slate-700 px-2 py-1 flex items-center justify-between gap-1.5 z-10 shadow-lg transition-all">
          <div className="flex items-center gap-1.5">
            <div className="bg-white/10 p-1 rounded-lg text-white backdrop-blur-sm">
              <UserX size={12} />
            </div>
            <div>
              <h1 className="text-[10px] font-black text-white tracking-tight leading-tight uppercase">Session Manager</h1>
              <div className="flex items-center gap-1 text-[7px] font-bold text-slate-300 uppercase tracking-wider leading-none">
                <Building2 size={7} className="text-rose-300" /> Administrative Override
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleExit}
              className="px-2 py-0.5 h-5 text-slate-300 hover:text-white hover:bg-white/10 rounded text-[7px] font-bold transition-all flex items-center gap-1 group font-mono"
            >
              <X size={10} className="group-hover:rotate-90 transition-transform" />
              EXIT
            </button>
            <button
              onClick={handleLogout}
              disabled={isLoading || !formData.userName}
              className="px-2 py-0.5 h-5 bg-rose-600 hover:bg-rose-500 disabled:bg-slate-600 disabled:text-slate-400 text-white rounded text-[7px] font-black shadow-md transition-all flex items-center gap-1 transform active:scale-95 disabled:cursor-not-allowed uppercase"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-2 w-2 border border-white border-t-transparent"></div>
                  TERMINATING...
                </>
              ) : (
                <>
                  <LogOut size={10} />
                  LOGOUT
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto px-2 py-2 flex items-center justify-center">
          <div className="max-w-md w-full space-y-2 animate-in fade-in zoom-in-95 duration-300">

            {/* Ultra-Compact Session Parameters Card */}
            <div className="bg-white border-2 border-slate-200 rounded-lg shadow-md overflow-hidden">
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200 px-2 py-1 flex items-center justify-end">
                <button
                  onClick={handleShowUsers}
                  className="px-1.5 py-0.5 bg-slate-50 text-slate-600 hover:bg-slate-700 hover:text-white rounded-md text-[7px] font-black transition-all flex items-center gap-1 border-2 border-slate-200"
                >
                  <Search size={8} />
                  PEEK ACTIVE
                </button>
              </div>

              <div className="p-2 space-y-2">
                {/* Username - Searchable Dropdown */}
                <div className="space-y-0.5" ref={dropdownRef}>
                  <label className="text-[8px] font-black text-slate-600 uppercase tracking-wider flex items-center gap-1 ml-0.5">
                    <UserCircle2 size={9} className="text-slate-600" /> Target Identity
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowDropdown(!showDropdown)}
                      className="w-full h-6 bg-slate-50 border-2 border-slate-200 rounded-lg pl-7 pr-6 text-[10px] font-black text-left outline-none focus:ring-2 focus:ring-slate-400 focus:bg-white transition-all flex items-center uppercase font-mono"
                    >
                      <Lock size={11} className="absolute left-2 text-slate-400" />
                      <span className={`flex-1 truncate ${formData.userName ? 'text-slate-900' : 'text-slate-500 normal-case font-sans'}`}>
                        {formData.userName || 'Select logged-in user...'}
                      </span>
                      {formData.userName
                        ? <span className="text-[9px] text-slate-500 font-bold px-0.5 normal-case" onClick={(e) => { e.stopPropagation(); updateField('userName', ''); setUserSearch(''); }}>✕</span>
                        : <ChevronDown size={11} className="text-slate-400" />}
                    </button>

                    {showDropdown && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border-2 border-slate-200 rounded-lg shadow-xl z-50 overflow-hidden">
                        <div className="p-1.5 border-b border-slate-200 bg-slate-50">
                          <div className="relative">
                            <Search size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                              type="text"
                              value={userSearch}
                              onChange={(e) => setUserSearch(e.target.value)}
                              className="w-full pl-7 pr-2 py-1 text-[9px] border-2 border-slate-200 rounded-md outline-none focus:ring-2 focus:ring-slate-400 bg-white font-bold"
                              placeholder="Search users..."
                              autoFocus
                            />
                          </div>
                        </div>
                        <div className="overflow-y-auto max-h-32 scrollbar-thin scrollbar-thumb-slate-400 scrollbar-track-slate-100">
                          {filteredUsers.length === 0 ? (
                            <p className="text-[9px] text-slate-500 text-center py-3 font-bold">No active users found</p>
                          ) : filteredUsers.map(u => (
                            <button key={u.userid} type="button"
                              onClick={() => { updateField('userName', u.susername); setUserSearch(''); setShowDropdown(false); }}
                              className="w-full text-left px-2 py-1.5 text-[9px] font-black text-slate-900 hover:bg-slate-100 transition-colors flex items-center gap-1.5 border-b border-slate-100 last:border-0 uppercase font-mono">
                              <UserCircle2 size={9} className="text-slate-500 shrink-0" />
                              {u.susername}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {/* Login Date */}
                  <div className="space-y-0.5">
                    <label className="text-[8px] font-black text-slate-600 uppercase tracking-wider flex items-center gap-1 ml-0.5">
                      <Calendar size={9} className="text-slate-600" /> Login Date
                    </label>
                    <input
                      type="date"
                      value={formData.loginDate}
                      onChange={(e) => updateField('loginDate', e.target.value)}
                      className="w-full h-6 bg-slate-50 border-2 border-slate-200 rounded-lg px-2 text-[9px] font-black text-slate-900 outline-none focus:ring-2 focus:ring-slate-400 focus:bg-white transition-all"
                    />
                  </div>

                  {/* Login Time */}
                  <div className="space-y-0.5">
                    <label className="text-[8px] font-black text-slate-600 uppercase tracking-wider flex items-center gap-1 ml-0.5">
                      <Clock size={9} className="text-slate-600" /> Session Start
                    </label>
                    <input
                      type="time"
                      value={formData.loginTime}
                      onChange={(e) => updateField('loginTime', e.target.value)}
                      className="w-full h-6 bg-slate-50 border-2 border-slate-200 rounded-lg px-2 text-[9px] font-black text-slate-900 outline-none focus:ring-2 focus:ring-slate-400 focus:bg-white transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Ultra-Compact Matrix Guidelines Footer */}
            <div className="bg-white border-2 border-slate-200 rounded-lg p-2 shadow-sm relative overflow-hidden">
              <div className="flex items-start gap-1.5">
                <div className="bg-slate-50 p-1 rounded-md h-fit">
                  <ShieldCheck size={12} className="text-slate-600" />
                </div>
                <div className="space-y-0.5">
                  <h4 className="text-[7px] font-black text-slate-600 uppercase tracking-wider leading-none">Security Override Protocol</h4>
                  <p className="text-[9px] text-slate-600 font-bold leading-tight">
                    Identity-based session termination will immediately revoke all active JWT tokens for <span className="text-slate-900 font-black">Trust Nagpur</span>. Targeted termination based on date-time parameters is recommended for audit-compliant overrides.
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
                        updateField('loginDate', date.toISOString().split('T')[0] || '');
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
