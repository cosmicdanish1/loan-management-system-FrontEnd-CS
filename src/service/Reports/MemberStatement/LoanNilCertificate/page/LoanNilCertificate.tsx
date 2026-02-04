import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Input, Button, Typography, Space, message, Radio, Divider, Result, Table, Tag } from 'antd';
import { SearchOutlined, PrinterOutlined, IdcardOutlined, CheckCircleOutlined, InfoCircleOutlined, FileProtectOutlined, DesktopOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';

const { Title, Text } = Typography;

const LoanNilCertificate: React.FC = () => {
  const [memberNumber, setMemberNumber] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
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
      message.warning('Please enter member number');
      return;
    }
    setLoading(true);
    setData(null);
    try {
      const response = await apiService.getLoanNilCertificate(memberNumber);
      const responseData = (response as any).data || response;
      setData(responseData);
      if (responseData.memberName) setMemberName(responseData.memberName);
    } catch (error) {
      message.error('Failed to verify loan status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-6xl mx-auto w-full">
        <Title level={4} style={{ marginBottom: 16 }}>Loan Nil Certificate (NOC)</Title>

        {/* Control Panel - Consistent with other modules */}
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
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') fetchCertificate();
                      if (e.key === 'F2') handleMemberLookup();
                    }}
                  />
                </div>
              </Col>

              <Col xs={24} md={10}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">Member Name</label>
                  <Input value={memberName} readOnly placeholder="Member name will appear here" className="bg-slate-50 cursor-not-allowed" />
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
              <Col xs={24}>
                <div className="flex justify-end">
                  <Button
                    type="primary"
                    size="large"
                    icon={<SearchOutlined />}
                    onClick={fetchCertificate}
                    loading={loading}
                    className="bg-blue-600 h-10 px-12"
                  >
                    Check Status & Generate NOC
                  </Button>
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {/* Dynamic Content Region */}
        {data ? (
          <Card className="shadow-2xl rounded-xl border-t-8 border-slate-800 mb-6 overflow-hidden print-area" styles={{ body: { padding: '60px' } }}>
            {data.isNil ? (
              <div className="animate-in fade-in zoom-in-95 duration-500">
                <Result
                  icon={<CheckCircleOutlined className="text-emerald-500 text-7xl" />}
                  title={<Title level={1} className="uppercase tracking-widest text-[#1e293b] font-black" style={{ fontSize: '2.5rem' }}>Clearance Certificate</Title>}
                  subTitle={<Text className="text-xl text-slate-500">Official No-Dues Verification</Text>}
                />

                <Divider className="my-10" />

                <div className="space-y-8 text-xl leading-relaxed text-slate-800 text-center max-w-3xl mx-auto">
                  <p>This is to certify that <b>{data.memberName}</b> (Member No: <b>{data.memberNo}</b>),
                    who has been associated with the society since <b>{data.joiningDate ? dayjs(data.joiningDate).format('DD MMMM YYYY') : '[N/A]'}</b>,
                    has <b>NO OUTSTANDING DUES</b> towards any loan, advance, or facility accounts with this institution as of <b>{dayjs().format('DD-MMM-YYYY')}</b>.</p>

                  <p>The member's repayment record is clear, and all previous liabilities have been satisfactorily discharged.</p>
                </div>

                <div className="mt-24 flex justify-between items-end">
                  <div className="text-left">
                    <div className="bg-emerald-50 border-2 border-emerald-500 rounded-xl p-4 px-6 mb-3 shadow-sm inline-block">
                      <Text className="text-emerald-800 font-black block text-xs uppercase tracking-widest mb-1">Electronic Verification</Text>
                      <Text className="text-emerald-600 font-bold text-lg uppercase">NIL BALANCE VERIFIED</Text>
                    </div>
                    <p className="text-xs text-slate-400 font-mono tracking-tighter">CERT-UID: {dayjs().valueOf()}-{data.memberNo}</p>
                  </div>
                  <div className="text-center w-64">
                    <div className="h-0.5 bg-slate-400 mb-4"></div>
                    <Text strong className="text-sm uppercase block tracking-widest">Authorized Signatory</Text>
                    <Text className="text-xs text-slate-400 uppercase font-semibold">Society Administrative Office</Text>
                  </div>
                </div>

                <div className="text-center mt-16 no-print">
                  <Button
                    type="primary"
                    size="large"
                    icon={<PrinterOutlined />}
                    onClick={() => window.print()}
                    className="bg-slate-900 h-12 px-16 rounded-full border-0 text-lg font-bold shadow-xl"
                  >
                    PRINT OFFICIAL NOC
                  </Button>
                </div>
              </div>
            ) : (
              <div className="animate-in slide-in-from-bottom-8 duration-500">
                <Result
                  status="warning"
                  title={<span style={{ fontSize: '2rem', fontWeight: 900 }} className="text-orange-600">UNCLEARED BALANCES FOUND</span>}
                  subTitle={<span className="text-lg">Generation blocked: Member has active liabilities that must be cleared for Nil Certificate issuance.</span>}
                />

                <Card title={<Space className="text-lg font-bold"><InfoCircleOutlined className="text-orange-600" /> Current Outstanding Liability</Space>} className="bg-orange-50/50 border-orange-200 mt-6 shadow-sm">
                  <Table
                    dataSource={data.outstandingLoans}
                    pagination={false}
                    size="middle"
                    bordered
                    rowKey="headCode"
                    columns={[
                      { title: 'Loan Category / Account Name', dataIndex: 'headName', key: 'headName', className: 'font-bold' },
                      { title: 'A/C Code', dataIndex: 'headCode', key: 'headCode', width: 140, align: 'center' },
                      {
                        title: 'Closing Balance',
                        dataIndex: 'balance',
                        align: 'right',
                        width: 200,
                        render: (v) => <Text strong className="text-xl text-red-600">₹ {v.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Text>
                      }
                    ]}
                    footer={() => (
                      <div className="bg-white p-4 border-t flex justify-between items-center">
                        <Text strong className="text-lg">AGGREGATE DUES PAYABLE:</Text>
                        <Text strong className="text-2xl text-red-600">₹ {data.outstandingLoans.reduce((s: any, i: any) => s + i.balance, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Text>
                      </div>
                    )}
                  />
                </Card>

                <div className="mt-10 text-center">
                  <Button size="large" onClick={() => fetchCertificate()} type="dashed" className="h-12 px-10 border-orange-400 text-orange-600 font-bold hover:bg-orange-50">
                    RE-SCAN RECORDS
                  </Button>
                </div>
              </div>
            )}
          </Card>
        ) : !loading && (
          <div className="py-24 text-center bg-white rounded-xl shadow-sm border-2 border-dashed border-slate-200">
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <FileProtectOutlined style={{ fontSize: 36 }} className="text-emerald-400" />
            </div>
            <Title level={5} className="text-slate-600 uppercase tracking-widest">Awaiting Verification</Title>
            <Text className="text-slate-400 max-w-sm mx-auto block px-4 italic">
              Search member above to initiate automatic loan auditing and NOC generation.
            </Text>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoanNilCertificate;
