import React, { useState } from 'react';
import { Card, Row, Col, Input, Button, Table, message, DatePicker, Modal, Space, Typography, Divider } from 'antd';
import { PrinterOutlined, FileTextOutlined, SearchOutlined, UserOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';

const { Text, Title } = Typography;

interface ShareWarrantItem {
  key: string;
  srno: string;
  mbno: string;
  memberName: string;
  shareAmount: string;
  officeno: string;
  pfno: string;
  warrantDate: string;
}

const ShareWarrantPrinting: React.FC = () => {
  const [memberFrom, setMemberFrom] = useState<string>('');
  const [memberTo, setMemberTo] = useState<string>('');
  const [warrantDate, setWarrantDate] = useState(dayjs());
  const [tableData, setTableData] = useState<ShareWarrantItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [showLookup, setShowLookup] = useState<boolean>(false);
  const [lookupTarget, setLookupTarget] = useState<'from' | 'to'>('from');
  const [isPrinting, setIsPrinting] = useState<boolean>(false);
  const [societyInfo, setSocietyInfo] = useState({
    name: 'EMP ESPAT EMPLOYEES CO-OP CREDIT SOCIETY LTD.',
    address: 'Sector 27A, Nigdi, Pradhikaran, Pune - 411044'
  });

  const handleSearch = async () => {
    if (!memberFrom || !memberTo) {
      message.error('Please enter both Member From and Member To');
      return;
    }

    setLoading(true);
    try {
      const formattedDate = warrantDate.format('YYYY-MM-DD');
      const response = await apiService.getShareWarrant(memberFrom, memberTo, formattedDate);

      if (response.success && response.data) {
        const data = Array.isArray(response.data) ? response.data :
          (response.data.reportData || []);
        setTableData(data);

        if (response.data.societyName) {
          setSocietyInfo({
            name: response.data.societyName,
            address: response.data.societyAddress || societyInfo.address
          });
        }

        message.success(`Found ${data.length} share warrant records`);
      } else {
        setTableData([]);
        message.info('No share warrant data found for this range');
      }
    } catch (error) {
      console.error('Error fetching share warrant data:', error);
      message.error('Failed to fetch share warrant data');
      setTableData([]);
    } finally {
      setLoading(false);
    }
  };

  const openLookup = (target: 'from' | 'to') => {
    setLookupTarget(target);
    setShowLookup(true);
  };

  const handleMemberSelect = (member: any) => {
    if (lookupTarget === 'from') {
      setMemberFrom(member.memberNo);
    } else {
      setMemberTo(member.memberNo);
    }
    setShowLookup(false);
  };

  const handlePrint = () => {
    if (tableData.length === 0) {
      message.warning('No data to print');
      return;
    }
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 100);
  };

  const columns: ColumnsType<ShareWarrantItem> = [
    {
      title: 'Sr. No',
      dataIndex: 'srno',
      key: 'srno',
      width: 80,
      align: 'center'
    },
    {
      title: 'M.No.',
      dataIndex: 'mbno',
      key: 'mbno',
      width: 100,
      align: 'center',
      render: (text) => <Text strong>{text}</Text>
    },
    {
      title: 'Member Name',
      dataIndex: 'memberName',
      key: 'memberName',
      render: (text) => <Text>{text}</Text>
    },
    {
      title: 'PF No',
      dataIndex: 'pfno',
      key: 'pfno',
      width: 100,
      align: 'center'
    },
    {
      title: 'Office',
      dataIndex: 'officeno',
      key: 'officeno',
      width: 100,
      align: 'center'
    },
    {
      title: 'Amount',
      dataIndex: 'shareAmount',
      key: 'shareAmount',
      width: 130,
      align: 'right',
      render: (text) => <Text strong className="text-emerald-700">{text}</Text>
    },
    {
      title: 'Date',
      dataIndex: 'warrantDate',
      key: 'warrantDate',
      width: 110,
      align: 'center'
    }
  ];

  return (
    <div className={`report-container ${isPrinting ? 'printing-mode' : ''} min-h-screen bg-slate-50 p-4 md:p-6`}>
      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          @page { size: portrait; margin: 10mm; }
          body { background: white !important; }
          .no-print { display: none !important; }
          .printing-mode { padding: 0 !important; background: white !important; }
          .ant-card { border: none !important; box-shadow: none !important; }
          .ant-table-thead > tr > th { background: #f8fafc !important; color: black !important; font-weight: bold !important; border-bottom: 2px solid #e2e8f0 !important; }
          .print-header { display: block !important; margin-bottom: 20px; text-align: center; }
          .print-footer { display: block !important; margin-top: 40px; }
        }
        .print-header { display: none; }
        .print-footer { display: none; }
      `}} />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        {!isPrinting && (
          <div className="flex justify-between items-center mb-6 no-print bg-white p-4 rounded-xl shadow-sm border border-slate-100">
            <Space direction="vertical" size={0}>
              <Title level={3} style={{ margin: 0 }} className="text-slate-800 flex items-center gap-3">
                <FileTextOutlined className="text-blue-600" />
                Share Warrant Printing
              </Title>
              <Text type="secondary">Generate and print share warrants for members</Text>
            </Space>
            <Button
              type="primary"
              icon={<PrinterOutlined />}
              onClick={handlePrint}
              disabled={tableData.length === 0}
              className="bg-emerald-600 hover:bg-emerald-700 border-none shadow-emerald-100 shadow-md h-10 px-6"
            >
              Print Report
            </Button>
          </div>
        )}

        {/* Print Only Header */}
        <div className="print-header">
          <Title level={2} style={{ margin: 0, color: '#0f172a' }}>{societyInfo.name}</Title>
          <Text type="secondary">{societyInfo.address}</Text>
          <Divider style={{ margin: '15px 0' }} />
          <Title level={4}>Share Warrant Printing Report</Title>
          <Row justify="space-between" className="mt-4">
            <Col><Text strong>Range: </Text><Text>{memberFrom} to {memberTo}</Text></Col>
            <Col><Text strong>Warrant Date: </Text><Text>{warrantDate.format('DD/MM/YYYY')}</Text></Col>
            <Col><Text strong>Printed: </Text><Text>{dayjs().format('DD/MM/YYYY HH:mm')}</Text></Col>
          </Row>
        </div>

        {/* Search Card */}
        {!isPrinting && (
          <Card className="mb-6 shadow-sm rounded-2xl border-0 no-print">
            <Row gutter={[24, 24]} align="bottom">
              <Col xs={24} sm={12} md={7}>
                <div className="space-y-2">
                  <Text strong className="text-slate-600 text-xs uppercase tracking-wider">Member From</Text>
                  <Input.Search
                    value={memberFrom}
                    onChange={(e) => setMemberFrom(e.target.value)}
                    onSearch={() => openLookup('from')}
                    enterButton={<SearchOutlined />}
                    placeholder="Search Member From"
                    prefix={<UserOutlined className="text-slate-400" />}
                    size="large"
                    className="rounded-lg overflow-hidden shadow-sm"
                  />
                </div>
              </Col>
              <Col xs={24} sm={12} md={7}>
                <div className="space-y-2">
                  <Text strong className="text-slate-600 text-xs uppercase tracking-wider">Member To</Text>
                  <Input.Search
                    value={memberTo}
                    onChange={(e) => setMemberTo(e.target.value)}
                    onSearch={() => openLookup('to')}
                    enterButton={<SearchOutlined />}
                    placeholder="Search Member To"
                    prefix={<UserOutlined className="text-slate-400" />}
                    size="large"
                    className="rounded-lg overflow-hidden shadow-sm"
                  />
                </div>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <Text strong className="text-slate-600 text-xs uppercase tracking-wider">Warrant Date</Text>
                  <DatePicker
                    value={warrantDate}
                    onChange={(date) => date && setWarrantDate(date)}
                    format="DD/MM/YYYY"
                    className="w-full rounded-lg shadow-sm h-[40px]"
                    size="large"
                  />
                </div>
              </Col>
              <Col xs={24} sm={12} md={4}>
                <Button
                  type="primary"
                  size="large"
                  onClick={handleSearch}
                  loading={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 h-[40px] rounded-lg shadow-blue-100 shadow-md"
                  icon={<SearchOutlined />}
                >
                  Generate
                </Button>
              </Col>
            </Row>
          </Card>
        )}

        {/* Results Card */}
        <Card
          className="shadow-sm border-none overflow-hidden rounded-2xl"
          styles={{ body: { padding: 0 } }}
        >
          <Table
            columns={columns}
            dataSource={tableData}
            pagination={isPrinting ? false : { pageSize: 50, showSizeChanger: true }}
            scroll={isPrinting ? { x: 'max-content' } : { x: 800, y: 'calc(100vh - 450px)' }}
            size={isPrinting ? "small" : "middle"}
            loading={loading}
            rowKey="mbno"
            locale={{
              emptyText: (
                <div className="py-20 text-center">
                  <FileTextOutlined className="text-6xl text-slate-100 mb-4" />
                  <p className="text-slate-400">Search to generate share warrants</p>
                </div>
              ),
            }}
          />
        </Card>

        {/* Print Only Footer */}
        <div className="print-footer">
          <Row justify="space-between" style={{ marginTop: '80px' }}>
            <Col span={6} className="text-center">
              <Divider style={{ borderColor: '#64748b' }} />
              <Text strong>Checked By</Text>
            </Col>
            <Col span={6} className="text-center">
              <Divider style={{ borderColor: '#64748b' }} />
              <Text strong>Accountant</Text>
            </Col>
            <Col span={6} className="text-center">
              <Divider style={{ borderColor: '#64748b' }} />
              <Text strong>Manager</Text>
            </Col>
          </Row>
          <div className="text-center mt-12 text-xs text-slate-400">
            Internal Document - {societyInfo.name}
          </div>
        </div>
      </div>

      <Modal
        title={
          <div className="flex items-center gap-2">
            <UserOutlined className="text-blue-600" />
            <span>Select Member {lookupTarget === 'from' ? 'From' : 'To'}</span>
          </div>
        }
        open={showLookup}
        onCancel={() => setShowLookup(false)}
        footer={null}
        width={800}
        styles={{ body: { padding: 0 } }}
        destroyOnClose
      >
        <MemberLookup
          isModal={true}
          onSelect={handleMemberSelect}
          onClose={() => setShowLookup(false)}
        />
      </Modal>
    </div>
  );
};

export default ShareWarrantPrinting;
