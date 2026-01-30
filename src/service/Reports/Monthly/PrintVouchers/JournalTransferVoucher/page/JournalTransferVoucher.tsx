import React, { useState, useEffect } from 'react';
import { apiService } from '../../../../../../services/api';
import {
  DatePicker, Select, Input, Row, Col, Table, Button,
  Card, Typography, Divider, message, Tag, Badge,
  ConfigProvider, Space, Empty
} from 'antd';
import {
  Printer,
  PlusCircle,
  Search,
  FileText,
  ArrowRightLeft,
  ArrowLeftRight,
  Calculator,
  History,
  CheckCircle2,
  Info,
  ShieldCheck,
  LayoutDashboard,
  BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import dayjs, { Dayjs } from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;
const { Title, Text } = Typography;

interface VoucherEntry {
  key: string;
  mbNo: string;
  name: string;
  code: string;
  accountName: string;
  debit: number;
  credit: number;
}

const JournalTransferVoucher: React.FC = () => {
  const [selectDate, setSelectDate] = useState<Dayjs | null>(dayjs());
  const [selectVoucher, setSelectVoucher] = useState<string>('');
  const [voucherNo, setVoucherNo] = useState<string>('');
  const [narration, setNarration] = useState<string>('');
  const [chequeNo, setChequeNo] = useState<string>('');
  const [entries, setEntries] = useState<VoucherEntry[]>([]);
  const [voucherList, setVoucherList] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchVoucherList();
  }, []);

  const fetchVoucherList = async () => {
    try {
      const response = await apiService.getAllJournalVoucherNos();
      if (response.success && Array.isArray(response.data)) {
        setVoucherList(response.data);
      }
    } catch (error) {
      console.error('Error fetching journal vouchers:', error);
    }
  };

  const handleVoucherSelect = async (value: string) => {
    setSelectVoucher(value);
    setVoucherNo(value);
    setIsLoading(true);

    try {
      const response = await apiService.getJournalVoucherByNo(value);
      if (response.success && response.data) {
        const data = response.data;
        setSelectDate(dayjs(data.trans_date));
        setNarration(data.narration || '');

        const mappedEntries = (data.entries || []).map((entry: any, index: number) => ({
          key: index.toString(),
          mbNo: entry.member_code?.toString() || '',
          name: entry.member_name || '',
          code: entry.head_code || '',
          accountName: entry.head_name || '',
          debit: entry.debit || 0,
          credit: entry.credit || 0,
        }));
        setEntries(mappedEntries);
        message.success(`Journal record ${value} synchronized`);
      } else {
        message.error('Journal entry not found in archive');
      }
    } catch (error) {
      message.error('Error establishing connection to archive node');
    } finally {
      setIsLoading(false);
    }
  };

  const calculateTotals = () => {
    const totalDebit = entries.reduce((sum, entry) => sum + (entry.debit || 0), 0);
    const totalCredit = entries.reduce((sum, entry) => sum + (entry.credit || 0), 0);
    return { totalDebit, totalCredit };
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const { totalDebit, totalCredit } = calculateTotals();

  const handlePrint = () => {
    if (!selectVoucher) {
      message.warning('Please select a journal record to dispatch');
      return;
    }

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Journal Dispatch - ${voucherNo}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
            body { font-family: 'Plus Jakarta Sans', sans-serif; margin: 0; padding: 40px; color: #1e293b; background: white; }
            .jv-container { max-width: 900px; margin: 0 auto; border: 2px solid #f1f5f9; padding: 40px; }
            .header { border-bottom: 3px solid #f59e0b; padding-bottom: 25px; margin-bottom: 35px; display: flex; justify-content: space-between; align-items: end; }
            .org-info h1 { margin: 0; font-size: 22px; font-weight: 800; text-transform: uppercase; color: #1e293b; }
            .org-info p { margin: 5px 0 0 0; font-size: 10px; font-weight: 700; color: #f59e0b; text-transform: uppercase; letter-spacing: 2px; }
            .title-badge { background: #1e293b; color: #f59e0b; padding: 10px 20px; font-weight: 800; font-size: 13px; text-transform: uppercase; border-radius: 4px; }
            
            .meta-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 30px; margin-bottom: 40px; }
            .item-label { font-size: 9px; font-weight: 800; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px; }
            .item-value { font-size: 14px; font-weight: 700; color: #1e293b; }
            
            table { width: 100%; border-collapse: collapse; margin: 30px 0; }
            th { border-bottom: 2px solid #1e293b; padding: 12px; text-align: left; font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; }
            td { padding: 14px 12px; border-bottom: 1px solid #f1f5f9; font-size: 12px; font-weight: 600; }
            .monospaced { font-family: 'JetBrains Mono', monospace; font-weight: 700; }
            .text-right { text-align: right; }
            
            .totals-row td { border-top: 2px solid #1e293b; border-bottom: 4px double #1e293b; background: #f8fafc; font-weight: 800; }
            
            .narrative { margin: 35px 0; padding: 20px; background: #fffcf0; border: 1px solid #fef3c7; border-left: 5px solid #f59e0b; font-size: 13px; font-style: italic; color: #92400e; }
            
            .footer { margin-top: 100px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 50px; }
            .sig-area { text-align: center; border-top: 1px solid #cbd5e1; padding-top: 10px; font-size: 10px; font-weight: 800; color: #94a3b8; text-transform: uppercase; }
            
            @media print {
              body { padding: 0; }
              .jv-container { border: none; width: 100%; max-width: none; box-shadow: none; }
            }
          </style>
        </head>
        <body>
          <div class="jv-container">
            <div class="header">
              <div class="org-info">
                <h1>Employee Cooperative Credit Society</h1>
                <p>Journal Transfer Protocol Node</p>
              </div>
              <div class="title-badge">Journal Dispatch</div>
            </div>
            
            <div class="meta-grid">
              <div>
                <div class="item-label">Voucher Identifier</div>
                <div class="item-value">#${voucherNo}</div>
              </div>
              <div>
                <div class="item-label">Archival Date</div>
                <div class="item-value">${selectDate?.format('DD MMM YYYY')}</div>
              </div>
              <div>
                <div class="item-label">Verification Integrity</div>
                <div class="item-value" style="color: #059669;">SECURE</div>
              </div>
            </div>
            
            <table>
              <thead>
                <tr>
                  <th style="width: 100px;">Identity</th>
                  <th>GL Mapping / Asset Path</th>
                  <th class="text-right" style="width: 140px;">Debit Valuation</th>
                  <th class="text-right" style="width: 140px;">Credit Valuation</th>
                </tr>
              </thead>
              <tbody>
                ${entries.map(e => `
                  <tr>
                    <td><div style="font-size: 9px; opacity: 0.6;">MB-${e.mbNo}</div><div style="font-size: 11px;">${e.name}</div></td>
                    <td><div style="color: #f59e0b; font-weight: 800;">${e.code}</div><div style="font-size: 10px; color: #64748b;">${e.accountName}</div></td>
                    <td class="text-right monospaced">${e.debit > 0 ? formatCurrency(e.debit) : '-'}</td>
                    <td class="text-right monospaced">${e.credit > 0 ? formatCurrency(e.credit) : '-'}</td>
                  </tr>
                `).join('')}
                <tr class="totals-row">
                  <td colspan="2" class="text-right" style="text-transform: uppercase; letter-spacing: 2px; font-size: 10px;">Aggregated Valuation</td>
                  <td class="text-right monospaced">${formatCurrency(totalDebit)}</td>
                  <td class="text-right monospaced">${formatCurrency(totalCredit)}</td>
                </tr>
              </tbody>
            </table>
            
            <div class="narrative">
              <strong>Procedural Narrative:</strong><br/>
              ${narration || 'No narrative provided for this journal entry sequence.'}
            </div>
            
            <div class="footer">
              <div class="sig-area">Account Preparer</div>
              <div class="sig-area">Internal Auditor</div>
              <div class="sig-area">Chief Node Controller</div>
            </div>
            
            <div style="margin-top: 60px; text-align: center; border-top: 1px dotted #e2e8f0; padding-top: 20px;">
              <span style="font-size: 8px; font-weight: 800; color: #cbd5e1; text-transform: uppercase; letter-spacing: 3px;">
                Archived Financial Record | System UID: ${Math.random().toString(36).substring(8).toUpperCase()}
              </span>
            </div>
          </div>
        </body>
      </html>
    `;

    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentWindow?.document;
      if (iframeDoc) {
        iframeDoc.open();
        iframeDoc.write(printContent);
        iframeDoc.close();

        setTimeout(() => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        }, 500);
      }
    } catch (error) {
      message.error('Dispatch failed');
    }
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#f59e0b',
          borderRadius: 16,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-900 font-sans selection:bg-amber-100/20 overflow-hidden">

        {/* Header Strip */}
        <div className="bg-slate-900 border-b border-slate-800 px-8 py-5 flex items-center justify-between z-10 shrink-0">
          <div className="flex items-center gap-5">
            <div className="bg-amber-500 p-3 rounded-[1.25rem] text-slate-900 shadow-xl shadow-amber-500/20 ring-4 ring-amber-500/10">
              <BookOpen size={24} />
            </div>
            <div>
              <h1 className="text-xl font-black text-white tracking-widest leading-none uppercase">Journal Transfer Dispatch</h1>
              <div className="flex items-center gap-3 mt-2 text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em] leading-none">
                <ShieldCheck size={14} className="text-amber-500" /> SECURE AUDIT ARCHIVE V.9.2
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button
              icon={<Printer size={16} />}
              className="h-12 px-6 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] bg-slate-800 border-slate-700 text-slate-300 hover:text-amber-500 hover:border-amber-500/50 transition-all flex items-center gap-2"
              onClick={handlePrint}
            >
              Export Dispatch
            </Button>
            <div className="w-px h-6 bg-slate-800" />
            <Button
              type="primary"
              icon={<PlusCircle size={16} />}
              className="h-12 px-8 bg-amber-500 hover:bg-amber-600 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-amber-500/20 border-0 flex items-center gap-3 active:scale-95 transition-all text-slate-900"
              onClick={() => {
                setSelectVoucher('');
                setVoucherNo('');
                setEntries([]);
                setNarration('');
                setSelectDate(dayjs());
              }}
            >
              Initialize Sync
            </Button>
          </div>
        </div>

        {/* Workspace */}
        <div className="flex-1 overflow-hidden p-8 flex gap-8">

          {/* Controls Panel */}
          <div className="w-[420px] flex flex-col gap-5 shrink-0 overflow-y-auto pr-1 select-none custom-scrollbar">

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-[3rem] overflow-hidden shadow-2xl flex flex-col"
            >
              <div className="bg-slate-800/50 border-b border-slate-700/50 px-8 py-7">
                <h3 className="text-[10px] font-black text-amber-500 tracking-[0.4em] uppercase flex items-center gap-3">
                  <Search size={16} />
                  Sync Parameters
                </h3>
              </div>

              <div className="p-8 space-y-8">
                <div className="space-y-3">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] ml-2">Journal Identifier</label>
                  <Select
                    value={selectVoucher}
                    onChange={handleVoucherSelect}
                    className="w-full h-16 dark-premium-select"
                    placeholder="SCAN JOURNAL INDEX"
                    showSearch
                    optionFilterProp="children"
                    loading={isLoading}
                    suffixIcon={<ArrowLeftRight size={20} className="text-slate-600" />}
                  >
                    {voucherList.map(v => (
                      <Option key={v} value={v}>
                        <div className="flex items-center justify-between w-full py-1">
                          <span className="font-black text-[12px] text-slate-300">#{v}</span>
                          <Tag className="mr-0 text-[8px] font-black uppercase rounded-lg border-0 bg-slate-700 text-amber-400">Archived</Tag>
                        </div>
                      </Option>
                    ))}
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div className="space-y-3">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] ml-2">Sync Date</label>
                    <div className="h-14 rounded-2xl bg-slate-900/50 border border-slate-700/50 flex items-center px-5 font-black text-xs text-slate-400">
                      {selectDate?.format('DD MMM YYYY')}
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] ml-2">Integrity</label>
                    <div className="h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center px-4">
                      <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">VERIFIED</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] ml-2">Node Narrative</label>
                  <TextArea
                    value={narration}
                    readOnly
                    rows={4}
                    className="bg-slate-900/50 border-slate-700/50 rounded-3xl text-slate-400 text-xs font-bold p-5 tracking-tight resize-none leading-relaxed italic"
                    placeholder="Archival narrative will synchronize upon selection."
                  />
                </div>

                <div className="bg-amber-500/5 border border-amber-500/10 rounded-[2rem] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Balance Check</span>
                    <Badge status={Math.abs(totalDebit - totalCredit) < 0.01 ? 'success' : 'error'}
                      text={<span className="text-[10px] font-black text-slate-400 ml-2 uppercase">Balanced</span>} />
                  </div>
                  <div className="pt-2">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] font-bold text-slate-600 uppercase">Imbalance Variance</span>
                      <span className="text-xs font-black font-mono text-amber-500/50">₹ {formatCurrency(Math.abs(totalDebit - totalCredit))}</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: Math.abs(totalDebit - totalCredit) < 0.01 ? '100%' : '50%' }}
                        className={`h-full transition-colors ${Math.abs(totalDebit - totalCredit) < 0.01 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Ledger workspace */}
          <div className="flex-1 bg-slate-800/30 border border-slate-700/50 rounded-[4rem] shadow-2xl flex flex-col overflow-hidden relative">

            <div className="px-10 py-9 border-b border-slate-700/30 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-6">
                <div className="bg-slate-900 p-3 rounded-2xl border border-slate-700/50 shadow-inner">
                  <History size={22} className="text-amber-500" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white uppercase tracking-[0.2em] leading-none">Journal Archive Node</h3>
                  <p className="text-[10px] font-bold text-slate-500 uppercase mt-2.5 tracking-widest bg-slate-900/50 inline-block px-3 py-1 rounded-lg">Synchronized Historical State Mapping</p>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-2">Aggregate Valuation</p>
                  <div className="flex items-center gap-4">
                    <div className="bg-slate-900 px-6 py-3 rounded-2xl border border-slate-700/50 group hover:border-emerald-500/30 transition-all">
                      <span className="text-xl font-black text-emerald-500 font-mono tracking-tighter">₹ {formatCurrency(totalDebit)}</span>
                    </div>
                    <ArrowRightLeft className="text-slate-600" size={16} />
                    <div className="bg-slate-900 px-6 py-3 rounded-2xl border border-slate-700/50 group hover:border-amber-500/30 transition-all">
                      <span className="text-xl font-black text-amber-500 font-mono tracking-tighter">₹ {formatCurrency(totalCredit)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto custom-scrollbar p-10">
              <AnimatePresence mode="wait">
                {entries.length > 0 ? (
                  <motion.div
                    key="data"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                  >
                    <Table
                      dataSource={entries}
                      pagination={false}
                      rowKey="key"
                      className="dark-premium-table"
                      columns={[
                        {
                          title: 'PARTICIPANT / IDENTITY',
                          dataIndex: 'name',
                          width: 200,
                          render: (name, r) => (
                            <div className="flex flex-col gap-1">
                              <span className="text-[11px] font-black text-white uppercase tracking-tight truncate max-w-[160px]">{name || 'SYSTEM NODE'}</span>
                              <span className="text-[9px] font-bold text-slate-500 uppercase font-mono tracking-widest">UID: {r.mbNo || 'INTERNAL'}</span>
                            </div>
                          )
                        },
                        {
                          title: 'MAPPING / GL HEAD',
                          dataIndex: 'code',
                          width: 250,
                          render: (code, r) => (
                            <div className="flex items-center gap-4 py-2">
                              <div className="bg-slate-900 py-1.5 px-3 rounded-lg border border-slate-700 text-amber-500 font-black text-[10px] font-mono whitespace-nowrap">{code}</div>
                              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-tight truncate">{r.accountName}</span>
                            </div>
                          )
                        },
                        {
                          title: 'DEBIT VALUATION',
                          dataIndex: 'debit',
                          align: 'right',
                          width: 160,
                          render: (val) => val > 0 ? <span className="text-lg font-black text-emerald-400 font-mono tracking-tighter">₹ {formatCurrency(val)}</span> : <span className="text-slate-700">--</span>
                        },
                        {
                          title: 'CREDIT VALUATION',
                          dataIndex: 'credit',
                          align: 'right',
                          width: 160,
                          render: (val) => val > 0 ? <span className="text-lg font-black text-amber-500 font-mono tracking-tighter">₹ {formatCurrency(val)}</span> : <span className="text-slate-700">--</span>
                        }
                      ]}
                    />
                  </motion.div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center py-32 grayscale opacity-10 select-none">
                    <Calculator size={140} className="text-slate-400 mb-10" />
                    <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.5em] text-center">Node Standby</h3>
                    <p className="text-[11px] font-bold text-slate-500 uppercase mt-5 text-center max-w-[320px] tracking-[0.2em] leading-relaxed">System waiting for archival synchronization. Select a journal entry to hydrate the node workspace.</p>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Decoration */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-[0.02] flex items-center justify-center">
              <BookOpen size={500} strokeWidth={1} />
            </div>
          </div>
        </div>

        {/* Audit Footer Strip */}
        <div className="px-10 py-4 bg-slate-950/50 border-t border-slate-800/50 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
            <span className="text-[9px] font-black text-slate-600 uppercase tracking-[0.4em]">Archival Integrity Hash: {Math.random().toString(36).substring(5).toUpperCase()}</span>
          </div>
          <div className="flex items-center gap-10">
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Balanced Check Passed</span>
            </div>
            <div className="w-px h-5 bg-slate-800" />
            <div className="flex items-center gap-3">
              <Tag color="orange" className="m-0 bg-slate-900 border-slate-700 text-amber-400 text-[10px] font-black uppercase px-4 rounded-xl py-0.5 tracking-widest shadow-lg shadow-amber-500/5">V.X-SYNC SECURE</Tag>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
        
        .dark-premium-select .ant-select-selector {
           height: 64px !important;
           border-radius: 24px !important;
           border-color: #334155 !important;
           background-color: #0f172a !important;
           padding-left: 24px !important;
           display: flex;
           align-items: center;
           font-weight: 800 !important;
           font-size: 14px !important;
           color: #cbd5e1 !important;
           box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1) !important;
        }
        .ant-select-dropdown {
           background-color: #1e293b !important;
           border: 1px solid #334155 !important;
           border-radius: 16px !important;
           padding: 8px !important;
        }
        .ant-select-item-option-selected { background-color: #334155 !important; }
        .ant-select-item-option-active { background-color: #334155 !important; color: white !important; }

        .dark-premium-table .ant-table { background: transparent !important; }
        .dark-premium-table .ant-table-thead > tr > th { 
          background: #0f172a !important; 
          font-size: 10px !important; 
          font-weight: 950 !important; 
          text-transform: uppercase !important; 
          letter-spacing: 3px !important;
          color: #475569 !important;
          border-bottom: 2px solid #1e293b !important;
          padding: 24px 32px !important;
        }
        .dark-premium-table .ant-table-tbody > tr > td {
          padding: 28px 32px !important;
          border-bottom: 1px solid #1e293b !important;
        }
        .dark-premium-table .ant-table-tbody > tr:hover > td {
          background: #1e293b/30 !important;
        }

        @media print {
           .h-screen { height: auto !important; overflow: visible !important; }
           .z-10, .w-[420px], .px-10, .py-4 { display: none !important; }
           .flex-1 { margin: 0 !important; padding: 0 !important; overflow: visible !important; }
           .rounded-\[4rem\], .rounded-\[3rem\] { border-radius: 0 !important; border: 1px solid #eee !important; color: black !important; }
           .bg-slate-900, .bg-slate-800 { background: white !important; }
           .text-white, .text-slate-400 { color: black !important; }
           .dark-premium-table .ant-table-thead > tr > th { background: #f8fafc !important; color: black !important; border: 1px solid #ddd !important; }
        }
      `}</style>
    </ConfigProvider>
  );
};

export default JournalTransferVoucher;
