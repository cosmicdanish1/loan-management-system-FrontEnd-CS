import React, { useState, useEffect } from 'react';
import {
  FileText,
  Printer,
  Monitor,
  Search,
  Filter,
  Calendar,
  Building,
  ArrowRight,
  RefreshCcw,
  BookOpen,
  Layout,
  ChevronDown
} from 'lucide-react';
import { ConfigProvider, Table, Button, DatePicker, message, Spin, Card, Select, Radio, Typography, Tag, Divider } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../services/api';
import dayjs, { Dayjs } from 'dayjs';
import type { ColumnsType } from 'antd/es/table';

const { Option } = Select;
const { Title, Text } = Typography;

interface JottingItem {
  key: string;
  memberNo: string;
  memberName: string;
  wing: string;
  office: string;
  balance: number;
}

interface DropdownItem {
  code: string;
  name: string;
}

const JottingReport: React.FC = () => {
  const [selectedHead, setSelectedHead] = useState<string>('');
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [selectedOffice, setSelectedOffice] = useState<string>('');
  const [asOnDate, setAsOnDate] = useState<Dayjs | null>(dayjs());
  const [sortBy, setSortBy] = useState<string>('MBNO');
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<JottingItem[]>([]);

  const [headList, setHeadList] = useState<DropdownItem[]>([]);
  const [wingList, setWingList] = useState<string[]>([]);
  const [officeList, setOfficeList] = useState<string[]>([]);

  // Fetch initial data
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const headsResponse = await apiService.get('/jotting-report/head-masters');

      let heads: any[] = [];
      if (headsResponse?.success && headsResponse?.data && Array.isArray(headsResponse.data)) {
        heads = headsResponse.data;
      } else if (headsResponse?.data && Array.isArray(headsResponse.data)) {
        heads = headsResponse.data;
      } else if (Array.isArray(headsResponse)) {
        heads = headsResponse;
      }

      const mappedHeads: DropdownItem[] = heads.map((h: any) => ({
        code: h.code,
        name: h.headName || h.name || h.code
      }));

      setHeadList(mappedHeads);

      // Fetch Wings
      const wingsResponse = await apiService.get('/jotting-report/wings');
      let wings: string[] = [];
      if (wingsResponse?.success && wingsResponse?.data && Array.isArray(wingsResponse.data)) {
        wings = wingsResponse.data;
      } else if (Array.isArray(wingsResponse)) {
        wings = wingsResponse;
      }
      setWingList(wings);

      // Fetch Offices
      const officesResponse = await apiService.get('/jotting-report/offices');
      let offices: string[] = [];
      if (officesResponse?.success && officesResponse?.data && Array.isArray(officesResponse.data)) {
        offices = officesResponse.data;
      } else if (Array.isArray(officesResponse)) {
        offices = officesResponse;
      }
      setOfficeList(offices);

    } catch (error) {
      console.error('Failed to fetch initial data', error);
      message.error('Failed to load dropdown data');
    }
  };

  const handleGenerateReport = async () => {
    if (!selectedHead || !asOnDate) {
      message.warning('Please select Head Code and As On Date');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.get('/jotting-report', {
        params: {
          headCode: selectedHead,
          asOnDate: asOnDate.format('YYYY-MM-DD'),
          wingName: selectedWing,
          officeName: selectedOffice,
          sortBy: sortBy
        }
      });

      let reportData: any[] = [];
      if (response?.success && response?.data && Array.isArray(response.data)) {
        reportData = response.data;
      } else if (Array.isArray(response)) {
        reportData = response;
      }

      if (reportData.length > 0) {
        const dataWithKeys = reportData.map((item: any, index: number) => ({
          ...item,
          key: index.toString()
        }));
        setReportData(dataWithKeys);
        message.success(`Report generated with ${reportData.length} records`);
      } else {
        setReportData([]);
        message.info('No records found for the selected criteria');
      }
    } catch (error) {
      console.error('Report generation failed', error);
      message.error('Failed to generate report');
      setReportData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedHead('');
    setSelectedWing('');
    setSelectedOffice('');
    setAsOnDate(dayjs());
    setSortBy('MBNO');
    setReportData([]);
    message.info('Filters reset');
  };

  const columns: ColumnsType<JottingItem> = [
    {
      title: 'Member No',
      dataIndex: 'memberNo',
      key: 'memberNo',
      width: 120,
      render: (text) => <Tag color="blue" className="font-mono">{text}</Tag>
    },
    {
      title: 'Member Name',
      dataIndex: 'memberName',
      key: 'memberName',
      render: (text) => <Text strong className="text-slate-700">{text}</Text>
    },
    {
      title: 'Wing',
      dataIndex: 'wing',
      key: 'wing',
      width: 120,
      render: (text) => <Tag className="bg-slate-50 border-slate-200">{text}</Tag>
    },
    {
      title: 'Office',
      dataIndex: 'office',
      key: 'office',
      width: 150,
      render: (text) => <Text type="secondary" className="text-xs">{text}</Text>
    },
    {
      title: 'Balance (₹)',
      dataIndex: 'balance',
      key: 'balance',
      width: 150,
      align: 'right',
      render: (val: number) => (
        <Text strong className={val >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
          {val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </Text>
      )
    },
  ];

  const handlePrint = () => {
    if (reportData.length === 0) {
      message.warning('No data to print');
      return;
    }

    const totalMembers = reportData.length;
    const totalBalance = reportData.reduce((sum, item) => sum + item.balance, 0);
    const headName = headList.find(h => h.code === selectedHead)?.name || selectedHead;

    const tableRows = reportData.map(item => `
      <tr>
        <td>${item.memberNo}</td>
        <td>${item.memberName}</td>
        <td>${item.wing}</td>
        <td>${item.office}</td>
        <td style="text-align: right;">${item.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
      </tr>
    `).join('');

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Jotting Report - ${headName}</title>
          <style>
            @media print { @page { margin: 15mm; } }
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; color: #333; font-size: 11px; }
            .container { padding: 0px; }
            .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #1e293b; padding-bottom: 10px; }
            .header h1 { margin: 0; font-size: 18px; color: #1e293b; text-transform: uppercase; }
            .header p { margin: 5px 0 0 0; font-size: 12px; color: #64748b; }
            .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px; padding: 10px; background: #f8fafc; border-radius: 4px; border: 1px solid #e2e8f0; }
            .meta-item { display: flex; align-items: center; }
            .meta-label { font-weight: bold; color: #475569; width: 100px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th { background: #1e293b; color: white; text-align: left; padding: 8px; font-weight: 600; text-transform: uppercase; font-size: 9px; }
            td { border-bottom: 1px solid #e2e8f0; padding: 6px 8px; vertical-align: middle; }
            tr:nth-child(even) { background-color: #f8fafc; }
            .total-row { background: #f1f5f9; font-weight: bold; font-size: 12px; }
            .footer { margin-top: 30px; text-align: center; font-size: 9px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 10px; }
            .text-right { text-align: right; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Jotting Report</h1>
              <p>ESP Employees Co-Operative Credit Society Ltd.</p>
            </div>
            
            <div class="meta">
              <div class="meta-item"><span class="meta-label">Head:</span> <span>${headName} (${selectedHead})</span></div>
              <div class="meta-item"><span class="meta-label">As On Date:</span> <span>${asOnDate?.format('DD-MMM-YYYY')}</span></div>
              <div class="meta-item"><span class="meta-label">Wing:</span> <span>${selectedWing || 'All'}</span></div>
              <div class="meta-item"><span class="meta-label">Office:</span> <span>${selectedOffice || 'All'}</span></div>
              <div class="meta-item"><span class="meta-label">Generated:</span> <span>${dayjs().format('DD-MMM-YYYY HH:mm')}</span></div>
              <div class="meta-item"><span class="meta-label">Sorting:</span> <span>${sortBy}</span></div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Member No</th>
                  <th>Member Name</th>
                  <th>Wing</th>
                  <th>Office</th>
                  <th class="text-right">Balance (₹)</th>
                </tr>
              </thead>
              <tbody>
                ${tableRows}
                <tr class="total-row">
                  <td colspan="4">TOTAL (${totalMembers} Members)</td>
                  <td class="text-right">${totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                </tr>
              </tbody>
            </table>

            <div class="footer">
              This is a system-generated report. Printed on ${dayjs().format('DD-MMM-YYYY')}
            </div>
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

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#6366f1',
          borderRadius: 8,
        },
        components: {
          Card: {
            boxShadowTertiary: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
          },
          Table: {
            headerBg: '#f8fafc',
            headerColor: '#475569',
          }
        },
      }}
    >
      <div className="min-h-screen bg-slate-50/50 p-4 md:p-8">
        <div className="max-w-7xl mx-auto space-y-6">

          {/* Header Section */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 shadow-inner">
                <BookOpen size={24} />
              </div>
              <div>
                <Title level={2} style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: '#1e293b' }}>
                  Jotting Report
                </Title>
                <Text type="secondary" className="text-slate-500 flex items-center gap-1">
                  <Layout size={14} /> Balance Snapshot Across Accounts
                </Text>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                onClick={handleReset}
                icon={<RefreshCcw size={16} />}
                className="flex items-center gap-2 border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-200"
              >
                Reset
              </Button>
              <Button
                type="primary"
                onClick={handlePrint}
                disabled={reportData.length === 0}
                icon={<Printer size={16} />}
                className="flex items-center gap-2 bg-indigo-600 shadow-md shadow-indigo-200"
              >
                Print Report
              </Button>
            </div>
          </motion.div>

          {/* Filters Card */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="border-slate-200 shadow-sm overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Filter size={120} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
                <div className="space-y-2">
                  <Text strong className="text-slate-700 ml-1 flex items-center gap-2">
                    <BookOpen size={14} className="text-indigo-500" /> Account Head Master
                  </Text>
                  <Select
                    value={selectedHead}
                    onChange={setSelectedHead}
                    placeholder="Search or Select Account Head"
                    className="w-full h-10"
                    allowClear
                    showSearch
                    optionFilterProp="children"
                    suffixIcon={<ChevronDown size={16} className="text-slate-400" />}
                  >
                    {headList.map(head => (
                      <Option key={head.code} value={head.code}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-slate-700">{head.name}</span>
                          <Tag className="m-0 bg-slate-100 text-[10px] font-mono">{head.code}</Tag>
                        </div>
                      </Option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-2">
                  <Text strong className="text-slate-700 ml-1 flex items-center gap-2">
                    <Calendar size={14} className="text-indigo-500" /> As On Date
                  </Text>
                  <DatePicker
                    value={asOnDate}
                    onChange={setAsOnDate}
                    className="w-full h-10"
                    format="DD-MM-YYYY"
                    placeholder="Select current date"
                  />
                </div>

                <div className="space-y-2">
                  <Text strong className="text-slate-700 ml-1 flex items-center gap-2">
                    <Filter size={14} className="text-indigo-500" /> Sort Order
                  </Text>
                  <Select
                    value={sortBy}
                    onChange={setSortBy}
                    className="w-full h-10"
                    suffixIcon={<ChevronDown size={16} className="text-slate-400" />}
                  >
                    <Option value="MBNO">Member Number</Option>
                    <Option value="Name">Member Name</Option>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Text strong className="text-slate-700 ml-1 flex items-center gap-2">
                    <Building size={14} className="text-indigo-500" /> Wing Group
                  </Text>
                  <Select
                    value={selectedWing}
                    onChange={setSelectedWing}
                    placeholder="All Wings"
                    className="w-full h-10"
                    allowClear
                    suffixIcon={<ChevronDown size={16} className="text-slate-400" />}
                  >
                    {wingList.map(wing => (
                      <Option key={wing} value={wing}>{wing}</Option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-2">
                  <Text strong className="text-slate-700 ml-1 flex items-center gap-2">
                    <Building size={14} className="text-indigo-500" /> Office Location
                  </Text>
                  <Select
                    value={selectedOffice}
                    onChange={setSelectedOffice}
                    placeholder="All Offices"
                    className="w-full h-10"
                    allowClear
                    suffixIcon={<ChevronDown size={16} className="text-slate-400" />}
                  >
                    {officeList.map(office => (
                      <Option key={office} value={office}>{office}</Option>
                    ))}
                  </Select>
                </div>

                <div className="flex items-end h-full">
                  <Button
                    type="primary"
                    size="large"
                    icon={loading ? <Spin size="small" className="mr-2" /> : <Search size={18} />}
                    onClick={handleGenerateReport}
                    loading={loading}
                    className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 flex items-center justify-center font-semibold"
                  >
                    Generate Preview
                  </Button>
                </div>
              </div>

              <Divider className="my-6 border-slate-100" />

              <div className="flex flex-wrap items-center gap-6">
                <div className="space-y-1">
                  <Text type="secondary" className="text-[10px] uppercase tracking-wider block ml-1">Output Mode</Text>
                  <Radio.Group
                    value={outputType}
                    onChange={e => setOutputType(e.target.value)}
                    className="bg-slate-50 p-1 rounded-lg border border-slate-200"
                  >
                    <Radio.Button value="screen" className="border-none rounded-md flex-1">
                      <div className="flex items-center gap-2 px-2">
                        <Monitor size={14} className={outputType === 'screen' ? 'text-indigo-600' : 'text-slate-400'} />
                        <span>Screen</span>
                      </div>
                    </Radio.Button>
                    <Radio.Button value="printer" className="border-none rounded-md flex-1">
                      <div className="flex items-center gap-2 px-2">
                        <Printer size={14} className={outputType === 'printer' ? 'text-indigo-600' : 'text-slate-400'} />
                        <span>Printer</span>
                      </div>
                    </Radio.Button>
                  </Radio.Group>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Results Section */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="border-slate-200 shadow-lg overflow-hidden min-h-[500px]">
              <AnimatePresence mode="wait">
                {reportData.length > 0 ? (
                  <motion.div
                    key="data"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-6"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <div className="flex gap-4">
                        <div className="px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-xl">
                          <Text type="secondary" className="text-[10px] uppercase block">Total Members</Text>
                          <Text strong className="text-indigo-600 text-lg">{reportData.length}</Text>
                        </div>
                        <div className="px-4 py-2 bg-emerald-50 border border-emerald-100 rounded-xl">
                          <Text type="secondary" className="text-[10px] uppercase block">Total Balance</Text>
                          <Text strong className="text-emerald-600 text-lg">
                            ₹{reportData.reduce((sum, item) => sum + item.balance, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </Text>
                        </div>
                      </div>
                      <Tag color="cyan" className="m-0 rounded-full px-4 border-none shadow-sm flex items-center gap-2 py-1">
                        <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                        Previewing {reportData.length} Records
                      </Tag>
                    </div>

                    <Table
                      columns={columns}
                      dataSource={reportData}
                      size="middle"
                      pagination={{
                        pageSize: 15,
                        showSizeChanger: true,
                        showQuickJumper: true,
                        position: ['bottomRight']
                      }}
                      className="border border-slate-100 rounded-xl overflow-hidden"
                      scroll={{ x: 'max-content' }}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center py-20 text-center space-y-4"
                  >
                    <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center text-slate-300">
                      <FileText size={48} />
                    </div>
                    <div className="space-y-2">
                      <Title level={4} style={{ margin: 0, color: '#64748b' }}>No Data Available</Title>
                      <Text className="text-slate-400 block max-w-sm">
                        Select an account head and generate the report to see the balance snapshot preview here.
                      </Text>
                      <div className="flex items-center justify-center gap-3 mt-4">
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                          <div className="w-2 h-2 rounded-full bg-indigo-300" /> Filter
                        </div>
                        <ArrowRight size={12} className="text-slate-200" />
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                          <div className="w-2 h-2 rounded-full bg-emerald-300" /> Generate
                        </div>
                        <ArrowRight size={12} className="text-slate-200" />
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                          <div className="w-2 h-2 rounded-full bg-cyan-300" /> Preview
                        </div>
                      </div>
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

export default JottingReport;
