import React, { useState, useEffect } from 'react';
import {
  Wallet,
  Printer,
  Monitor,
  Search,
  Filter,
  User,
  ArrowRight,
  RefreshCcw,
  Layout,
  Book,
  FileText,
  Building,
  Key
} from 'lucide-react';
import { ConfigProvider, Table, Button, message, Spin, Card, Row, Col, Input, Radio, Space, Typography, Tag, Divider, Tooltip } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../services/api';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;

interface BalanceItem {
  key: string;
  memberNo: string;
  memberName: string;
  currentBalance: number;
}

const AccountBalance: React.FC = () => {
  const [accountNoFrom, setAccountNoFrom] = useState<string>('');
  const [accountNoTo, setAccountNoTo] = useState<string>('');
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<BalanceItem[]>([]);
  const [activeLookupField, setActiveLookupField] = useState<'from' | 'to' | null>(null);

  useEffect(() => {
    // Listener for member selection from lookup window
    const handleMemberSelected = (event: any, memberData: any) => {
      const data = memberData || event;
      if (data && data.memberNo) {
        if (activeLookupField === 'from') {
          setAccountNoFrom(data.memberNo);
        } else if (activeLookupField === 'to') {
          setAccountNoTo(data.memberNo);
        }
        setActiveLookupField(null);
      }
    };

    if (window.electronAPI && window.electronAPI.ipcRenderer) {
      window.electronAPI.ipcRenderer.on('member-selected', handleMemberSelected);
    }

    return () => {
      if (window.electronAPI && window.electronAPI.ipcRenderer) {
        window.electronAPI.ipcRenderer.removeAllListeners('member-selected');
      }
    };
  }, [activeLookupField]);

  const openLookup = (field: 'from' | 'to') => {
    setActiveLookupField(field);
    if (window.electronAPI && window.electronAPI.openNewWindow) {
      window.electronAPI.openNewWindow('/common/member-lookup');
    } else {
      message.warning('Member Lookup is only available in Electron app');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, field: 'from' | 'to') => {
    if (e.key === 'F2' || e.key === 'PageUp') {
      openLookup(field);
    }
  };

  const handleGenerate = async () => {
    if (!accountNoFrom || !accountNoTo) {
      message.warning('Please enter From and To Account Numbers');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getMemberBalanceRangeReport({
        fromAccountNo: accountNoFrom,
        toAccountNo: accountNoTo
      });

      if (response.success && response.data) {
        let actualData = response.data;
        if (actualData.data && Array.isArray(actualData.data)) {
          actualData = actualData.data;
        }

        if (Array.isArray(actualData)) {
          const dataWithKeys = actualData.map((item: any, index: number) => ({
            ...item,
            key: index.toString()
          }));
          setReportData(dataWithKeys);
          message.success(`Report generated with ${actualData.length} records`);
        } else {
          message.info('No records found');
          setReportData([]);
        }
      } else {
        message.error(response.message || 'Failed to generate report');
        setReportData([]);
      }
    } catch (error) {
      console.error('Failed to generate report', error);
      message.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setAccountNoFrom('');
    setAccountNoTo('');
    setReportData([]);
    message.info('Filters reset');
  };

  const handlePrint = () => {
    if (reportData.length === 0) {
      message.warning('No data to print');
      return;
    }

    const totalMembers = reportData.length;
    const totalBalance = reportData.reduce((sum, item) => sum + item.currentBalance, 0);

    const tableRows = reportData.map(item => `
      <tr>
        <td>${item.memberNo}</td>
        <td>${item.memberName}</td>
        <td style="text-align: right;">${item.currentBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
      </tr>
    `).join('');

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Account Balance Report</title>
          <style>
            @media print { @page { size: portrait; margin: 15mm; } }
            body { font-family: sans-serif; margin: 0; padding: 0; color: #1e293b; font-size: 11px; }
            .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #1e293b; padding-bottom: 10px; }
            .header h1 { margin: 0; font-size: 18px; }
            .meta { display: flex; justify-content: space-between; margin-bottom: 20px; padding: 10px; background: #f8fafc; border: 1px solid #e2e8f0; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th { background: #1e293b; color: white; text-align: left; padding: 8px; font-weight: 600; text-transform: uppercase; font-size: 10px; }
            td { border-bottom: 1px solid #e2e8f0; padding: 8px; }
            .text-right { text-align: right; }
            .footer { margin-top: 50px; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 40px; text-align: center; }
            .sign-box { border-top: 1px solid #94a3b8; padding-top: 5px; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Account Balance Report</h1>
            <p>ESP Employees Co-Operative Credit Society Ltd.</p>
          </div>
          <div class="meta">
            <div><strong>From Account:</strong> ${accountNoFrom} | <strong>To Account:</strong> ${accountNoTo}</div>
            <div><strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}</div>
          </div>
          <table>
            <thead>
              <tr>
                <th>A/C No</th>
                <th>Member Name</th>
                <th class="text-right">Net Balance (₹)</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
              <tr style="background: #f1f5f9; font-weight: bold;">
                <td colspan="2">TOTAL (${totalMembers} Records)</td>
                <td class="text-right">${totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
              </tr>
            </tbody>
          </table>
          <div class="footer">
            <div class="sign-box">Prepared By</div>
            <div class="sign-box">Verified By</div>
            <div class="sign-box">Manager</div>
          </div>
        </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    document.body.appendChild(iframe);
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(printContent);
      doc.close();
      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        document.body.removeChild(iframe);
      }, 500);
    }
  };

  const columns: ColumnsType<BalanceItem> = [
    {
      title: 'Action / A/C No',
      dataIndex: 'memberNo',
      key: 'memberNo',
      width: 150,
      render: (text) => (
        <div className="flex items-center gap-2">
          <Tag color="blue" className="font-mono rounded-md px-2 m-0 border-blue-200">{text}</Tag>
        </div>
      ),
      sorter: (a, b) => a.memberNo.localeCompare(b.memberNo)
    },
    {
      title: 'Member Name',
      dataIndex: 'memberName',
      key: 'memberName',
      render: (text) => <Text strong className="text-slate-700">{text}</Text>,
      sorter: (a, b) => a.memberName.localeCompare(b.memberName)
    },
    {
      title: 'Net Balance (₹)',
      dataIndex: 'currentBalance',
      key: 'currentBalance',
      align: 'right',
      width: 200,
      render: (val: number) => (
        <div className="flex flex-col items-end">
          <Text strong className={val >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
            {val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </Text>
          <Text type="secondary" style={{ fontSize: '10px' }}>{val >= 0 ? 'CREDIT' : 'DEBIT'}</Text>
        </div>
      ),
      sorter: (a, b) => a.currentBalance - b.currentBalance
    },
  ];

  return (
    <ConfigProvider
      theme={{
        token: { colorPrimary: '#0ea5e9', borderRadius: 10 },
        components: {
          Card: { boxShadowTertiary: '0 10px 15px -3px rgb(0 0 0 / 0.1)' },
          Table: { headerBg: '#f0f9ff', headerColor: '#0369a1' }
        }
      }}
    >
      <div className="min-h-screen bg-sky-50/30 p-4 md:p-8">
        <div className="max-w-6xl mx-auto space-y-6">

          {/* Header Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-sky-100 flex flex-col md:flex-row justify-between items-center gap-6"
          >
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-sky-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-sky-200">
                <Wallet size={28} />
              </div>
              <div>
                <Title level={2} style={{ margin: 0, fontWeight: 800, color: '#0c4a6e' }}>Account Balance</Title>
                <Text type="secondary" className="flex items-center gap-2"><Layout size={14} /> Comprehensive Member Liquidity Report</Text>
              </div>
            </div>
            <div className="flex gap-3">
              <Button onClick={handleReset} icon={<RefreshCcw size={16} />} className="hover:text-sky-600">Reset</Button>
              <Button type="primary" size="large" onClick={handlePrint} disabled={reportData.length === 0} icon={<Printer size={18} />} className="bg-sky-500 shadow-md">Print Report</Button>
            </div>
          </motion.div>

          {/* Controls Card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="rounded-3xl border-sky-100 overflow-hidden relative">
              <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
                <Building size={160} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
                <div className="space-y-3">
                  <Text strong className="text-sky-900 ml-1">From Member No</Text>
                  <Input
                    size="large"
                    prefix={<Key size={18} className="text-sky-400 mr-2" />}
                    value={accountNoFrom}
                    onChange={e => setAccountNoFrom(e.target.value)}
                    onKeyDown={e => handleKeyDown(e, 'from')}
                    placeholder="E.g. 1001 (F2 for lookup)"
                    className="rounded-xl border-sky-200 focus:border-sky-500"
                    suffix={
                      <Tooltip title="Open Member Lookup">
                        <Search size={18} className="text-sky-400 cursor-pointer hover:text-sky-600" onClick={() => openLookup('from')} />
                      </Tooltip>
                    }
                  />
                </div>

                <div className="space-y-3">
                  <Text strong className="text-sky-900 ml-1">To Member No</Text>
                  <Input
                    size="large"
                    prefix={<Key size={18} className="text-sky-400 mr-2" />}
                    value={accountNoTo}
                    onChange={e => setAccountNoTo(e.target.value)}
                    onKeyDown={e => handleKeyDown(e, 'to')}
                    placeholder="E.g. 1050"
                    className="rounded-xl border-sky-200 focus:border-sky-500"
                    suffix={
                      <Tooltip title="Open Member Lookup">
                        <Search size={18} className="text-sky-400 cursor-pointer hover:text-sky-600" onClick={() => openLookup('to')} />
                      </Tooltip>
                    }
                  />
                </div>

                <div className="flex items-end">
                  <Button
                    type="primary"
                    size="large"
                    block
                    loading={loading}
                    onClick={handleGenerate}
                    className="h-12 bg-sky-600 hover:bg-sky-700 rounded-xl font-bold flex items-center justify-center gap-2"
                  >
                    {!loading && <FileText size={20} />} Generate Balance View
                  </Button>
                </div>
              </div>

              <Divider className="my-8 border-sky-50" />

              <div className="flex items-center gap-4">
                <Text type="secondary" className="text-xs uppercase tracking-widest font-bold text-sky-400">View Preference</Text>
                <Radio.Group value={outputType} onChange={e => setOutputType(e.target.value)} className="bg-sky-50/50 p-1 rounded-xl border border-sky-100">
                  <Radio.Button value="screen" className="border-none rounded-lg bg-transparent hover:text-sky-600">
                    <div className="flex items-center gap-2 py-1 px-3"><Monitor size={14} /> Screen View</div>
                  </Radio.Button>
                  <Radio.Button value="printer" className="border-none rounded-lg bg-transparent hover:text-sky-600">
                    <div className="flex items-center gap-2 py-1 px-3"><Printer size={14} /> Printer Optimized</div>
                  </Radio.Button>
                </Radio.Group>
              </div>
            </Card>
          </motion.div>

          {/* Results Area */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            <Card className="rounded-3xl border-sky-100 shadow-xl min-h-[400px]">
              <AnimatePresence mode="wait">
                {reportData.length > 0 ? (
                  <motion.div key="table" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                    <div className="flex justify-between items-center bg-sky-50/50 p-5 rounded-2xl border border-sky-100">
                      <div className="flex gap-8">
                        <div>
                          <Text type="secondary" className="text-[10px] uppercase font-bold tracking-wider">Filtered Records</Text>
                          <Title level={3} style={{ margin: 0, color: '#0369a1' }}>{reportData.length}</Title>
                        </div>
                        <Divider type="vertical" className="h-12 border-sky-200" />
                        <div>
                          <Text type="secondary" className="text-[10px] uppercase font-bold tracking-wider">Total Net Aggregate</Text>
                          <Title level={3} style={{ margin: 0, color: '#059669' }}>
                            ₹{reportData.reduce((s, i) => s + i.currentBalance, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </Title>
                        </div>
                      </div>
                      <Tag color="processing" className="m-0 rounded-full px-4 border-sky-200 text-sky-700 font-medium">Real-time Snapshot</Tag>
                    </div>

                    <Table
                      columns={columns}
                      dataSource={reportData}
                      size="large"
                      className="border border-sky-50 rounded-2xl overflow-hidden shadow-inner"
                      pagination={{ pageSize: 10, position: ['bottomRight'], showSizeChanger: true }}
                    />
                  </motion.div>
                ) : (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="w-24 h-24 bg-sky-100/50 rounded-full flex items-center justify-center text-sky-300 mb-6">
                      <Wallet size={48} />
                    </div>
                    <Title level={4} style={{ color: '#94a3b8' }}>Ready to Generate report</Title>
                    <Text className="text-slate-400 max-w-sm">
                      Specify the member number range above to view a detailed net balance summary including share capital and deposit totals.
                    </Text>
                    <div className="grid grid-cols-3 gap-3 w-48 mt-8 opacity-20">
                      {[1, 2, 3].map(i => <div key={i} className="h-2 bg-sky-400 rounded-full" />)}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>

        </div>
      </div>
    </ConfigProvider>
  );
};

export default AccountBalance;
