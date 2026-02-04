import React, { useState, useEffect } from 'react';
import {
  Calculator,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  FileText,
  Play,
  Eye,
  RefreshCw,
  Info,
  ShieldCheck,
  Building2,
  Calendar,
  ArrowRight,
  Database,
  Settings
} from 'lucide-react';
import { apiService } from '../../../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import dayjs from 'dayjs';
import {
  ConfigProvider,
  message,
  Spin,
  Input,
  Empty,
  Modal,
  Table,
  Tag,
  Tooltip,
  DatePicker
} from 'antd';

interface InterestCalculationResult {
  memberNumber: string;
  memberName: string;
  accountNumber: string;
  openingBalance: number;
  averageBalance: number;
  interestAmount: number;
  closingBalance: number;
  days: number;
}

interface InterestRunSummary {
  totalMembers: number;
  totalInterestAmount: number;
  fromDate: string;
  toDate: string;
  interestRate: number;
  voucherNumber: string;
  calculationDate: string;
  memberCalculations: InterestCalculationResult[];
}

interface InterestHistory {
  id: number;
  intType: string;
  fromDate: string;
  toDate: string;
  rate: number;
  totalAmount: number;
  memberCount: number;
}

const UpdateSavingInterest: React.FC = () => {
  // States
  const [formData, setFormData] = useState({
    fromDate: '',
    toDate: '',
    interestRate: 4.0,
    accountHead: 'A1001',
    voucherNumber: '',
    narration: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [previewResult, setPreviewResult] = useState<InterestRunSummary | null>(null);
  const [interestHistory, setInterestHistory] = useState<InterestHistory[]>([]);
  const [currentRate, setCurrentRate] = useState<number>(4.0);

  // Initialize
  useEffect(() => {
    initializeComponent();
  }, []);

  const initializeComponent = async () => {
    setIsLoading(true);
    try {
      await Promise.all([
        loadCurrentRate(),
        loadHistory()
      ]);
      setDefaultDates();
    } catch (err) {
      console.error('Initialization error:', err);
      message.error('Failed to initialize component');
    } finally {
      setIsLoading(false);
    }
  };

  const setDefaultDates = () => {
    const now = dayjs();
    const currentQuarter = Math.floor(now.month() / 3);
    const quarterStart = dayjs().year(now.year()).month(currentQuarter * 3).date(1);
    const quarterEnd = quarterStart.add(3, 'month').date(0); // date(0) of next-next month gets last day of quarter

    setFormData(prev => ({
      ...prev,
      fromDate: quarterStart.format('YYYY-MM-DD'),
      toDate: quarterEnd.format('YYYY-MM-DD'),
    }));
  };

  const loadCurrentRate = async () => {
    const response = await apiService.getCurrentInterestRate();
    if (response.success && response.data) {
      const rate = typeof response.data === 'number' ? response.data : 4.0;
      setCurrentRate(rate);
      setFormData(prev => ({ ...prev, interestRate: rate }));
    }
  };

  const loadHistory = async () => {
    const response = await apiService.getInterestHistory();
    if (response.success && response.data) {
      setInterestHistory(Array.isArray(response.data) ? response.data : []);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setValidationResult(null);
    setPreviewResult(null);
  };

  const validateParameters = async () => {
    if (!formData.fromDate || !formData.toDate || !formData.interestRate) {
      message.warning('Please fill in all required fields');
      return;
    }

    setIsValidating(true);
    try {
      const response = await apiService.validateInterestParameters(formData);
      if (response.success && response.data) {
        setValidationResult(response.data);
        if (response.data.valid) {
          message.success('Parameters validated successfully');
        } else {
          message.error(response.data.message || 'Validation failed');
        }
      }
    } catch (err) {
      message.error('Validation process failed');
    } finally {
      setIsValidating(false);
    }
  };

  const previewCalculation = async () => {
    setIsPreviewing(true);
    try {
      const response = await apiService.previewInterestCalculation(formData);
      if (response.success && response.data) {
        setPreviewResult(response.data);
        message.success('Preview generated for top 10 members');
      }
    } catch (err) {
      message.error('Preview failed');
    } finally {
      setIsPreviewing(false);
    }
  };

  const processInterest = async () => {
    Modal.confirm({
      title: 'Confirm Interest Posting',
      icon: <AlertCircle className="text-red-500" />,
      content: `This will calculate and credit interest to all eligible members for the period ${formData.fromDate} to ${formData.toDate}. This action cannot be undone.`,
      okText: 'Process Now',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        setIsProcessing(true);
        try {
          const response = await apiService.updateSavingInterest(formData);
          if (response.success) {
            Modal.success({
              title: 'Interest Posted Successfully',
              content: (
                <div className="space-y-2 mt-4">
                  <div className="flex justify-between"><span>Members Processed:</span> <b>{response.data.totalMembers}</b></div>
                  <div className="flex justify-between"><span>Total Interest:</span> <b>₹{formatCurrency(response.data.totalInterestAmount)}</b></div>
                  <div className="flex justify-between"><span>Voucher:</span> <Tag color="blue">{response.data.voucherNumber}</Tag></div>
                </div>
              )
            });
            loadHistory();
            setValidationResult(null);
            setPreviewResult(null);
          } else {
            message.error(response.message || 'Processing failed');
          }
        } catch (err) {
          message.error('A critical error occurred while processing');
        } finally {
          setIsProcessing(false);
        }
      }
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return dayjs(dateString).format('DD MMM YYYY');
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: 'var(--accent-color)',
          borderRadius: parseInt(document.documentElement.style.getPropertyValue('--corner-radius')) || 12,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-purple-100 overflow-hidden">
        <Spin spinning={isLoading} tip="Syncing with ledger..." size="large">

          {/* Header */}
          <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between z-10 shadow-sm shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl text-white shadow-lg shadow-purple-100 ring-2 ring-purple-50" style={{ backgroundColor: 'var(--accent-color)' }}>
                <Calculator size={18} />
              </div>
              <div>
                <h1 className="text-sm font-black text-slate-800 tracking-tight leading-none uppercase">Saving Interest Ledger</h1>
                <div className="flex items-center gap-1.5 mt-1 text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                  <Building2 size={10} style={{ color: 'var(--accent-color)' }} /> Financial Yield Configuration
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-purple-100" style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent-soft)' }}>
                <TrendingUp size={12} style={{ color: 'var(--accent-color)' }} />
                <span className="text-[10px] font-black uppercase tracking-tighter" style={{ color: 'var(--accent-color)' }}>Current Rate: {currentRate}%</span>
              </div>
              <button
                onClick={processInterest}
                disabled={isProcessing || !validationResult?.valid}
                className="h-9 px-4 disabled:bg-slate-300 text-white rounded-xl text-[10px] font-black shadow-md transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest"
                style={{ backgroundColor: 'var(--accent-color)' }}
              >
                {isProcessing ? <RefreshCw className="animate-spin" size={14} /> : <Play size={14} />}
                Execute Interest Posting
              </button>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 overflow-hidden p-4 flex gap-4">

            {/* Left Panel: Configuration */}
            <div className="w-[380px] flex flex-col gap-4 overflow-y-auto pr-1 custom-scrollbar">

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col"
              >
                <div className="bg-slate-50 border-b border-slate-100 px-4 py-3 flex items-center justify-between">
                  <h3 className="text-[11px] font-black text-slate-700 tracking-widest uppercase flex items-center gap-2">
                    <Settings size={14} className="text-purple-500" />
                    Parameters
                  </h3>
                </div>

                <div className="p-4 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">From Date</label>
                      <div className="relative">
                        <DatePicker
                          value={formData.fromDate ? dayjs(formData.fromDate) : null}
                          onChange={(date) => handleInputChange('fromDate', date ? date.format('YYYY-MM-DD') : '')}
                          format="DD-MMM-YYYY"
                          className="w-full h-9 text-xs font-bold border-slate-100 bg-slate-50 rounded-lg hover:bg-white focus:bg-white transition-all shadow-inner"
                          allowClear={false}
                          suffixIcon={<Calendar size={12} className="text-slate-300" />}
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">To Date</label>
                      <div className="relative">
                        <DatePicker
                          value={formData.toDate ? dayjs(formData.toDate) : null}
                          onChange={(date) => handleInputChange('toDate', date ? date.format('YYYY-MM-DD') : '')}
                          format="DD-MMM-YYYY"
                          className="w-full h-9 text-xs font-bold border-slate-100 bg-slate-50 rounded-lg hover:bg-white focus:bg-white transition-all shadow-inner"
                          allowClear={false}
                          suffixIcon={<Calendar size={12} className="text-slate-300" />}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">Yield Rate (% P.A.)</label>
                    <div className="relative">
                      <TrendingUp size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                      <Input
                        type="number"
                        step="0.01"
                        value={formData.interestRate}
                        onChange={e => handleInputChange('interestRate', parseFloat(e.target.value) || 0)}
                        className="h-9 pl-8 text-xs font-bold border-slate-100 bg-slate-50 rounded-lg shadow-inner"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">Ledger Head Code</label>
                    <div className="relative">
                      <Database size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                      <Input
                        value={formData.accountHead}
                        onChange={e => handleInputChange('accountHead', e.target.value)}
                        className="h-9 pl-8 text-xs font-bold border-slate-100 bg-slate-50 rounded-lg shadow-inner uppercase"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">Manual Voucher No (Optional)</label>
                    <div className="relative">
                      <FileText size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                      <Input
                        placeholder="Auto-generator active"
                        value={formData.voucherNumber}
                        onChange={e => handleInputChange('voucherNumber', e.target.value)}
                        className="h-9 pl-8 text-xs font-bold border-slate-100 bg-slate-50 rounded-lg shadow-inner"
                      />
                    </div>
                  </div>

                  <div className="h-px bg-slate-100 my-2" />

                  <div className="flex gap-2">
                    <button
                      onClick={validateParameters}
                      disabled={isValidating}
                      className="flex-1 h-9 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                    >
                      {isValidating ? <RefreshCw className="animate-spin" size={12} /> : <ShieldCheck size={12} />}
                      Validate
                    </button>
                    <button
                      onClick={previewCalculation}
                      disabled={isPreviewing || !validationResult?.valid}
                      className="flex-1 h-9 bg-purple-50 text-purple-600 border border-purple-100 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-purple-100 transition-all flex items-center justify-center gap-2"
                    >
                      {isPreviewing ? <RefreshCw className="animate-spin" size={12} /> : <Eye size={12} />}
                      Snapshot
                    </button>
                  </div>
                </div>
              </motion.div>

              {/* Status Notice */}
              <AnimatePresence mode="wait">
                {validationResult && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`rounded-2xl border p-4 shadow-sm ${validationResult.valid ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'}`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      {validationResult.valid ? <CheckCircle className="text-emerald-500" size={16} /> : <AlertCircle className="text-rose-500" size={16} />}
                      <span className={`text-[11px] font-black uppercase tracking-widest ${validationResult.valid ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {validationResult.valid ? 'Ready to Commit' : 'Validation Error'}
                      </span>
                    </div>
                    <p className={`text-[10px] font-semibold leading-relaxed ${validationResult.valid ? 'text-emerald-800' : 'text-rose-800'}`}>
                      {validationResult.message}
                    </p>
                    {validationResult.valid && (
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <div className="bg-white/50 rounded-lg p-2 border border-emerald-100/50">
                          <div className="text-[8px] font-black text-emerald-500 uppercase tracking-tighter">Eligible Members</div>
                          <div className="text-sm font-black text-emerald-900">{validationResult.eligibleMembers}</div>
                        </div>
                        <div className="bg-white/50 rounded-lg p-2 border border-emerald-100/50">
                          <div className="text-[8px] font-black text-emerald-500 uppercase tracking-tighter">Cycle Days</div>
                          <div className="text-sm font-black text-emerald-900">365 (Annual)</div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* History List */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm h-full overflow-hidden flex flex-col">
                <h3 className="text-[11px] font-black text-slate-700 tracking-widest uppercase flex items-center gap-2 mb-4">
                  <Clock size={14} className="text-slate-400" />
                  Recent Batches
                </h3>
                <div className="space-y-3 overflow-y-auto custom-scrollbar flex-1 pr-1">
                  {interestHistory.length > 0 ? interestHistory.map(item => (
                    <div key={item.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl hover:border-purple-200 transition-all cursor-default overflow-hidden">
                      <div className="flex justify-between items-center mb-1.5">
                        <Tag color="purple" className="text-[9px] font-black uppercase m-0 px-2 rounded-md">Batch #{item.id}</Tag>
                        <span className="text-[10px] font-black text-slate-700">₹{formatCurrency(item.totalAmount)}</span>
                      </div>
                      <div className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter flex items-center gap-1">
                        <Calendar size={10} /> {formatDate(item.fromDate)} - {formatDate(item.toDate)}
                      </div>
                      <div className="text-[9px] font-black text-purple-500 uppercase tracking-widest mt-1.5">
                        {item.memberCount} Members • {item.rate}%
                      </div>
                    </div>
                  )) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={<span className="text-[10px] uppercase font-black text-slate-300">No batch history</span>} />}
                </div>
              </div>
            </div>

            {/* Right Panel: Preview Area */}
            <div className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
              <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-white p-2 rounded-lg shadow-sm">
                    <Eye size={16} className="text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-slate-700 uppercase tracking-widest">Calculation Sandbox</h3>
                    <p className="text-[9px] font-bold text-slate-400 uppercase mt-0.5 tracking-tighter">Real-time ledger projection before posting</p>
                  </div>
                </div>
                {previewResult && (
                  <div className="flex gap-4 pr-2">
                    <div className="text-right">
                      <div className="text-[8px] font-black text-slate-400 uppercase">Projected Total</div>
                      <div className="text-sm font-black text-purple-600 leading-none mt-1">₹{formatCurrency(previewResult.totalInterestAmount)}</div>
                    </div>
                    <div className="w-px h-8 bg-slate-200" />
                    <div className="text-right">
                      <div className="text-[8px] font-black text-slate-400 uppercase">Sample Size</div>
                      <div className="text-sm font-black text-slate-700 leading-none mt-1">{previewResult.totalMembers}</div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-auto bg-white relative p-4">
                <AnimatePresence mode="wait">
                  {previewResult ? (
                    <motion.div
                      key="preview"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <Table
                        dataSource={previewResult.memberCalculations}
                        pagination={false}
                        size="small"
                        rowKey="memberNumber"
                        className="custom-table"
                        columns={[
                          {
                            title: 'Member / Account',
                            dataIndex: 'memberName',
                            render: (_, rec) => (
                              <div className="flex flex-col">
                                <span className="text-[11px] font-black text-slate-700 leading-none uppercase">{rec.memberName}</span>
                                <span className="text-[9px] font-bold text-slate-400 mt-1 uppercase">A/C: {rec.accountNumber}</span>
                              </div>
                            )
                          },
                          {
                            title: 'Op. Balance',
                            dataIndex: 'openingBalance',
                            align: 'right',
                            render: val => <span className="text-[11px] font-bold text-slate-600">₹{formatCurrency(val)}</span>
                          },
                          {
                            title: 'Avg. Yield Bal',
                            dataIndex: 'averageBalance',
                            align: 'right',
                            render: val => (
                              <Tooltip title="Daily Average Balance">
                                <span className="text-[11px] font-black text-slate-900 bg-slate-50 px-2 py-1 rounded-md">₹{formatCurrency(val)}</span>
                              </Tooltip>
                            )
                          },
                          {
                            title: 'Days',
                            dataIndex: 'days',
                            align: 'center',
                            render: val => <span className="text-[10px] font-black text-slate-400">{val}d</span>
                          },
                          {
                            title: 'Accrued Interest',
                            dataIndex: 'interestAmount',
                            align: 'right',
                            render: val => <span className="text-[11px] font-black text-emerald-600">₹{formatCurrency(val)}</span>
                          },
                          {
                            title: 'Projected Cr',
                            dataIndex: 'closingBalance',
                            align: 'right',
                            render: val => <ArrowRight size={10} className="inline mr-2 text-slate-300" /> && <span className="text-[11px] font-black text-indigo-500">₹{formatCurrency(val)}</span>
                          }
                        ]}
                      />
                      <div className="mt-4 p-4 bg-purple-50 rounded-2xl border border-purple-100 border-dashed flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Info size={16} className="text-purple-500" />
                          <p className="text-[10px] font-semibold text-purple-800 leading-relaxed uppercase">
                            Preview only shows the top 10 eligible samples. Posting will process the entire ruleset.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="h-full flex flex-col items-center justify-center py-20 opacity-40 select-none grayscale"
                    >
                      <Database size={64} className="text-slate-200 mb-6" />
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">No Projected Data</h3>
                      <p className="text-[10px] font-bold text-slate-300 uppercase mt-2">Validate and request a snapshot to view projections</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Guidelines Footer */}
          <div className="px-6 py-2.5 bg-white border-t border-slate-200 flex items-center justify-between gap-6 shrink-0 z-10">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-pulse" />
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Yield Methodology: Daily Balance Basis</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={12} className="text-slate-300" />
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Auto-Sync Enabled</span>
              </div>
            </div>
            <div className="flex items-center gap-4 text-slate-400">
              <span className="text-[9px] font-bold uppercase tracking-tighter">System ID: 0xFF-INTEREST-POST</span>
              <div className="w-px h-3 bg-slate-200" />
              <span className="text-[9px] font-black text-slate-300 uppercase letter-widest">Ver 2.4.1</span>
            </div>
          </div>
        </Spin>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
        
        .custom-table .ant-table { background: transparent; }
        .custom-table .ant-table-thead > tr > th { 
          background: #f8fafc !important; 
          font-size: 9px !important; 
          font-weight: 900 !important; 
          text-transform: uppercase !important; 
          letter-spacing: 1px !important;
          color: #94a3b8 !important;
          border-bottom: 2px solid #f1f5f9 !important;
          padding: 12px 16px !important;
        }
        .custom-table .ant-table-tbody > tr > td {
          padding: 12px 16px !important;
          border-bottom: 1px solid #f8fafc !important;
        }
        .custom-table .ant-table-tbody > tr:hover > td {
          background: #faf5ff !important;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default UpdateSavingInterest;
