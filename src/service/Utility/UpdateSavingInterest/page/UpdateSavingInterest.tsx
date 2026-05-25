import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
  Spin,
  Input,
  Empty,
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
      buttons: ['Post Now', 'Cancel'], defaultId: 0, cancelId: 1,
    });
    return result?.response === 0;
  }
  return window.confirm(`${title}\n\n${detail}`);
};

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

  const initializeComponent = useCallback(async () => {
    setIsLoading(true);
    try {
      await Promise.all([
        loadCurrentRate(),
        loadHistory()
      ]);
      setDefaultDates();
    } catch (err) {
      await showDialog('error', 'Initialization Error', 'Failed to initialize component. Please refresh and try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const setDefaultDates = useCallback(() => {
    const now = dayjs();
    const currentQuarter = Math.floor(now.month() / 3);
    const quarterStart = dayjs().year(now.year()).month(currentQuarter * 3).date(1);
    const quarterEnd = quarterStart.add(3, 'month').date(0);

    setFormData(prev => ({
      ...prev,
      fromDate: quarterStart.format('YYYY-MM-DD'),
      toDate: quarterEnd.format('YYYY-MM-DD'),
    }));
  }, []);

  const loadCurrentRate = useCallback(async () => {
    const response = await apiService.getCurrentInterestRate();
    if (response.success && response.data) {
      const rate = typeof response.data === 'number' ? response.data : 4.0;
      setCurrentRate(rate);
      setFormData(prev => ({ ...prev, interestRate: rate }));
    }
  }, []);

  const loadHistory = useCallback(async () => {
    const response = await apiService.getInterestHistory();
    if (response.success && response.data) {
      setInterestHistory(Array.isArray(response.data) ? response.data : []);
    }
  }, []);

  const handleInputChange = useCallback((field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setValidationResult(null);
    setPreviewResult(null);
  }, []);

  const validateParameters = useCallback(async () => {
    if (!formData.fromDate || !formData.toDate || !formData.interestRate) {
      await showDialog('warning', 'Missing Fields', 'Please fill in all required fields: From Date, To Date, and Interest Rate.');
      return;
    }

    setIsValidating(true);
    try {
      const response = await apiService.validateInterestParameters(formData);
      if (response.success && response.data) {
        setValidationResult(response.data);
        if (response.data.valid) {
          await showDialog('info', 'Validation Passed', 'Parameters validated successfully. You may proceed to snapshot or post interest.');
        } else {
          await showDialog('error', 'Validation Failed', response.data.message || 'Validation failed. Please check your parameters.');
        }
      }
    } catch (err) {
      await showDialog('error', 'Validation Error', 'Validation process failed. Please try again.');
    } finally {
      setIsValidating(false);
    }
  }, [formData]);

  const previewCalculation = useCallback(async () => {
    setIsPreviewing(true);
    try {
      const response = await apiService.previewInterestCalculation(formData);
      if (response.success && response.data) {
        setPreviewResult(response.data);
      } else {
        await showDialog('error', 'Preview Failed', 'Could not generate preview. Please check parameters and try again.');
      }
    } catch (err) {
      await showDialog('error', 'Preview Error', 'Preview calculation failed. Please try again.');
    } finally {
      setIsPreviewing(false);
    }
  }, [formData]);

  const processInterest = useCallback(async () => {
    const confirmed = await showConfirm(
      'Confirm Interest Posting',
      `This will calculate and credit interest to all eligible members for the period ${formData.fromDate} to ${formData.toDate}.\n\nThis action cannot be undone.`
    );
    if (!confirmed) return;

    setIsProcessing(true);
    try {
      const response = await apiService.updateSavingInterest(formData);
      if (response.success) {
        await showDialog(
          'info',
          'Interest Posted Successfully',
          `Members Processed : ${response.data.totalMembers}\nTotal Interest    : ₹${formatCurrency(response.data.totalInterestAmount)}\nVoucher Number    : ${response.data.voucherNumber}`
        );
        loadHistory();
        setValidationResult(null);
        setPreviewResult(null);
      } else {
        await showDialog('error', 'Processing Failed', response.message || 'Interest posting failed. Please contact support.');
      }
    } catch (err) {
      await showDialog('error', 'Critical Error', 'A critical error occurred while processing interest. No records were modified.');
    } finally {
      setIsProcessing(false);
    }
  }, [formData, loadHistory]);

  const formatCurrency = useCallback((amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }, []);

  const formatDate = useCallback((dateString: string) => {
    return dayjs(dateString).format('DD MMM YYYY');
  }, []);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: 'var(--accent-color)',
          borderRadius: parseInt(getComputedStyle(document.documentElement).getPropertyValue('--corner-radius')) || 12,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-emerald-50/20 to-slate-50 font-sans selection:bg-emerald-100 overflow-hidden">
        <Spin spinning={isLoading} tip="Syncing with ledger..." size="large">

          {/* Header */}
          <div className="bg-gradient-to-r from-white via-emerald-50/20 to-white border-b border-emerald-100/50 px-3 py-2 flex items-center justify-between z-10 shadow-sm shadow-emerald-100/20 shrink-0 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-300/50 ring-2 ring-emerald-100">
                <Calculator size={16} />
              </div>
              <div>
                <h1 className="text-sm font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-800 via-emerald-900 to-slate-800 tracking-tight leading-none uppercase">Saving Interest Ledger</h1>
                <div className="flex items-center gap-1 mt-0.5 text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                  <Building2 size={9} className="text-emerald-500" /> Financial Yield Configuration
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-lg bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 shadow-sm shadow-emerald-100/50">
                <TrendingUp size={11} className="text-emerald-600" />
                <span className="text-[9px] font-black uppercase tracking-tighter text-emerald-700">Current Rate: {currentRate}%</span>
              </div>
              <button
                onClick={processInterest}
                disabled={isProcessing || !validationResult?.valid}
                className="h-7 px-3 disabled:bg-slate-300 text-white rounded-lg text-[9px] font-black shadow-lg shadow-emerald-200/50 transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest bg-gradient-to-r from-emerald-600 via-emerald-600 to-teal-600 hover:from-emerald-700 hover:via-emerald-700 hover:to-teal-700 border-0"
              >
                {isProcessing ? <RefreshCw className="animate-spin" size={12} /> : <Play size={12} />}
                Execute Interest Posting
              </button>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 overflow-hidden p-2 flex gap-2">

            {/* Left Panel: Configuration */}
            <div className="w-[280px] flex flex-col gap-1.5 overflow-y-auto pr-1 custom-scrollbar">

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-br from-white to-emerald-50/20 border border-emerald-100/50 rounded-xl overflow-hidden shadow-sm hover:shadow-md hover:shadow-emerald-100/30 transition-all flex flex-col"
              >
                <div className="bg-gradient-to-r from-emerald-50 via-teal-50/50 to-emerald-50 border-b border-emerald-100 px-2.5 py-1.5 flex items-center justify-between">
                  <h3 className="text-[9px] font-black text-emerald-700 tracking-widest uppercase flex items-center gap-1">
                    <Settings size={11} className="text-emerald-500" />
                    Parameters
                  </h3>
                </div>

                <div className="p-2 space-y-1.5">
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="space-y-0.5">
                      <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">From Date</label>
                      <div className="relative">
                        <DatePicker
                          value={formData.fromDate ? dayjs(formData.fromDate) : null}
                          onChange={(date) => handleInputChange('fromDate', date ? date.format('YYYY-MM-DD') : '')}
                          format="DD-MMM-YYYY"
                          className="w-full h-6 text-[10px] font-bold border-emerald-200 bg-gradient-to-br from-slate-50 to-emerald-50/30 rounded-lg hover:bg-white focus:bg-white transition-all shadow-inner focus:ring-1 focus:ring-emerald-200"
                          allowClear={false}
                          suffixIcon={<Calendar size={10} className="text-emerald-400" />}
                        />
                      </div>
                    </div>
                    <div className="space-y-0.5">
                      <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">To Date</label>
                      <div className="relative">
                        <DatePicker
                          value={formData.toDate ? dayjs(formData.toDate) : null}
                          onChange={(date) => handleInputChange('toDate', date ? date.format('YYYY-MM-DD') : '')}
                          format="DD-MMM-YYYY"
                          className="w-full h-6 text-[10px] font-bold border-emerald-200 bg-gradient-to-br from-slate-50 to-emerald-50/30 rounded-lg hover:bg-white focus:bg-white transition-all shadow-inner focus:ring-1 focus:ring-emerald-200"
                          allowClear={false}
                          suffixIcon={<Calendar size={10} className="text-emerald-400" />}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">Yield Rate (% P.A.)</label>
                    <div className="relative">
                      <TrendingUp size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-emerald-400" />
                      <Input
                        type="number"
                        step="0.01"
                        value={formData.interestRate}
                        onChange={e => handleInputChange('interestRate', parseFloat(e.target.value) || 0)}
                        className="h-6 pl-7 text-[10px] font-bold border-emerald-200 bg-gradient-to-br from-slate-50 to-emerald-50/30 rounded-lg shadow-inner focus:ring-1 focus:ring-emerald-200"
                      />
                    </div>
                  </div>

                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">Ledger Head Code</label>
                    <div className="relative">
                      <Database size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
                      <Input
                        value={formData.accountHead}
                        onChange={e => handleInputChange('accountHead', e.target.value)}
                        className="h-6 pl-7 text-[10px] font-bold border-slate-200 bg-gradient-to-br from-slate-50 to-slate-100/30 rounded-lg shadow-inner uppercase focus:ring-1 focus:ring-slate-200"
                      />
                    </div>
                  </div>

                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">Manual Voucher (Optional)</label>
                    <div className="relative">
                      <FileText size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
                      <Input
                        placeholder="Auto-generated"
                        value={formData.voucherNumber}
                        onChange={e => handleInputChange('voucherNumber', e.target.value)}
                        className="h-6 pl-7 text-[10px] font-bold border-slate-200 bg-gradient-to-br from-slate-50 to-slate-100/30 rounded-lg shadow-inner focus:ring-1 focus:ring-slate-200"
                      />
                    </div>
                  </div>

                  <div className="h-px bg-emerald-100 my-0.5" />

                  <div className="flex gap-1">
                    <button
                      onClick={validateParameters}
                      disabled={isValidating}
                      className="flex-1 h-6 bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-lg text-[8px] font-black uppercase tracking-widest hover:from-slate-800 hover:to-slate-700 transition-all flex items-center justify-center gap-1 shadow-md"
                    >
                      {isValidating ? <RefreshCw className="animate-spin" size={10} /> : <ShieldCheck size={10} />}
                      Validate
                    </button>
                    <button
                      onClick={previewCalculation}
                      disabled={isPreviewing || !validationResult?.valid}
                      className="flex-1 h-6 bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-700 border border-emerald-200 rounded-lg text-[8px] font-black uppercase tracking-widest hover:from-emerald-100 hover:to-teal-100 transition-all flex items-center justify-center gap-1 shadow-sm"
                    >
                      {isPreviewing ? <RefreshCw className="animate-spin" size={10} /> : <Eye size={10} />}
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
                    className={`rounded-lg border p-2 shadow-md ${validationResult.valid ? 'bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200 shadow-emerald-100/50' : 'bg-gradient-to-br from-rose-50 to-red-50 border-rose-200 shadow-rose-100/50'}`}
                  >
                    <div className="flex items-center gap-1 mb-1">
                      {validationResult.valid ? <CheckCircle className="text-emerald-600 drop-shadow-sm" size={12} /> : <AlertCircle className="text-rose-600 drop-shadow-sm" size={12} />}
                      <span className={`text-[9px] font-black uppercase tracking-widest ${validationResult.valid ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {validationResult.valid ? 'Ready to Commit' : 'Validation Error'}
                      </span>
                    </div>
                    <p className={`text-[8px] font-semibold leading-relaxed ${validationResult.valid ? 'text-emerald-800' : 'text-rose-800'}`}>
                      {validationResult.message}
                    </p>
                    {validationResult.valid && (
                      <div className="mt-1.5 grid grid-cols-2 gap-1">
                        <div className="bg-white/70 rounded-md p-1 border border-emerald-100/50 shadow-sm">
                          <div className="text-[6px] font-black text-emerald-600 uppercase tracking-tighter">Eligible Members</div>
                          <div className="text-xs font-black text-emerald-900">{validationResult.eligibleMembers}</div>
                        </div>
                        <div className="bg-white/70 rounded-md p-1 border border-emerald-100/50 shadow-sm">
                          <div className="text-[6px] font-black text-emerald-600 uppercase tracking-tighter">Cycle Days</div>
                          <div className="text-xs font-black text-emerald-900">365 (Annual)</div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* History List */}
              <div className="bg-gradient-to-br from-white to-slate-50 border border-slate-200 rounded-xl p-2 shadow-sm flex-1 overflow-hidden flex flex-col min-h-0">
                <h3 className="text-[9px] font-black text-slate-700 tracking-widest uppercase flex items-center gap-1 mb-1.5">
                  <Clock size={11} className="text-slate-400" />
                  Recent Batches
                </h3>
                <div className="space-y-1.5 overflow-y-auto custom-scrollbar flex-1 pr-0.5">
                  {interestHistory.length > 0 ? interestHistory.map(item => (
                    <div key={item.id} className="p-1.5 bg-gradient-to-br from-slate-50 to-slate-100/50 border border-slate-200 rounded-lg hover:border-emerald-200 hover:shadow-sm transition-all cursor-default overflow-hidden">
                      <div className="flex justify-between items-center mb-0.5">
                        <Tag color="green" className="text-[7px] font-black uppercase m-0 px-1 rounded-md leading-none py-0">Batch #{item.id}</Tag>
                        <span className="text-[8px] font-black text-slate-700">₹{formatCurrency(item.totalAmount)}</span>
                      </div>
                      <div className="text-[7px] font-bold text-slate-400 uppercase tracking-tighter flex items-center gap-0.5">
                        <Calendar size={8} /> {formatDate(item.fromDate)} - {formatDate(item.toDate)}
                      </div>
                      <div className="text-[7px] font-black text-emerald-600 uppercase tracking-widest mt-0.5">
                        {item.memberCount} Members • {item.rate}%
                      </div>
                    </div>
                  )) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={<span className="text-[8px] uppercase font-black text-slate-300">No batch history</span>} />}
                </div>
              </div>
            </div>

            {/* Right Panel: Preview Area */}
            <div className="flex-1 bg-gradient-to-br from-white to-slate-50 border border-slate-200 rounded-xl shadow-md shadow-slate-100/50 overflow-hidden flex flex-col">
              <div className="bg-gradient-to-r from-slate-50 via-emerald-50/30 to-slate-50 border-b border-emerald-100/50 px-4 py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="bg-white p-1.5 rounded-lg shadow-sm border border-emerald-100">
                    <Eye size={14} className="text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-widest">Calculation Sandbox</h3>
                    <p className="text-[8px] font-bold text-slate-400 uppercase mt-0.5 tracking-tighter">Real-time ledger projection before posting</p>
                  </div>
                </div>
                {previewResult && (
                  <div className="flex gap-3 pr-1">
                    <div className="text-right">
                      <div className="text-[7px] font-black text-slate-400 uppercase">Projected Total</div>
                      <div className="text-sm font-black text-emerald-600 leading-none mt-0.5">₹{formatCurrency(previewResult.totalInterestAmount)}</div>
                    </div>
                    <div className="w-px h-7 bg-slate-200" />
                    <div className="text-right">
                      <div className="text-[7px] font-black text-slate-400 uppercase">Sample Size</div>
                      <div className="text-sm font-black text-slate-700 leading-none mt-0.5">{previewResult.totalMembers}</div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-auto bg-white relative p-2.5">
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
                                <span className="text-[10px] font-black text-slate-700 leading-none uppercase">{rec.memberName}</span>
                                <span className="text-[8px] font-bold text-slate-400 mt-0.5 uppercase">A/C: {rec.accountNumber}</span>
                              </div>
                            )
                          },
                          {
                            title: 'Op. Balance',
                            dataIndex: 'openingBalance',
                            align: 'right',
                            render: val => <span className="text-[10px] font-bold text-slate-600">₹{formatCurrency(val)}</span>
                          },
                          {
                            title: 'Avg. Yield Bal',
                            dataIndex: 'averageBalance',
                            align: 'right',
                            render: val => (
                              <Tooltip title="Daily Average Balance">
                                <span className="text-[10px] font-black text-slate-900 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-100">₹{formatCurrency(val)}</span>
                              </Tooltip>
                            )
                          },
                          {
                            title: 'Days',
                            dataIndex: 'days',
                            align: 'center',
                            render: val => <span className="text-[9px] font-black text-slate-400">{val}d</span>
                          },
                          {
                            title: 'Accrued Interest',
                            dataIndex: 'interestAmount',
                            align: 'right',
                            render: val => <span className="text-[10px] font-black text-emerald-600">₹{formatCurrency(val)}</span>
                          },
                          {
                            title: 'Projected Cr',
                            dataIndex: 'closingBalance',
                            align: 'right',
                            render: val => <><ArrowRight size={9} className="inline mr-1.5 text-slate-300" /><span className="text-[10px] font-black text-indigo-600">₹{formatCurrency(val)}</span></>
                          }
                        ]}
                      />
                      <div className="mt-2.5 p-2.5 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border border-emerald-200 border-dashed flex items-center justify-between shadow-sm">
                        <div className="flex items-center gap-2">
                          <Info size={14} className="text-emerald-600" />
                          <p className="text-[9px] font-semibold text-emerald-800 leading-relaxed uppercase">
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
                      className="h-full flex flex-col items-center justify-center py-16 opacity-40 select-none grayscale"
                    >
                      <Database size={56} className="text-slate-200 mb-5" />
                      <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">No Projected Data</h3>
                      <p className="text-[9px] font-bold text-slate-300 uppercase mt-1.5">Validate and request a snapshot to view projections</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Guidelines Footer */}
          <div className="px-4 py-1.5 bg-gradient-to-r from-white via-emerald-50/20 to-white border-t border-emerald-100/50 flex items-center justify-between gap-4 shrink-0 z-10 backdrop-blur-sm shadow-[0_-2px_10px_rgba(16,185,129,0.05)]">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <div className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse shadow-sm shadow-emerald-300" />
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">Yield Methodology: Daily Balance Basis</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock size={11} className="text-emerald-400" />
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">Auto-Sync Enabled</span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-slate-400">
              <span className="text-[8px] font-bold uppercase tracking-tighter">System ID: 0xFF-INTEREST-POST</span>
              <div className="w-px h-2.5 bg-slate-200" />
              <span className="text-[8px] font-black text-slate-300 uppercase letter-widest">Ver 2.4.1</span>
            </div>
          </div>
        </Spin>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #d1fae5; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #a7f3d0; }
        
        .custom-table .ant-table { background: transparent; }
        .custom-table .ant-table-thead > tr > th { 
          background: linear-gradient(to right, #f8fafc, #f0fdf4, #f8fafc) !important; 
          font-size: 8px !important; 
          font-weight: 900 !important; 
          text-transform: uppercase !important; 
          letter-spacing: 1px !important;
          color: #94a3b8 !important;
          border-bottom: 2px solid #d1fae5 !important;
          padding: 10px 12px !important;
        }
        .custom-table .ant-table-tbody > tr > td {
          padding: 10px 12px !important;
          border-bottom: 1px solid #f8fafc !important;
        }
        .custom-table .ant-table-tbody > tr:hover > td {
          background: linear-gradient(to right, #f0fdf4, #ecfdf5, #f0fdf4) !important;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default UpdateSavingInterest;
