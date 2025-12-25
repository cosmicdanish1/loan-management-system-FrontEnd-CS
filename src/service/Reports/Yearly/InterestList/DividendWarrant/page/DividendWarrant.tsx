import React, { useState, useEffect } from 'react';
import { Select, Card, Row, Col, DatePicker, Input, Button, Table, message } from 'antd';
import { FileTextOutlined, PrinterOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { apiService } from '../../../../../../services/api';

const { Option } = Select;

interface WarrantData {
  memberNo: string;
  memberName: string;
  wing: string;
  office: string;
  designation: string;
  basicPay: number;
  shareAmount: number;
  dividendAmount: number;
  chequeNo: string;
  bankName: string;
  issueDate: string;
}

const DividendWarrant: React.FC = () => {
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [selectedOffice, setSelectedOffice] = useState<string>('');
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs().subtract(1, 'year'));
  const [uptoDate, setUptoDate] = useState<Dayjs | null>(dayjs());
  const [sortBy, setSortBy] = useState<string>('MBNO');
  const [memberNo, setMemberNo] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<WarrantData[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [wings, setWings] = useState<string[]>([]);
  const [offices, setOffices] = useState<string[]>([]);

  useEffect(() => {
    fetchFilters();
  }, []);

  const fetchFilters = async () => {
    try {
      const response = await apiService.getDividendWarrant();
      if (response.success && response.data?.data) {
        const uniqueWings = [...new Set(response.data.data.map((m: any) => m.wing).filter(Boolean))] as string[];
        const uniqueOffices = [...new Set(response.data.data.map((m: any) => m.office).filter(Boolean))] as string[];
        setWings(uniqueWings.sort());
        setOffices(uniqueOffices.sort());
      }
    } catch (error) {
      console.error('Error fetching filters:', error);
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      const response = await apiService.getDividendWarrant(
        selectedWing,
        selectedOffice,
        fromDate?.format('YYYY-MM-DD'),
        uptoDate?.format('YYYY-MM-DD'),
        memberNo,
        sortBy
      );

      if (response.success && response.data) {
        const warrants = response.data.data || [];
        const summaryData = response.data.summary || {};
        
        setData(warrants);
        setSummary(summaryData);
        
        if (warrants.length > 0) {
          const warrantsWithDividend = warrants.filter((w: WarrantData) => w.dividendAmount > 0);
          message.success(`Loaded ${warrants.length} warrants (${warrantsWithDividend.length} with dividend)`);
        } else {
          message.info('No dividend warrants found for the selected criteria');
        }
      } else {
        setData([]);
        setSummary(null);
        message.error('Failed to load dividend warrants. Please check your filters and try again.');
      }
    } catch (error) {
      console.error('Error loading warrants:', error);
      message.error('Failed to load dividend warrants. Please check your connection and try again.');
      setData([]);
      setSummary(null);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedWing('');
    setSelectedOffice('');
    setFromDate(dayjs().subtract(1, 'year'));
    setUptoDate(dayjs());
    setSortBy('MBNO');
    setMemberNo('');
    setData([]);
    setSummary(null);
    message.info('Filters reset to default values');
  };

  const handlePrint = () => {
    window.print();
  };

  const columns = [
    { title: 'S.No', key: 'sno', width: 60, render: (_: any, __: any, index: number) => index + 1 },
    { 
      title: 'Cheque No', 
      dataIndex: 'chequeNo', 
      key: 'chequeNo', 
      width: 120,
      render: (val: string) => val || 'N/A'
    },
    { 
      title: 'Member No', 
      dataIndex: 'memberNo', 
      key: 'memberNo', 
      width: 100,
      render: (val: string) => val || 'N/A'
    },
    { 
      title: 'Member Name', 
      dataIndex: 'memberName', 
      key: 'memberName', 
      width: 250,
      render: (val: string) => {
        if (!val || val.trim() === '') return 'Name Not Available';
        // Clean up extra spaces in the name
        return val.replace(/\s+/g, ' ').trim();
      }
    },
    { 
      title: 'Wing', 
      dataIndex: 'wing', 
      key: 'wing', 
      width: 80,
      render: (val: string) => val || 'N/A'
    },
    {
      title: 'Share Amount', 
      dataIndex: 'shareAmount', 
      key: 'shareAmount', 
      width: 120, 
      align: 'right' as const,
      render: (val: number) => {
        if (!val || val === 0) return 'No Shares';
        return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
      }
    },
    {
      title: 'Dividend Amount', 
      dataIndex: 'dividendAmount', 
      key: 'dividendAmount', 
      width: 150, 
      align: 'right' as const,
      render: (val: number) => {
        if (!val || val === 0) return 'No Dividend';
        return (
          <span className="font-semibold text-green-700">
            ₹{val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
        );
      }
    },
    { 
      title: 'Bank', 
      dataIndex: 'bankName', 
      key: 'bankName', 
      width: 180,
      render: (val: string) => val || 'Bank Not Specified'
    },
    { 
      title: 'Issue Date', 
      dataIndex: 'issueDate', 
      key: 'issueDate', 
      width: 120, 
      render: (val: string) => val ? dayjs(val).format('DD-MMM-YYYY') : 'Date Not Set'
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <style>{`@media print { .no-print { display: none !important; } .print-title { display: block !important; } }`}</style>

      <div className="max-w-full mx-auto w-full">
        <Card className="mb-3 shadow-sm no-print">
          <div className="space-y-3">
            <Row gutter={12}>
              <Col xs={24} sm={12} md={4}><div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">Wing Name</label>
                <Select value={selectedWing} onChange={setSelectedWing} placeholder="All" className="w-full" size="small" allowClear>
                  {wings.map(w => <Option key={w} value={w}>{w}</Option>)}
                </Select></div></Col>
              <Col xs={24} sm={12} md={4}><div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">Office Name</label>
                <Select value={selectedOffice} onChange={setSelectedOffice} placeholder="All" className="w-full" size="small" allowClear>
                  {offices.map(o => <Option key={o} value={o}>{o}</Option>)}
                </Select></div></Col>
              <Col xs={24} sm={12} md={4}><div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">From Date</label>
                <DatePicker value={fromDate} onChange={setFromDate} className="w-full" size="small" format="DD-MMM-YYYY" /></div></Col>
              <Col xs={24} sm={12} md={4}><div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">Upto Date</label>
                <DatePicker value={uptoDate} onChange={setUptoDate} className="w-full" size="small" format="DD-MMM-YYYY" /></div></Col>
              <Col xs={24} sm={12} md={3}><div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">Member No</label>
                <Input value={memberNo} onChange={(e) => setMemberNo(e.target.value)} placeholder="Optional" size="small" /></div></Col>
              <Col xs={24} sm={12} md={3}><div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">Sort By</label>
                <Select value={sortBy} onChange={setSortBy} className="w-full" size="small">
                  <Option value="MBNO">Member No</Option>
                  <Option value="NAME">Name</Option>
                  <Option value="AMOUNT">Amount</Option>
                </Select></div></Col>
              <Col xs={24} sm={12} md={2}><div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">&nbsp;</label>
                <div className="flex space-x-1">
                  <Button onClick={handleReset} size="small">Reset</Button>
                  <Button icon={<SearchOutlined />} onClick={handleSearch} loading={loading} type="primary" size="small" className="flex-1">Load</Button>
                  {data.length > 0 && <Button icon={<PrinterOutlined />} onClick={handlePrint} size="small">Print</Button>}
                </div></div></Col>
            </Row>
          </div>
        </Card>

        {data.length > 0 ? (
          <Card className="shadow-sm">
            <div className="print-title text-center mb-4" style={{ display: 'none' }}>
              <h2 className="text-xl font-bold">Dividend Warrant</h2>
              <div className="text-sm">Period: {fromDate?.format('DD-MMM-YYYY')} to {uptoDate?.format('DD-MMM-YYYY')}</div>
            </div>

            <div className="mb-3 no-print">
              <Row gutter={16}>
                <Col span={8}><div className="bg-blue-50 p-3 rounded text-center">
                  <div className="text-xs text-slate-600">Total Warrants</div>
                  <div className="text-lg font-bold text-blue-700">{summary?.totalWarrants}</div>
                </div></Col>
                <Col span={8}><div className="bg-purple-50 p-3 rounded text-center">
                  <div className="text-xs text-slate-600">Dividend Rate</div>
                  <div className="text-lg font-bold text-purple-700">{summary?.dividendRate}%</div>
                </div></Col>
                <Col span={8}><div className="bg-green-50 p-3 rounded text-center">
                  <div className="text-xs text-slate-600">Total Amount</div>
                  <div className="text-lg font-bold text-green-700">₹{(summary?.totalAmount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
                </div></Col>
              </Row>
            </div>

            <Table dataSource={data} columns={columns} rowKey="memberNo" pagination={{ pageSize: 50, showSizeChanger: true }} size="small" bordered loading={loading}
              summary={() => (
                <Table.Summary.Row className="bg-slate-100 font-bold">
                  <Table.Summary.Cell index={0} colSpan={6}>TOTAL</Table.Summary.Cell>
                  <Table.Summary.Cell index={6} align="right" className="text-green-700">
                    ₹{(summary?.totalAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={7} colSpan={2}></Table.Summary.Cell>
                </Table.Summary.Row>
              )}
            />
          </Card>
        ) : (
          <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '400px' } }}>
            <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
              <div className="text-center space-y-3">
                <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mx-auto">
                  <FileTextOutlined className="text-xl text-rose-600" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-700">No Data Found</h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">Click "Load" to fetch dividend warrant data.</p>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default DividendWarrant;
