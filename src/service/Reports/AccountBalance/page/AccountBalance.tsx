import React, { useState, useEffect } from 'react';
import { Radio, Card, Typography, Row, Col, Input, Space, Button, Table, message } from 'antd';
import { WalletOutlined, PrinterOutlined, DesktopOutlined, SearchOutlined } from '@ant-design/icons';
import { apiService } from '../../../../services/api';
import type { ColumnsType } from 'antd/es/table';

const { Title } = Typography;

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
  const [isPrinting, setIsPrinting] = useState<boolean>(false);

  useEffect(() => {
    // Listener for member selection from lookup window
    const handleMemberSelected = (event: any, memberData: any) => {
      // IPC event usually sends (event, arg), handling both cases
      const data = memberData || event;
      console.log('Member selected:', data);

      if (data && data.memberNo) {
        if (activeLookupField === 'from') {
          setAccountNoFrom(data.memberNo);
        } else if (activeLookupField === 'to') {
          setAccountNoTo(data.memberNo);
        }
        // Reset active field after selection
        setActiveLookupField(null);
      }
    };

    // Subscribe to IPC event
    if (window.electronAPI && window.electronAPI.ipcRenderer) {
      window.electronAPI.ipcRenderer.on('member-selected', handleMemberSelected);
    }

    return () => {
      // Cleanup listener
      if (window.electronAPI && window.electronAPI.ipcRenderer) {
        window.electronAPI.ipcRenderer.removeAllListeners('member-selected');
      }
    };
  }, [activeLookupField]);

  const openLookup = (field: 'from' | 'to') => {
    setActiveLookupField(field);
    // Send IPC to open lookup window using the route that works
    if (window.electronAPI && window.electronAPI.openNewWindow) {
      window.electronAPI.openNewWindow('/common/member-lookup');
    } else {
      message.warning('Member Lookup is only available in Electron app');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, field: 'from' | 'to') => {
    // F2 or PageUp to open lookup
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
        // Handle wrapped response properly
        let actualData = response.data;
        
        // Check for double wrapping
        if (actualData.data && Array.isArray(actualData.data)) {
          actualData = actualData.data;
        }
        
        if (Array.isArray(actualData)) {
          const dataWithKeys = actualData.map((item: any, index: number) => ({
            ...item,
            key: index.toString()
          }));
          setReportData(dataWithKeys);
          message.success(`Report generated with ${actualData.length} members`);
        } else {
          message.info('No records found');
          setReportData([]);
        }
      } else {
        message.error(response.error || 'Failed to generate report');
        setReportData([]);
      }
    } catch (error) {
      console.error('Failed to generate report', error);
      message.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    if (reportData.length === 0) {
      message.warning('No data to print');
      return;
    }
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 100);
  };

  const columns: ColumnsType<BalanceItem> = [
    { title: 'A/C No', dataIndex: 'memberNo', key: 'memberNo', width: 120, sorter: (a, b) => a.memberNo.localeCompare(b.memberNo) },
    { title: 'Name', dataIndex: 'memberName', key: 'memberName' },
    {
      title: 'Current Balance',
      dataIndex: 'currentBalance',
      key: 'currentBalance',
      align: 'right',
      width: 150,
      render: (val: number) => val !== undefined && val !== null ? val.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '0.00',
      sorter: (a, b) => a.currentBalance - b.currentBalance
    },
  ];

  return (
    <div className={`report-container ${isPrinting ? 'printing-mode' : ''} h-screen flex flex-col overflow-auto bg-slate-50 p-3`}>
      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          @page { size: portrait; margin: 10mm; }
          body { background: white !important; }
          .no-print { display: none !important; }
          .printing-mode { padding: 0 !important; background: white !important; }
          .ant-card { border: none !important; box-shadow: none !important; }
          .ant-table-thead > tr > th { 
            background: #f8fafc !important; 
            color: black !important; 
            font-weight: bold !important; 
            border-bottom: 2px solid #e2e8f0 !important; 
          }
          .ant-table-tbody > tr > td {
            border-bottom: 1px solid #e2e8f0 !important;
          }
          .print-header { display: block !important; margin-bottom: 20px; text-align: center; }
          .print-footer { display: block !important; margin-top: 40px; }
          .ant-table-footer { 
            background: #f8fafc !important; 
            border-top: 2px solid #e2e8f0 !important; 
            font-weight: bold !important; 
          }
        }
        .print-header { display: none; }
        .print-footer { display: none; }
      `}} />

      <div className="max-w-6xl mx-auto w-full">
        {/* Print Only Header */}
        <div className="print-header">
          <Title level={2} style={{ margin: 0, color: '#0f172a' }}>EMP ESPAT EMPLOYEES CO-OP CREDIT SOCIETY LTD.</Title>
          <Typography.Text type="secondary">Sector 27A, Nigdi, Pradhikaran, Pune - 411044</Typography.Text>
          <div style={{ margin: '15px 0', borderBottom: '1px solid #ccc' }}></div>
          <Title level={4}>Account Balance Report</Title>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', fontSize: '12px' }}>
            <span><strong>From Account:</strong> {accountNoFrom}</span>
            <span><strong>To Account:</strong> {accountNoTo}</span>
            <span><strong>Generated:</strong> {new Date().toLocaleString('en-IN')}</span>
          </div>
        </div>
        {/* Header */}
        {!isPrinting && (
          <div className="flex justify-between items-center mb-4 no-print">
            <Title level={4} style={{ margin: 0 }}>Account Balance Report</Title>
            <Button
              icon={<PrinterOutlined />}
              onClick={handlePrint}
              disabled={reportData.length === 0}
              className="bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100"
            >
              Print
            </Button>
          </div>
        )}

        {/* Control Panel */}
        {!isPrinting && (
          <Card className="mb-3 shadow-sm no-print">
          <div className="space-y-3">
            {/* Top Row - A/C No. From and Screen/Printer */}
            <Row gutter={[12, 12]} align="middle">
              {/* A/C No. From */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    A/C No. From <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={accountNoFrom}
                    onChange={(e) => setAccountNoFrom(e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, 'from')}
                    placeholder="Enter A/C (F2 for lookup)"
                    suffix={<SearchOutlined className="text-gray-400 hover:text-blue-500 cursor-pointer" onClick={() => openLookup('from')} />}
                  />
                </div>
              </Col>

              {/* A/C No. To */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    A/C No. To <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={accountNoTo}
                    onChange={(e) => setAccountNoTo(e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, 'to')}
                    placeholder="Enter A/C (F2 for lookup)"
                    suffix={<SearchOutlined className="text-gray-400 hover:text-blue-500 cursor-pointer" onClick={() => openLookup('to')} />}
                  />
                </div>
              </Col>

              {/* Generate Button */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700 invisible">Action</label>
                  <Button
                    type="primary"
                    icon={<SearchOutlined />}
                    onClick={handleGenerate}
                    loading={loading}
                    block
                  >
                    Generate Report
                  </Button>
                </div>
              </Col>
            </Row>

            {/* Output Type (Optional) */}
            <Row gutter={[12, 12]} align="middle">
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Output Type
                  </label>
                  <Radio.Group
                    value={outputType}
                    onChange={(e) => setOutputType(e.target.value)}
                  >
                    <Space>
                      <Radio value="screen">
                        <Space size="small">
                          <DesktopOutlined className="text-green-600" />
                          <span className="text-slate-700">Screen</span>
                        </Space>
                      </Radio>
                      <Radio value="printer">
                        <Space size="small">
                          <PrinterOutlined className="text-purple-600" />
                          <span className="text-slate-700">Printer</span>
                        </Space>
                      </Radio>
                    </Space>
                  </Radio.Group>
                </div>
              </Col>
            </Row>
          </div>
        </Card>
        )}

        {/* Main Content Area */}
        <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '400px' } }}>
          {reportData.length > 0 ? (
            <Table
              columns={columns}
              dataSource={reportData}
              size="small"
              bordered
              pagination={isPrinting ? false : { pageSize: 20 }}
              footer={(data) => {
                const total = data.reduce((sum, item) => sum + item.currentBalance, 0);
                return (
                  <div className="flex justify-between font-bold">
                    <span>Total Members: {data.length}</span>
                    <span>Total Balance: ₹{total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                );
              }}
            />
          ) : (
            <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
              <div className="text-center space-y-3">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <WalletOutlined className="text-xl text-green-600" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-700">
                    Member Balance Report Content
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Enter account number range above to generate the member balance report.
                  </p>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Print Only Footer */}
        <div className="print-footer">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '80px' }}>
            <div style={{ width: '25%', textAlign: 'center' }}>
              <div style={{ borderBottom: '1px solid #64748b', marginBottom: '8px' }}></div>
              <strong>Checked By</strong>
            </div>
            <div style={{ width: '25%', textAlign: 'center' }}>
              <div style={{ borderBottom: '1px solid #64748b', marginBottom: '8px' }}></div>
              <strong>Accountant</strong>
            </div>
            <div style={{ width: '25%', textAlign: 'center' }}>
              <div style={{ borderBottom: '1px solid #64748b', marginBottom: '8px' }}></div>
              <strong>Manager</strong>
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: '48px', fontSize: '10px', color: '#64748b' }}>
            Internal Document - EMP ESPAT EMPLOYEES CO-OP CREDIT SOCIETY LTD.
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountBalance;
