import React, { useState, useEffect } from 'react';
import { Card, Typography, Row, Col, Input, Radio, Space, Button, Table, message, Tag } from 'antd';
import { TeamOutlined, PrinterOutlined, DesktopOutlined, SearchOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { apiService } from '../../../../../services/api';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;

interface SuretyItem {
  key: string;
  mbno: string;
  memberName: string;
  loanNo: string;
  loanType: string;
  loanAmount: number;
  suretyMbno: string;
  suretyName: string;
  outstandingBalance: number;
}

const SuretyRegisterReport: React.FC = () => {
  const [memberFrom, setMemberFrom] = useState<string>('');
  const [memberTo, setMemberTo] = useState<string>('');
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState<boolean>(false);
  const [reportData, setReportData] = useState<SuretyItem[]>([]);

  useEffect(() => {
    const handleMemberSelected = (_event: any, memberData: any) => {
      // For Surety Register, we might want to fill From or To. 
      // Defaulting to From if empty, else To.
      if (memberData && memberData.memberNo) {
        if (!memberFrom) setMemberFrom(memberData.memberNo);
        else setMemberTo(memberData.memberNo);
      }
    };
    if (window.electronAPI?.ipcRenderer) {
      window.electronAPI.ipcRenderer.on('member-selected', handleMemberSelected);
    }
    return () => {
      window.electronAPI?.ipcRenderer?.removeAllListeners('member-selected');
    };
  }, [memberFrom]);

  const handleMemberLookup = () => {
    window.electronAPI?.openNewWindow?.('/common/member-lookup');
  };

  const handleGenerate = async () => {
    if (!memberFrom || !memberTo) {
      message.warning('Please enter Member From and To range');
      return;
    }
    setLoading(true);
    setReportData([]);
    try {
      const response = await apiService.getSuretyRegister({ memberFrom, memberTo });
      const data = (response as any).data || response;
      setReportData(data || []);

      if (data && data.length > 0) {
        message.success(`Found ${data.length} surety records`);
      } else {
        message.info('No surety records found for this range');
      }
    } catch (error) {
      console.error('Surety Register Error:', error);
      message.error('Failed to generate register. Please check if loan_surety table exists.');
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnsType<SuretyItem> = [
    { title: 'MB No', dataIndex: 'mbno', key: 'mbno', width: 80 },
    { title: 'Borrower Name', dataIndex: 'memberName', key: 'memberName' },
    { title: 'Loan No', dataIndex: 'loanNo', key: 'loanNo', width: 100 },
    { title: 'Loan Type', dataIndex: 'loanType', key: 'loanType' },
    {
      title: 'Loan Amt',
      dataIndex: 'loanAmount',
      key: 'loanAmount',
      align: 'right',
      render: (val) => val?.toLocaleString('en-IN', { minimumFractionDigits: 2 })
    },
    { title: 'Surety MB No', dataIndex: 'suretyMbno', key: 'suretyMbno', width: 100 },
    { title: 'Surety Name', dataIndex: 'suretyName', key: 'suretyName' },
    {
      title: 'Balance',
      dataIndex: 'outstandingBalance',
      key: 'outstandingBalance',
      align: 'right',
      render: (val) => <Text strong className="text-blue-700">₹ {val?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Text>
    }
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-7xl mx-auto w-full">
        <Title level={4} style={{ marginBottom: 16 }}>10. Surety Register</Title>

        {/* Control Panel */}
        <Card className="mb-3 shadow-sm border-0">
          <div className="space-y-3">
            <Row gutter={[16, 16]} align="bottom">
              <Col xs={24} md={5}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Member From <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={memberFrom}
                    onChange={(e) => setMemberFrom(e.target.value)}
                    placeholder="Enter Start MB No"
                    suffix={<SearchOutlined className="cursor-pointer text-blue-500" onClick={handleMemberLookup} />}
                    onKeyDown={(e) => e.key === 'F2' && handleMemberLookup()}
                  />
                </div>
              </Col>

              <Col xs={24} md={5}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Member To <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={memberTo}
                    onChange={(e) => setMemberTo(e.target.value)}
                    placeholder="Enter End MB No"
                    suffix={<SearchOutlined className="cursor-pointer text-blue-500" onClick={handleMemberLookup} />}
                    onKeyDown={(e) => e.key === 'F2' && handleMemberLookup()}
                  />
                </div>
              </Col>

              <Col xs={24} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">Output Type</label>
                  <Radio.Group value={outputType} onChange={(e) => setOutputType(e.target.value)}>
                    <Space>
                      <Radio value="screen"><DesktopOutlined className="text-blue-600" /> Screen</Radio>
                      <Radio value="printer"><PrinterOutlined className="text-green-600" /> Printer</Radio>
                    </Space>
                  </Radio.Group>
                </div>
              </Col>

              <Col xs={24} md={8}>
                <div className="flex justify-end">
                  <Button
                    type="primary"
                    size="large"
                    icon={<SearchOutlined />}
                    onClick={handleGenerate}
                    loading={loading}
                    className="bg-blue-600 h-10 px-8"
                  >
                    Generate Surety Register
                  </Button>
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {/* Report Content */}
        {reportData.length > 0 ? (
          <Card className="shadow-lg border-0 rounded-xl overflow-hidden" styles={{ body: { padding: 0 } }}>
            <div className="px-6 py-4 bg-white border-b flex justify-between items-center">
              <Space size="large">
                <div className="flex flex-col">
                  <Text type="secondary" className="text-xs uppercase font-semibold">Member Range</Text>
                  <Text className="text-sm font-bold">{memberFrom} TO {memberTo}</Text>
                </div>
                <Tag color="blue" icon={<InfoCircleOutlined />}>SURETY AUDIT MODE</Tag>
              </Space>
              <div className="text-right">
                <Text type="secondary" className="text-xs uppercase font-semibold">Total Records</Text>
                <div className="text-lg font-bold">{reportData.length}</div>
              </div>
            </div>

            <Table
              columns={columns}
              dataSource={reportData}
              pagination={false}
              size="middle"
              bordered
              className="surety-register-table"
            />
          </Card>
        ) : !loading && (
          <div className="py-24 text-center bg-white rounded-xl shadow-sm border-2 border-dashed border-slate-200">
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <TeamOutlined style={{ fontSize: 36 }} className="text-blue-400" />
            </div>
            <Title level={5} className="text-slate-600 uppercase tracking-widest">Surety Register Preview</Title>
            <Text className="text-slate-400 max-w-sm mx-auto block px-4 italic">
              Select the member range to audit surety liabilities. Borrowers and their respective sureties will be listed here.
            </Text>
          </div>
        )}
      </div>
    </div>
  );
};

export default SuretyRegisterReport;
