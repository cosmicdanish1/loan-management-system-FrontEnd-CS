import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  MessageSquare,
  Send,
  Mail,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  Zap,
  Users,
  TrendingUp,
  AlertCircle,
  Settings,
  Phone,
  MessageCircle
} from 'lucide-react';
import { ConfigProvider, Table, Button, Input, Select, Spin, Tag, Tooltip } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../services/api';

const { Option } = Select;
const { TextArea } = Input;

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

interface NotificationLog {
  id: number;
  memberNo: string;
  member?: {
    firstName: string;
    lastName: string;
  };
  channel: 'SMS' | 'WHATSAPP' | 'EMAIL';
  type: string;
  message: string;
  status: 'PENDING' | 'SENT' | 'FAILED' | 'CANCELLED';
  recipient: string;
  sentAt: string | null;
  errorMessage?: string;
  createdAt: string;
}

const CommunicationCenter: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [history, setHistory] = useState<NotificationLog[]>([]);
  const [stats, setStats] = useState({ pendingCount: 0, sentToday: 0 });
  const stableId = React.useRef(Math.random().toString(16).slice(2, 10).toUpperCase());

  const [formData, setFormData] = useState({
    memberNo: '',
    channel: 'SMS' as 'SMS' | 'WHATSAPP' | 'EMAIL',
    recipient: '',
    message: ''
  });

  const fetchHistory = useCallback(async () => {
    setRefreshing(true);
    try {
      const response = await apiService.getNotificationHistory(100);
      if (response.success && response.data) {
        setHistory(response.data);
      }
    } catch (err) {
      await showDialog('error', 'Fetch Error', 'Failed to fetch notification history. Please refresh and try again.');
    } finally {
      setRefreshing(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const response = await apiService.getNotificationStats();
      if (response.success && response.data) {
        setStats({
          pendingCount: response.data.pendingCount,
          sentToday: history.filter(h => {
            if (!h.sentAt) return false;
            const sentDate = new Date(h.sentAt);
            const today = new Date();
            return sentDate.toDateString() === today.toDateString();
          }).length
        });
      }
    } catch (err) {
      // Silent fail
    }
  }, [history]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleSendManual = useCallback(async () => {
    if (!formData.memberNo || !formData.message) {
      await showDialog('warning', 'Missing Fields', 'Please fill in Member Number and Message before sending.');
      return;
    }

    const confirmed = await showConfirm(
      'Send Notification',
      `Send ${formData.channel} notification to Member #${formData.memberNo}?\n\nMessage: ${formData.message}`
    );
    if (!confirmed) return;

    setLoading(true);
    try {
      const response = await apiService.sendManualNotification({
        memberNo: formData.memberNo,
        channel: formData.channel,
        message: formData.message,
        recipient: formData.recipient
      });

      if (response.success) {
        await showDialog('info', 'Message Queued', `${formData.channel} notification to Member #${formData.memberNo} has been queued for delivery.`);
        setFormData({ memberNo: '', channel: 'SMS', recipient: '', message: '' });
        setTimeout(fetchHistory, 1000);
      } else {
        await showDialog('error', 'Send Failed', response.message || 'Failed to queue message for delivery.');
      }
    } catch (err) {
      await showDialog('error', 'Send Error', 'Failed to send notification. Please check connection and try again.');
    } finally {
      setLoading(false);
    }
  }, [formData, fetchHistory]);

  const handleTriggerEmiCheck = useCallback(async () => {
    const confirmed = await showConfirm(
      'Trigger EMI Deficit Alerts',
      'This will send EMI deficit alerts to ALL members with outstanding dues. This action cannot be undone and may generate a large number of notifications.'
    );
    if (!confirmed) return;

    setLoading(true);
    try {
      const response = await apiService.triggerEmiCheck();
      if (response.success) {
        await showDialog('info', 'EMI Check Triggered', 'EMI alert generation has been triggered successfully. Notifications are being queued for delivery.');
        setTimeout(fetchHistory, 2000);
      } else {
        await showDialog('error', 'Trigger Failed', 'Failed to trigger EMI check. Please try again.');
      }
    } catch (err) {
      await showDialog('error', 'Trigger Error', 'Failed to trigger EMI check. Please check connection and try again.');
    } finally {
      setLoading(false);
    }
  }, [fetchHistory]);

  const handleInputChange = useCallback((field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const totals = useMemo(() => {
    const sent = history.filter(h => h.status === 'SENT').length;
    const failed = history.filter(h => h.status === 'FAILED').length;
    const pending = history.filter(h => h.status === 'PENDING').length;
    return { sent, failed, pending };
  }, [history]);

  const columns = useMemo(() => [
    {
      title: 'Recipient',
      key: 'recipient',
      width: 180,
      render: (record: NotificationLog) => (
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-slate-700 uppercase tracking-tight">
            {record.member ? `${record.member.firstName} ${record.member.lastName}` : 'Unknown'}
          </span>
          <span className="text-[8px] font-bold text-slate-400 uppercase mt-0.5">
            #{record.memberNo} | {record.recipient}
          </span>
        </div>
      ),
    },
    {
      title: 'Channel',
      dataIndex: 'channel',
      key: 'channel',
      width: 100,
      render: (channel: string) => {
        const config = {
          SMS: { icon: <Phone size={9} />, color: 'blue' },
          WHATSAPP: { icon: <MessageCircle size={9} />, color: 'green' },
          EMAIL: { icon: <Mail size={9} />, color: 'orange' }
        };
        const { icon, color } = config[channel] || config.SMS;
        return (
          <Tag icon={icon} color={color} className="text-[8px] font-black uppercase m-0 px-1.5 py-0 leading-none h-4 flex items-center w-fit">
            {channel}
          </Tag>
        );
      }
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type: string) => (
        <Tag color="default" className="text-[8px] font-bold uppercase m-0 px-1.5 py-0 leading-none h-4 flex items-center w-fit">
          {type.replace('_', ' ')}
        </Tag>
      )
    },
    {
      title: 'Message',
      dataIndex: 'message',
      key: 'message',
      ellipsis: true,
      render: (text: string) => (
        <Tooltip title={text}>
          <span className="text-[10px] font-medium text-slate-600 line-clamp-1">{text}</span>
        </Tooltip>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 90,
      render: (status: string, record: NotificationLog) => {
        const config = {
          SENT: { icon: <CheckCircle size={9} />, color: 'success' },
          PENDING: { icon: <Clock size={9} />, color: 'warning' },
          FAILED: { icon: <XCircle size={9} />, color: 'error' },
          CANCELLED: { icon: <AlertCircle size={9} />, color: 'default' }
        };
        const { icon, color } = config[status] || config.PENDING;
        return (
          <Tooltip title={record.errorMessage}>
            <Tag icon={icon} color={color} className="text-[8px] font-black uppercase m-0 px-1.5 py-0 leading-none h-4 flex items-center w-fit">
              {status}
            </Tag>
          </Tooltip>
        );
      }
    },
    {
      title: 'Time',
      dataIndex: 'sentAt',
      key: 'sentAt',
      width: 90,
      render: (date: string) => (
        <span className="text-[9px] font-bold text-slate-500 tabular-nums">
          {date ? new Date(date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'Pending'}
        </span>
      )
    }
  ], []);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#8b5cf6',
          borderRadius: 12,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-purple-50/20 to-slate-50 font-sans selection:bg-purple-100 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-white via-purple-50/20 to-white border-b border-purple-100/50 px-3 py-2 flex items-center justify-between z-10 shadow-sm shadow-purple-100/20 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-purple-600 via-violet-600 to-purple-700 p-1.5 rounded-lg text-white shadow-lg shadow-purple-300/50 ring-2 ring-purple-100">
              <MessageSquare size={16} />
            </div>
            <div>
              <h1 className="text-sm font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-800 via-purple-900 to-slate-800 tracking-tight leading-none uppercase">Communication Hub</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                <Zap size={9} className="text-purple-500" /> Multi-Channel Member Notification System
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              icon={<RefreshCw size={12} />}
              className="h-7 px-3 rounded-lg text-[9px] font-black uppercase tracking-widest border-slate-200 hover:border-purple-500 hover:text-purple-600 transition-all flex items-center gap-1.5"
              onClick={fetchHistory}
              loading={refreshing}
            >
              Refresh
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden p-2 flex gap-2">

          {/* Left Panel: Manual Send Form */}
          <div className="w-[280px] flex flex-col gap-1.5 overflow-y-auto pr-1 custom-scrollbar">

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-gradient-to-br from-white to-purple-50/20 border border-purple-100/50 rounded-xl overflow-hidden shadow-sm hover:shadow-md hover:shadow-purple-100/30 transition-all"
            >
              <div className="bg-gradient-to-r from-purple-50 via-violet-50/50 to-purple-50 border-b border-purple-100 px-2.5 py-1.5 flex items-center justify-between">
                <h3 className="text-[9px] font-black text-purple-700 tracking-widest uppercase flex items-center gap-1">
                  <Send size={11} className="text-purple-500" />
                  Manual Push
                </h3>
              </div>

              <div className="p-2 space-y-2">
                <div className="space-y-0.5">
                  <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">Member Number</label>
                  <Input
                    placeholder="e.g. 1024"
                    className="h-6 text-[10px] font-bold"
                    value={formData.memberNo}
                    onChange={e => handleInputChange('memberNo', e.target.value)}
                  />
                </div>

                <div className="space-y-0.5">
                  <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">Channel</label>
                  <Select
                    className="w-full custom-select-sm"
                    value={formData.channel}
                    onChange={v => handleInputChange('channel', v)}
                    size="small"
                  >
                    <Option value="SMS"><Phone size={10} className="inline mr-1" /> SMS</Option>
                    <Option value="WHATSAPP"><MessageCircle size={10} className="inline mr-1" /> WhatsApp</Option>
                    <Option value="EMAIL"><Mail size={10} className="inline mr-1" /> Email</Option>
                  </Select>
                </div>

                <div className="space-y-0.5">
                  <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">Recipient Override</label>
                  <Input
                    placeholder="Phone or Email (optional)"
                    className="h-6 text-[10px] font-bold"
                    value={formData.recipient}
                    onChange={e => handleInputChange('recipient', e.target.value)}
                  />
                  <p className="text-[7px] text-slate-400 ml-0.5">Leave blank to use member's registered detail</p>
                </div>

                <div className="space-y-0.5">
                  <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">Message Content</label>
                  <TextArea
                    rows={4}
                    placeholder="Type your message here..."
                    className="text-[10px] font-medium"
                    value={formData.message}
                    onChange={e => handleInputChange('message', e.target.value)}
                  />
                </div>

                <Button
                  type="primary"
                  block
                  icon={<Send size={12} />}
                  onClick={handleSendManual}
                  loading={loading}
                  className="h-7 bg-gradient-to-r from-purple-600 via-violet-600 to-purple-700 hover:from-purple-700 hover:via-violet-700 hover:to-purple-800 font-black uppercase tracking-widest text-[8px] mt-1 shadow-md shadow-purple-200/50 border-0"
                >
                  Send Now
                </Button>
              </div>
            </motion.div>

            {/* Auto-Triggers Card */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gradient-to-br from-white to-purple-50/20 border border-purple-100/50 rounded-xl overflow-hidden shadow-sm"
            >
              <div className="bg-gradient-to-r from-purple-50 via-violet-50/50 to-purple-50 border-b border-purple-100 px-2.5 py-1.5 flex items-center justify-between">
                <h3 className="text-[9px] font-black text-purple-700 tracking-widest uppercase flex items-center gap-1">
                  <Settings size={11} className="text-purple-500" />
                  Auto-Triggers
                </h3>
              </div>

              <div className="p-2 space-y-1.5">
                <div className="flex items-center justify-between p-1.5 bg-purple-50/50 rounded-lg">
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-[8px] font-bold text-slate-600">EMI Deficit Alert</span>
                  </div>
                  <Tag color="green" className="text-[7px] font-black uppercase m-0 px-1 py-0 leading-none h-3.5 flex items-center">Active</Tag>
                </div>

                <div className="flex items-center justify-between p-1.5 bg-purple-50/50 rounded-lg">
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-[8px] font-bold text-slate-600">Transaction Alerts</span>
                  </div>
                  <Tag color="green" className="text-[7px] font-black uppercase m-0 px-1 py-0 leading-none h-3.5 flex items-center">Active</Tag>
                </div>

                <div className="flex items-center justify-between p-1.5 bg-purple-50/50 rounded-lg">
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
                    <span className="text-[8px] font-bold text-slate-600">Monthly Summary</span>
                  </div>
                  <Tag color="orange" className="text-[7px] font-black uppercase m-0 px-1 py-0 leading-none h-3.5 flex items-center">Scheduled</Tag>
                </div>

                <Button
                  block
                  size="small"
                  icon={<Zap size={10} />}
                  onClick={handleTriggerEmiCheck}
                  loading={loading}
                  className="h-6 text-[8px] font-black uppercase tracking-wider mt-1 border-purple-200 hover:border-purple-500 hover:text-purple-600"
                >
                  Trigger EMI Check
                </Button>
              </div>
            </motion.div>

            {/* Quick Stats */}
            <AnimatePresence>
              {history.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="grid grid-cols-1 gap-1.5"
                >
                  <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-lg p-2 text-white shadow-md shadow-emerald-100 relative overflow-hidden group">
                    <CheckCircle size={40} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[7px] font-black uppercase tracking-wider opacity-80 mb-0.5">Sent</div>
                    <div className="text-sm font-black leading-none">{totals.sent}</div>
                  </div>

                  <div className="bg-gradient-to-br from-orange-600 to-orange-700 rounded-lg p-2 text-white shadow-md shadow-orange-100 relative overflow-hidden group">
                    <Clock size={40} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[7px] font-black uppercase tracking-wider opacity-80 mb-0.5">Pending</div>
                    <div className="text-sm font-black leading-none">{totals.pending}</div>
                  </div>

                  <div className="bg-gradient-to-br from-rose-600 to-rose-700 rounded-lg p-2 text-white shadow-md shadow-rose-100 relative overflow-hidden group">
                    <XCircle size={40} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[7px] font-black uppercase tracking-wider opacity-80 mb-0.5">Failed</div>
                    <div className="text-sm font-black leading-none">{totals.failed}</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Panel: Delivery Logs */}
          <div className="flex-1 bg-white border border-purple-100 rounded-xl shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-purple-50 via-violet-50/50 to-purple-50 border-b border-purple-100 px-2.5 py-1.5 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="bg-white p-1 rounded-lg shadow-sm border border-purple-100">
                  <TrendingUp size={12} className="text-purple-600" />
                </div>
                <div>
                  <h3 className="text-[9px] font-black text-purple-700 uppercase tracking-widest leading-none">Delivery Logs</h3>
                  <p className="text-[7px] font-bold text-slate-400 uppercase mt-0.5 tracking-tight">Real-time notification tracking</p>
                </div>
              </div>

              {history.length > 0 && (
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <div className="text-[7px] font-black text-slate-400 uppercase mb-0.5">Total Logs</div>
                    <div className="text-xs font-black leading-none text-purple-600">{history.length}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-auto p-2 custom-scrollbar bg-purple-50/10">
              <Spin spinning={refreshing} tip="Loading notification logs...">
                {history.length > 0 ? (
                  <Table
                    dataSource={history}
                    columns={columns}
                    rowKey="id"
                    pagination={{ pageSize: 20, size: 'small' }}
                    size="small"
                    className="custom-comm-table"
                    rowClassName="hover:bg-purple-50/50 transition-colors"
                  />
                ) : (
                  <div className="h-[400px] flex flex-col items-center justify-center opacity-30 grayscale pointer-events-none select-none">
                    <MessageSquare size={60} className="text-slate-200 mb-4" />
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No Notifications Yet</h3>
                    <p className="text-[8px] font-bold text-slate-300 uppercase mt-1.5">Send your first message using the form</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-white border-t border-purple-100 px-2.5 py-1.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
              <span className="text-[7px] font-black text-slate-400 uppercase tracking-wider">System: Operational</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <Users size={10} />
              <span className="text-[7px] font-black uppercase tracking-wider">SMS/WhatsApp/Email Ready</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[7px] font-black text-slate-300 uppercase tracking-tight">Communication v2.1.0</span>
            <div className="w-px h-2.5 bg-purple-100" />
            <div className="bg-purple-50 px-1.5 py-0.5 rounded text-[7px] font-bold text-slate-400 uppercase tabular-nums tracking-wider">
              ID: {stableId.current}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        
        .custom-select-sm .ant-select-selector { 
          height: 24px !important; 
          min-height: 24px !important; 
          padding: 0 6px !important;
          font-size: 10px !important;
          font-weight: 700 !important;
        }
        .custom-select-sm .ant-select-selection-item { 
          line-height: 22px !important; 
          font-size: 10px !important;
        }
        .custom-select-sm .ant-select-arrow { 
          font-size: 10px !important; 
        }
        
        .custom-comm-table .ant-table { background: transparent !important; }
        .custom-comm-table .ant-table-thead > tr > th { 
          background: #faf5ff !important; 
          font-size: 8px !important; 
          font-weight: 900 !important; 
          text-transform: uppercase !important; 
          letter-spacing: 1.2px !important;
          color: #94a3b8 !important;
          border-bottom: 2px solid #f3e8ff !important;
          padding: 8px 12px !important;
        }
        .custom-comm-table .ant-table-tbody > tr > td {
          padding: 8px 12px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }
        .custom-comm-table .ant-pagination {
          margin: 12px 0 0 0 !important;
        }
        
        @media print {
           .h-screen { height: auto !important; overflow: visible !important; }
           .z-10, .w-[280px], .custom-scrollbar, .bg-white.border-b, .bg-white.border-t { display: none !important; }
           .flex-1 { margin: 0 !important; padding: 0 !important; }
           .rounded-xl { border-radius: 0 !important; border: 1px solid #eee !important; }
           .bg-purple-50\/10 { background: white !important; }
        }
      `}</style>
    </ConfigProvider>
  );
};

export default CommunicationCenter;
