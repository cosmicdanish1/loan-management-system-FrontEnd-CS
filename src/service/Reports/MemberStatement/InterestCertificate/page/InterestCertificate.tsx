import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Input, Button, Typography, Space, DatePicker, Table, Radio, Divider, Tag } from 'antd';
import { SearchOutlined, PrinterOutlined, PercentageOutlined, DesktopOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';

const { Title, Text } = Typography;

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

const InterestCertificate: React.FC = () => {
  const [memberNumber, setMemberNumber] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs().startOf('year'));
  const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs().endOf('year'));
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const handleMemberSelected = (_event: any, memberData: any) => {
      if (memberData && memberData.memberNo) {
        setMemberNumber(memberData.memberNo);
        if (memberData.name) setMemberName(memberData.name);
      }
    };
    if (window.electronAPI?.ipcRenderer) {
      window.electronAPI.ipcRenderer.on('member-selected', handleMemberSelected);
    }
    return () => {
      window.electronAPI?.ipcRenderer?.removeAllListeners('member-selected');
    };
  }, []);

  const handleMemberLookup = () => {
    window.electronAPI?.openNewWindow?.('/common/member-lookup');
  };

  const fetchCertificate = async () => {
    if (!memberNumber) {
      await showDialog('warning', 'Validation', 'Please enter member number');
      return;
    }
    setLoading(true);
    try {
      const response = await apiService.getInterestCertificate({
        memberNo: memberNumber,
        fromDate: fromDate.format('YYYY-MM-DD'),
        toDate: toDate.format('YYYY-MM-DD')
      });
      const responseData = (response as any).data || response;
      setData(responseData);
      if (responseData.memberName) setMemberName(responseData.memberName);
      await showDialog('info', 'Success', 'Interest calculations retrieved');
    } catch (error) {
      await showDialog('error', 'Error', 'Failed to fetch interest data');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { title: 'Head Code', dataIndex: 'headCode', key: 'headCode', width: 120 },
    { title: 'Account Name', dataIndex: 'headName', key: 'headName' },
    {
      title: 'Total Interest Paid',
      dataIndex: 'totalInterest',
      key: 'totalInterest',
      align: 'right' as const,
      render: (val: number) => <Text strong className="text-blue-700">₹ {val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Text>
    }
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-6xl mx-auto w-full">
        <Title level={4} style={{ marginBottom: 16 }}>Interest Certificate</Title>

        {/* Control Panel */}
        <Card className="mb-3 shadow-sm border-0">
          <div className="space-y-3">
            <Row gutter={[16, 16]} align="bottom">
              <Col xs={24} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Member Number <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={memberNumber}
                    onChange={(e) => setMemberNumber(e.target.value)}
                    placeholder="Enter MB No"
                    suffix={<SearchOutlined className="cursor-pointer text-blue-500" onClick={handleMemberLookup} />}
                    onKeyDown={(e) => e.key === 'F2' && handleMemberLookup()}
                  />
                </div>
              </Col>

              <Col xs={24} md={10}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">Member Name</label>
                  <Input value={memberName} readOnly placeholder="Member name" className="bg-slate-50 cursor-not-allowed" />
                </div>
              </Col>

              <Col xs={24} md={8}>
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
            </Row>

            <Row gutter={[16, 16]} align="bottom">
              <Col xs={12} md={6}>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">From Date</label>
                  <DatePicker
                    value={fromDate}
                    onChange={(date) => date && setFromDate(date)}
                    className="w-full"
                    format="DD-MMM-YYYY"
                  />
                </div>
              </Col>

              <Col xs={12} md={6}>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">To Date</label>
                  <DatePicker
                    value={toDate}
                    onChange={(date) => date && setToDate(date)}
                    className="w-full"
                    format="DD-MMM-YYYY"
                  />
                </div>
              </Col>

              <Col xs={24} md={12}>
                <div className="flex justify-end">
                  <Button
                    type="primary"
                    size="large"
                    icon={<SearchOutlined />}
                    onClick={fetchCertificate}
                    loading={loading}
                    className="bg-blue-600 h-10 px-8"
                  >
                    Generate Interest Certificate
                  </Button>
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {data ? (
          <Card className="shadow-lg border-0 rounded-xl overflow-hidden print-area" styles={{ body: { padding: '40px' } }}>
            <div className="text-center mb-10">
              <SafetyCertificateOutlined className="text-6xl text-blue-700 mb-3" />
              <Title level={2} style={{ margin: 0, textTransform: 'uppercase', letterSpacing: '2px', color: '#1a365d' }}>Interest Paid Certificate</Title>
              <Text type="secondary" className="italic text-lg">To Whomsoever It May Concern</Text>
            </div>

            <Divider className="my-8" />

            <div className="mb-8 p-6 bg-slate-50 rounded-lg border border-slate-100">
              <Text className="text-lg leading-relaxed text-slate-800">
                This is to certify that <b>{data.memberName}</b> (Member No: <b>{data.memberNo}</b>), residing at <i>{data.address || 'N/A'}</i>, has paid the following interest on their account(s) during the financial period from <b>{dayjs(data.period.fromDate).format('DD-MMM-YYYY')}</b> to <b>{dayjs(data.period.toDate).format('DD-MMM-YYYY')}</b>.
              </Text>
            </div>

            <Table
              dataSource={data.interests}
              columns={columns}
              pagination={false}
              bordered
              rowKey="headCode"
              footer={() => (
                <div className="text-right px-6 py-4 bg-blue-50">
                  <Text strong className="mr-8 text-lg">GRAND TOTAL INTEREST PAID:</Text>
                  <Text strong className="text-2xl text-blue-700">
                    ₹ {data.interests.reduce((sum: number, item: any) => sum + item.totalInterest, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </Text>
                </div>
              )}
            />

            <div className="mt-20 flex justify-between items-end">
              <div className="text-sm text-slate-400">
                <p className="mb-1">Issued officially by the Computerized System</p>
                <p className="mb-0">Date: {dayjs().format('DD-MMM-YYYY HH:mm')}</p>
                <Tag className="mt-2">REF: IC-{data.memberNo}-{dayjs().format('YYYYMMDD')}</Tag>
              </div>
              <div className="text-center border-t-2 border-slate-300 pt-3 w-64">
                <Text strong className="text-sm uppercase block tracking-wider">Authorized Officer</Text>
                <Text type="secondary" className="text-xs uppercase">Society Signature & Seal</Text>
              </div>
            </div>

            <div className="text-center mt-12 no-print">
              <Button
                icon={<PrinterOutlined />}
                type="primary"
                size="large"
                onClick={() => window.print()}
                className="rounded-full px-12 bg-green-600 hover:bg-green-700 h-12 shadow-lg"
              >
                Print Official Certificate
              </Button>
            </div>
          </Card>
        ) : !loading && (
          <div className="py-24 text-center bg-white rounded-xl shadow-sm border-2 border-dashed border-slate-200">
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <PercentageOutlined style={{ fontSize: 32 }} className="text-blue-400" />
            </div>
            <Title level={5} className="text-slate-600">No Certificate Generated</Title>
            <Text className="text-slate-400 max-w-sm mx-auto block px-4">
              Enter a member number and select the assessment period to generate the formal interest statement.
            </Text>
          </div>
        )}
      </div>
    </div>
  );
};

export default InterestCertificate;
