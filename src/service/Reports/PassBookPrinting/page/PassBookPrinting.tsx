// PassBookPrinting.tsx
import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  User as UserIcon,
  Search,
  Printer,
  CreditCard,
  History,
  ArrowRight,
  CheckCircle2,
  DollarSign
} from 'lucide-react';
import {
  Input,
  Card,
  Row,
  Col,
  Button,
  message,
  Tag,
  Table,
  DatePicker,
  Checkbox,
  Badge
} from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import dayjs from 'dayjs';
import { apiService } from '../../../../services/api';

interface PassBookData {
  memberDetails: {
    memberNo: string;
    memberName: string;
    address: string;
    membershipDate: string;
  };
  accounts: Array<{
    accountNo: string;
    accountType: string;
    currentBalance: number;
    interestRate: number;
    openDate: string;
    status: string;
    transactions: Array<{
      transactionDate: string;
      transactionType: string;
      amount: number;
      narration: string;
      voucherNo: string;
      runningBalance: number;
    }>;
    transactionCount: number;
    totalCredits: number;
    totalDebits: number;
  }>;
  totalAccounts: number;
  totalTransactions: number;
  generatedAt: string;
}

const PassBookPrinting: React.FC = () => {
  const [memberNo, setMemberNo] = useState<string>('');
  const [accountNo, setAccountNo] = useState<string>('');
  const [fromDate, setFromDate] = useState(dayjs().subtract(1, 'year'));
  const [toDate, setToDate] = useState(dayjs());
  const [includeZeroBalance, setIncludeZeroBalance] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passBookData, setPassBookData] = useState<PassBookData | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<string>('');

  useEffect(() => {
    const handleMemberSelected = (_event: any, memberData: any) => {
      if (memberData && memberData.memberNo) {
        setMemberNo(memberData.memberNo);
      }
    };

    if (window.electronAPI?.ipcRenderer) {
      window.electronAPI.ipcRenderer.on('member-selected', handleMemberSelected);
    }

    return () => {
      if (window.electronAPI?.ipcRenderer) {
        window.electronAPI.ipcRenderer.removeAllListeners('member-selected');
      }
    };
  }, []);

  const handleMemberLookup = () => {
    if (window.electronAPI?.openNewWindow) {
      window.electronAPI.openNewWindow('/common/member-lookup');
    } else {
      message.warning('Member Lookup is only available in Electron app');
    }
  };

  const handleGenerate = async () => {
    if (!memberNo.trim()) {
      message.error('Please enter member identification number');
      return;
    }

    setLoading(true);
    try {
      const requestData: any = {
        memberNo: memberNo.trim(),
        accountNo: accountNo.trim() || undefined,
        fromDate: fromDate.format('YYYY-MM-DD'),
        toDate: toDate.format('YYYY-MM-DD'),
        includeZeroBalance
      };

      const response = await apiService.getPassBookPrinting(requestData);

      if (response.success && response.data) {
        setPassBookData(response.data);
        if (response.data.accounts.length > 0) {
          setSelectedAccount(response.data.accounts[0].accountNo);
        }
        message.success('Account archives synchronized successfully');
      } else {
        message.error(response.error || 'Identity not found or unauthorized');
      }
    } catch (error) {
      console.error('PassBook Error:', error);
      message.error('Data pipeline connection failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    if (!passBookData || !selectedAccount) return;
    window.print();
  };

  const transactionColumns = [
    {
      title: <span className="text-[10px] font-black uppercase text-slate-400">Date</span>,
      dataIndex: 'transactionDate',
      key: 'transactionDate',
      width: 100,
      render: (date: string) => <span className="font-medium text-slate-600">{dayjs(date).format('DD MMM YYYY')}</span>,
    },
    {
      title: <span className="text-[10px] font-black uppercase text-slate-400">Description</span>,
      dataIndex: 'narration',
      key: 'narration',
      render: (text: string) => <span className="text-xs font-bold text-slate-700">{text}</span>,
    },
    {
      title: <span className="text-[10px] font-black uppercase text-slate-400">Ref No</span>,
      dataIndex: 'voucherNo',
      key: 'voucherNo',
      width: 100,
      render: (text: string) => <Tag className="rounded font-mono text-[10px] bg-slate-100 border-0">{text || '-'}</Tag>,
    },
    {
      title: <span className="text-[10px] font-black uppercase text-slate-400 text-right">Debit</span>,
      key: 'debit',
      width: 120,
      align: 'right' as const,
      render: (_: any, record: any) =>
        record.transactionType === 'DR' ?
          <span className="font-mono font-black text-rose-600">₹{record.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span> : '-',
    },
    {
      title: <span className="text-[10px] font-black uppercase text-slate-400 text-right">Credit</span>,
      key: 'credit',
      width: 120,
      align: 'right' as const,
      render: (_: any, record: any) =>
        record.transactionType === 'CR' ?
          <span className="font-mono font-black text-emerald-600">₹{record.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span> : '-',
    },
    {
      title: <span className="text-[10px] font-black uppercase text-slate-400 text-right">Balance</span>,
      dataIndex: 'runningBalance',
      key: 'runningBalance',
      width: 140,
      align: 'right' as const,
      render: (balance: number) =>
        <span className="font-mono font-black text-indigo-700">₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>,
    },
  ];

  const selectedAccountData = passBookData?.accounts.find(acc => acc.accountNo === selectedAccount);

  return (
    <div className="h-screen bg-[#f8fafc] font-sans overflow-hidden flex flex-col p-4">
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          body { background: white !important; margin: 0 !important; padding: 0 !important; }
          .h-screen { height: auto !important; overflow: visible !important; }
        }
        .passbook-card {
          background-image: radial-gradient(at top left, #ffffff 0%, #f1f5f9 100%);
        }
      `}</style>

      <div className="max-w-[1400px] mx-auto w-full flex-1 flex flex-col gap-4 overflow-hidden">

        {/* Top Navigation / Branding */}
        <div className="flex items-center justify-between no-print">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-teal-600 rounded-2xl shadow-lg shadow-teal-100">
              <BookOpen className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-800 tracking-tight leading-none mb-1">PASSBOOK PRINTING TERMINAL</h1>
              <p className="text-slate-500 text-xs font-medium">Digital Ledger System v2.1</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {passBookData && (
              <Button
                type="primary"
                onClick={handlePrint}
                icon={<Printer size={16} />}
                className="h-10 px-6 bg-slate-900 border-0 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-800 shadow-lg shadow-slate-200"
              >
                COMMIT TO PRINT
              </Button>
            )}
            <Tag color="teal" className="rounded-full border-0 bg-teal-100 text-teal-700 font-black px-4 py-1.5 flex items-center gap-2">
              <CheckCircle2 size={12} />
              VERIFIED SECURE
            </Tag>
          </div>
        </div>

        {/* Input Control Deck */}
        <Card className="rounded-2xl border-slate-200 shadow-sm no-print" bodyStyle={{ padding: 12 }}>
          <Row gutter={[16, 12]} align="bottom">
            <Col xs={24} md={6}>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Member Reference</label>
                <div className="relative">
                  <UserIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                  <Input
                    placeholder="Member No"
                    value={memberNo}
                    onChange={e => setMemberNo(e.target.value.replace(/\D/g, ''))}
                    className="h-10 pl-9 rounded-xl border-slate-100 font-bold text-xs"
                  />
                  <button onClick={handleMemberLookup} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-600">
                    <Search size={14} />
                  </button>
                </div>
              </div>
            </Col>
            <Col xs={12} md={4}>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Account No</label>
                <Input
                  placeholder="Optional"
                  value={accountNo}
                  onChange={e => setAccountNo(e.target.value)}
                  className="h-10 rounded-xl border-slate-100 font-bold text-xs"
                />
              </div>
            </Col>
            <Col xs={12} md={4}>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Date Range</label>
                <DatePicker.RangePicker
                  value={[fromDate, toDate]}
                  onChange={dates => { if (dates) { setFromDate(dates[0]!); setToDate(dates[1]!); } }}
                  className="w-full h-10 rounded-xl border-slate-100"
                  format="DD MMM"
                />
              </div>
            </Col>
            <Col xs={24} md={10} className="flex gap-2">
              <div className="flex-1 flex items-center px-4 bg-slate-50 border border-slate-100 rounded-xl">
                <Checkbox checked={includeZeroBalance} onChange={e => setIncludeZeroBalance(e.target.checked)}>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Include Null Val Transactions</span>
                </Checkbox>
              </div>
              <Button
                type="primary"
                onClick={handleGenerate}
                loading={loading}
                className="h-10 px-8 bg-teal-600 hover:bg-teal-700 border-0 rounded-xl font-black text-[10px] uppercase tracking-widest"
              >
                SYNC DATA
              </Button>
            </Col>
          </Row>
        </Card>

        {/* Workspace Area */}
        <div className="flex-1 flex gap-4 overflow-hidden no-print">
          {passBookData ? (
            <AnimatePresence mode="wait">
              {/* Sidebar Account List */}
              <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="w-80 flex flex-col gap-4">
                <Card className="rounded-2xl border-slate-200 shadow-sm flex-1 overflow-hidden" bodyStyle={{ padding: 0 }}>
                  <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Accounts</h3>
                    <Badge count={passBookData.accounts.length} className="site-badge-count-4" style={{ backgroundColor: '#0d9488' }} />
                  </div>
                  <div className="p-2 space-y-1 overflow-y-auto h-[calc(100vh-320px)]">
                    {passBookData.accounts.map(acc => (
                      <button
                        key={acc.accountNo}
                        onClick={() => setSelectedAccount(acc.accountNo)}
                        className={`
                          w-full p-4 rounded-xl border transition-all text-left group relative overflow-hidden
                          ${selectedAccount === acc.accountNo
                            ? 'bg-teal-50 border-teal-200 shadow-sm ring-1 ring-teal-500/10'
                            : 'bg-white border-transparent hover:border-slate-100 hover:bg-slate-50'}
                        `}
                      >
                        <div className="flex items-center gap-3 relative z-10">
                          <div className={`p-2.5 rounded-xl transition-colors ${selectedAccount === acc.accountNo ? 'bg-teal-600 text-white shadow-md shadow-teal-100' : 'bg-slate-100 text-slate-400'}`}>
                            <CreditCard size={18} />
                          </div>
                          <div className="flex-1">
                            <div className="text-[11px] font-black text-slate-800 leading-none mb-1">{acc.accountNo}</div>
                            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">{acc.accountType}</div>
                          </div>
                          {selectedAccount === acc.accountNo && (
                            <div className="text-right">
                              <div className="text-[9px] font-black text-teal-600 uppercase tracking-widest leading-none mb-0.5">Balance</div>
                              <div className="text-[11px] font-black text-slate-900 leading-none">₹{acc.currentBalance.toLocaleString('en-IN')}</div>
                            </div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </Card>
              </motion.div>

              {/* Main Ledger Area */}
              <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex-1 flex flex-col gap-4 overflow-hidden">
                {selectedAccountData && (
                  <>
                    {/* Header Summary Cards */}
                    <div className="grid grid-cols-4 gap-4">
                      <Card className="rounded-2xl border-transparent bg-white shadow-sm" bodyStyle={{ padding: 16 }}>
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl"><ArrowRight size={18} className="rotate-225" /></div>
                          <div>
                            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Total Credits</div>
                            <div className="text-lg font-black text-slate-800 leading-none">₹{selectedAccountData.totalCredits.toLocaleString('en-IN')}</div>
                          </div>
                        </div>
                      </Card>
                      <Card className="rounded-2xl border-transparent bg-white shadow-sm" bodyStyle={{ padding: 16 }}>
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl"><ArrowRight size={18} className="-rotate-45" /></div>
                          <div>
                            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Total Debits</div>
                            <div className="text-lg font-black text-slate-800 leading-none">₹{selectedAccountData.totalDebits.toLocaleString('en-IN')}</div>
                          </div>
                        </div>
                      </Card>
                      <Card className="rounded-2xl border-transparent bg-white shadow-sm" bodyStyle={{ padding: 16 }}>
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl"><History size={18} /></div>
                          <div>
                            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Activity Count</div>
                            <div className="text-lg font-black text-slate-800 leading-none">{selectedAccountData.transactionCount} <span className="text-[10px] text-slate-400">Transactions</span></div>
                          </div>
                        </div>
                      </Card>
                      <Card className="rounded-2xl border-transparent bg-indigo-600 shadow-lg shadow-indigo-100" bodyStyle={{ padding: 16 }}>
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 bg-white/10 text-white rounded-xl"><DollarSign size={18} /></div>
                          <div>
                            <div className="text-[9px] font-black text-white/60 uppercase tracking-widest mb-0.5 text-right">Net Liquidity</div>
                            <div className="text-lg font-black text-white leading-none text-right">₹{selectedAccountData.currentBalance.toLocaleString('en-IN')}</div>
                          </div>
                        </div>
                      </Card>
                    </div>

                    {/* Ledger Content */}
                    <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-1.5 h-6 bg-teal-500 rounded-full" />
                          <div>
                            <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-tight leading-none mb-1">Transaction Archive</h3>
                            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">Account Reference: {selectedAccountData.accountNo}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <span className="block text-[10px] font-black text-slate-400 uppercase truncate">Account Status</span>
                            <Tag className="m-0 border-0 bg-emerald-50 text-emerald-700 font-black text-[9px] py-0 px-3 h-5 rounded-full flex items-center">{selectedAccountData.status || 'ACTIVE'}</Tag>
                          </div>
                          <div className="h-8 w-px bg-slate-100" />
                          <div className="text-right">
                            <span className="block text-[10px] font-black text-slate-400 uppercase truncate">Open Date</span>
                            <span className="block text-[10px] font-bold text-slate-700 uppercase">{dayjs(selectedAccountData.openDate).format('DD MMM YYYY')}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex-1 overflow-auto p-2">
                        <Table
                          columns={transactionColumns}
                          dataSource={selectedAccountData.transactions}
                          rowKey={(record, index) => `${record.transactionDate}-${index}`}
                          pagination={{
                            pageSize: 50,
                            showSizeChanger: true,
                            size: 'small',
                            position: ['bottomRight']
                          }}
                          size="small"
                          scroll={{ y: 'calc(100vh - 480px)' }}
                          className="passbook-ledger-table"
                        />
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-3xl border border-slate-100 border-dashed m-4">
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
                <div className="w-24 h-24 bg-slate-50 rounded-[40px] flex items-center justify-center mx-auto mb-6 shadow-inner relative group">
                  <BookOpen size={40} className="text-slate-300 group-hover:text-teal-500 transition-all duration-500" />
                </div>
                <h2 className="text-xl font-black text-slate-800 tracking-tight mb-2 uppercase">Ledger Synchronization System</h2>
                <p className="text-slate-400 text-xs font-medium max-w-sm mx-auto leading-relaxed uppercase tracking-tighter">
                  Please provide a valid member identification number to synchronize their account records and transaction archives.
                </p>
                <div className="mt-10 flex items-center justify-center gap-10">
                  <div className="text-center">
                    <div className="text-lg font-black text-slate-400 uppercase leading-none mb-1">Passbook</div>
                    <div className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Verification</div>
                  </div>
                  <div className="w-px h-8 bg-slate-100" />
                  <div className="text-center">
                    <div className="text-lg font-black text-slate-400 uppercase leading-none mb-1">Ledger</div>
                    <div className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Analysis</div>
                  </div>
                  <div className="w-px h-8 bg-slate-100" />
                  <div className="text-center">
                    <div className="text-lg font-black text-slate-400 uppercase leading-none mb-1">Archive</div>
                    <div className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Export</div>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </div>
      </div>

      {/* Optimized Print Layout */}
      {passBookData && selectedAccountData && (
        <div className="hidden print-only p-10 font-mono">
          <div className="border-[3px] border-slate-900 p-8 rounded-none">
            <div className="text-center border-b-2 border-slate-900 pb-6 mb-8">
              <h1 className="text-2xl font-black uppercase text-slate-900 tracking-tighter">Employee Cooperative Credit Society Ltd.</h1>
              <h2 className="text-lg font-bold border-2 border-slate-900 inline-block px-8 py-1 mt-4">OFFICIAL PASS BOOK ARCHIVE</h2>
            </div>

            <div className="grid grid-cols-2 gap-y-2 text-sm mb-10">
              <div><span className="font-black uppercase w-32 inline-block">Member No:</span> <span className="font-bold underline">{passBookData.memberDetails.memberNo}</span></div>
              <div><span className="font-black uppercase w-32 inline-block">Account No:</span> <span className="font-bold underline">{selectedAccountData.accountNo}</span></div>
              <div><span className="font-black uppercase w-32 inline-block">Member Name:</span> <span className="font-bold underline uppercase">{passBookData.memberDetails.memberName}</span></div>
              <div><span className="font-black uppercase w-32 inline-block">Type:</span> <span className="font-bold underline uppercase">{selectedAccountData.accountType}</span></div>
              <div className="col-span-2"><span className="font-black uppercase w-32 inline-block">Address:</span> <span className="font-bold text-xs underline uppercase">{passBookData.memberDetails.address}</span></div>
            </div>

            <table className="w-full border-collapse border-2 border-slate-900 text-xs">
              <thead>
                <tr className="bg-slate-100 uppercase font-black border-b-2 border-slate-900">
                  <th className="border-r-2 border-slate-900 p-2 text-left">Date</th>
                  <th className="border-r-2 border-slate-900 p-2 text-left">Narration</th>
                  <th className="border-r-2 border-slate-900 p-2 text-left">Ref</th>
                  <th className="border-r-2 border-slate-900 p-2 text-right">Debit</th>
                  <th className="border-r-2 border-slate-900 p-2 text-right">Credit</th>
                  <th className="p-2 text-right">Balance</th>
                </tr>
              </thead>
              <tbody>
                {selectedAccountData.transactions.map((t, i) => (
                  <tr key={i} className="border-b border-slate-300">
                    <td className="border-r-2 border-slate-900 p-2">{dayjs(t.transactionDate).format('DD/MM/YY')}</td>
                    <td className="border-r-2 border-slate-900 p-2 truncate max-w-[200px] uppercase font-bold">{t.narration}</td>
                    <td className="border-r-2 border-slate-900 p-2 font-bold">{t.voucherNo || '-'}</td>
                    <td className="border-r-2 border-slate-900 p-2 text-right font-bold">{t.transactionType === 'DR' ? t.amount.toLocaleString() : ''}</td>
                    <td className="border-r-2 border-slate-900 p-2 text-right font-bold">{t.transactionType === 'CR' ? t.amount.toLocaleString() : ''}</td>
                    <td className="p-2 text-right font-black">₹{t.runningBalance.toLocaleString()}</td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-black border-t-2 border-slate-900 text-sm">
                  <td colSpan={5} className="p-3 text-right uppercase tracking-widest">Archival Liquidity Value</td>
                  <td className="p-3 text-right underline decoration-double">₹{selectedAccountData.currentBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                </tr>
              </tbody>
            </table>

            <div className="mt-20 flex justify-between">
              <div className="text-center border-t-2 border-slate-900 pt-2 w-48">
                <span className="text-[10px] font-black uppercase">Official Seal</span>
              </div>
              <div className="text-center border-t-2 border-slate-900 pt-2 w-48">
                <span className="text-[10px] font-black uppercase">Verified Signatory</span>
              </div>
            </div>
            <div className="mt-10 pt-4 border-t border-slate-200 text-center">
              <p className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em]">Generated via Enterprise Core Banking Repository • Audit Log Reference: {dayjs().valueOf()}</p>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .passbook-ledger-table .ant-table-thead > tr > th {
          background: #f8fafc !important;
          border-bottom: 2px solid #f1f5f9 !important;
          padding: 12px 16px !important;
        }
        .passbook-ledger-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #f8fafc !important;
          padding: 10px 16px !important;
          transition: all 0.2s;
        }
        .passbook-ledger-table .ant-table-tbody > tr:hover > td {
          background-color: #f1f5f9/50 !important;
        }
      `}</style>
    </div>
  );
};

export default PassBookPrinting;
