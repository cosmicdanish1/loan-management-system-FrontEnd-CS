import React, { useState, useEffect } from 'react';
import { Card, Typography, Row, Col, Select, DatePicker, Radio, Space, Button, message, Table } from 'antd';
import { FileTextOutlined, PrinterOutlined, SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';

const { Title, Text } = Typography;
const { Option } = Select;

interface WingData {
  wingno: string;
  wname: string;
}

interface DivisionData {
  divNo: number;
  divName: string;
  officeNo: number;
  wingNo: string;
}

interface AnnualStatementData {
  key: string;
  accountNo: string;
  memberNo: string;
  memberName: string;
  opThriftAmount: string;
  curThriftAmount: string;
  opShareAmount: string;
  curShareAmount: string;
  regularLoanBalance: string;
  termLoanBalance: string;
}

const AnnualMemberStatement: React.FC = () => {
  const [wings, setWings] = useState<WingData[]>([]);
  const [divisions, setDivisions] = useState<DivisionData[]>([]);
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [selectedDivision, setSelectedDivision] = useState<string>('');
  const [asOnDate, setAsOnDate] = useState<dayjs.Dayjs>(dayjs());
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState<boolean>(false);
  const [statementData, setStatementData] = useState<AnnualStatementData[]>([]);
  const [societyInfo, setSocietyInfo] = useState({
    name: 'EMP ESPAT EMPLOYEES CO-OP CREDIT SOCIETY LTD.',
    address: 'Sector 27A, Nigdi, Pradhikaran, Pune - 411044'
  });

  // Load wings on component mount
  useEffect(() => {
    loadWings();
  }, []);

  // Load divisions when wing changes
  useEffect(() => {
    if (selectedWing) {
      loadDivisions(selectedWing);
    } else {
      setDivisions([]);
      setSelectedDivision('');
    }
  }, [selectedWing]);

  const loadWings = async () => {
    try {
      const response = await apiService.getWingList();
      if (response.success && Array.isArray(response.data)) {
        setWings(response.data);
      }
    } catch (error) {
      console.error('Error loading wings:', error);
      message.error('Failed to load wings');
    }
  };

  const loadDivisions = async (wingNo: string) => {
    try {
      const response = await apiService.getDivisionList(wingNo);
      if (response.success && Array.isArray(response.data)) {
        setDivisions(response.data);
      }
    } catch (error) {
      console.error('Error loading divisions:', error);
      message.error('Failed to load divisions');
    }
  };

  const handleGenerate = async () => {
    if (!selectedWing || !selectedDivision) {
      message.error('Please select Wing/RO and Branch');
      return;
    }

    setLoading(true);
    try {
      const formattedDate = asOnDate.format('YYYY-MM-DD');
      const response = await apiService.getAnnualMemberStatement(
        selectedWing,
        selectedDivision,
        formattedDate
      );

      if (response.success && response.data) {
        const data = response.data.reportData || (Array.isArray(response.data) ? response.data : []);
        setStatementData(data);

        if (response.data.societyName) {
          setSocietyInfo({
            name: response.data.societyName,
            address: response.data.societyAddress || societyInfo.address
          });
        }

        if (data.length > 0) {
          message.success(`Generated ${data.length} statements`);
          if (outputType === 'printer') {
            setTimeout(() => window.print(), 500);
          }
        } else {
          message.info('No data found for selected criteria');
        }
      } else {
        setStatementData([]);
        message.info('No data found for selected criteria');
      }
    } catch (error) {
      console.error('Error generating statement:', error);
      message.error('Failed to generate annual member statement');
      setStatementData([]);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: string | number) => {
    const val = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(val || 0);
  };

  const columns: ColumnsType<AnnualStatementData> = [
    {
      title: 'Acc No',
      dataIndex: 'accountNo',
      key: 'accountNo',
      width: 100,
      className: 'font-medium'
    },
    {
      title: 'Member No',
      dataIndex: 'memberNo',
      key: 'memberNo',
      width: 100
    },
    {
      title: 'Member Name',
      dataIndex: 'memberName',
      key: 'memberName',
      width: 220,
      ellipsis: true
    },
    {
      title: 'Op. Thrift',
      dataIndex: 'opThriftAmount',
      key: 'opThriftAmount',
      width: 120,
      align: 'right',
      render: (val) => formatCurrency(val)
    },
    {
      title: 'Cur. Thrift',
      dataIndex: 'curThriftAmount',
      key: 'curThriftAmount',
      width: 120,
      align: 'right',
      render: (val) => formatCurrency(val)
    },
    {
      title: 'Op. Share',
      dataIndex: 'opShareAmount',
      key: 'opShareAmount',
      width: 120,
      align: 'right',
      render: (val) => formatCurrency(val)
    },
    {
      title: 'Cur. Share',
      dataIndex: 'curShareAmount',
      key: 'curShareAmount',
      width: 120,
      align: 'right',
      render: (val) => formatCurrency(val)
    },
    {
      title: 'Reg Loan',
      dataIndex: 'regularLoanBalance',
      key: 'regularLoanBalance',
      width: 120,
      align: 'right',
      render: (val) => formatCurrency(val)
    },
    {
      title: 'Term Loan',
      dataIndex: 'termLoanBalance',
      key: 'termLoanBalance',
      width: 120,
      align: 'right',
      render: (val) => formatCurrency(val)
    }
  ];

  return (
    <div className="report-container min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <style>{`
        @media print {
          @page { size: portrait; margin: 10mm; }
          body { background: white !important; }
          .no-print { display: none !important; }
          .report-header { display: block !important; margin-bottom: 20px; text-align: center; }
          .report-footer { display: block !important; margin-top: 40px; }
          .ant-table-thead > tr > th { 
            background: #f8fafc !important; 
            color: black !important; 
            font-weight: bold !important;
            border-bottom: 2px solid #e2e8f0 !important;
          }
          .ant-table { font-size: 10pt !important; }
          .ant-card { border: none !important; box-shadow: none !important; }
          .ant-card-body { padding: 0 !important; }
        }
        .report-header { display: none; }
        .report-footer { display: none; }
        .premium-card {
          border-radius: 12px;
          border: 1px solid rgba(226, 232, 240, 0.8);
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }
      `}</style>

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
              <FileTextOutlined className="text-2xl text-white" />
            </div>
            <div>
              <Title level={3} className="!m-0 text-slate-800">Annual Member Statement</Title>
              <Text className="text-slate-500">Yearly financial summary of member accounts</Text>
            </div>
          </div>
          <Space>
            <Button
              icon={<PrinterOutlined />}
              onClick={() => window.print()}
              disabled={statementData.length === 0}
              className="flex items-center gap-2"
            >
              Print Report
            </Button>
          </Space>
        </div>

        {/* Control Panel */}
        <Card className="premium-card no-print">
          <Row gutter={[24, 24]} align="bottom">
            <Col xs={24} sm={12} lg={5}>
              <div className="space-y-2">
                <Text strong className="text-slate-600 block">Wing/RO</Text>
                <Select
                  value={selectedWing}
                  onChange={setSelectedWing}
                  className="w-full h-10"
                  placeholder="Select Wing/RO"
                  loading={wings.length === 0}
                >
                  {wings.map(wing => (
                    <Option key={wing.wingno} value={wing.wingno}>{wing.wname}</Option>
                  ))}
                </Select>
              </div>
            </Col>

            <Col xs={24} sm={12} lg={5}>
              <div className="space-y-2">
                <Text strong className="text-slate-600 block">Branch</Text>
                <Select
                  value={selectedDivision}
                  onChange={setSelectedDivision}
                  className="w-full h-10"
                  placeholder="Select Branch"
                  disabled={!selectedWing}
                  loading={!!selectedWing && divisions.length === 0}
                >
                  {divisions.map(div => (
                    <Option key={div.officeNo} value={div.officeNo.toString()}>{div.divName}</Option>
                  ))}
                </Select>
              </div>
            </Col>

            <Col xs={24} sm={12} lg={5}>
              <div className="space-y-2">
                <Text strong className="text-slate-600 block">As On Date</Text>
                <DatePicker
                  value={asOnDate}
                  onChange={(date) => date && setAsOnDate(date)}
                  className="w-full h-10"
                  format="DD-MMM-YYYY"
                />
              </div>
            </Col>

            <Col xs={24} sm={12} lg={5}>
              <div className="space-y-2">
                <Text strong className="text-slate-600 block">Output Type</Text>
                <Radio.Group
                  value={outputType}
                  onChange={(e) => setOutputType(e.target.value)}
                  className="mt-2"
                >
                  <Space direction="horizontal">
                    <Radio value="screen">Screen</Radio>
                    <Radio value="printer">Printer</Radio>
                  </Space>
                </Radio.Group>
              </div>
            </Col>

            <Col xs={24} sm={12} lg={4}>
              <Button
                type="primary"
                onClick={handleGenerate}
                loading={loading}
                className="w-full h-10 bg-blue-600 hover:bg-blue-700 flex items-center justify-center gap-2"
                icon={<SearchOutlined />}
              >
                Generate
              </Button>
            </Col>
          </Row>
        </Card>

        {/* Report Content */}
        <div className="printing-mode">
          {/* Print Header */}
          <div className="report-header text-center space-y-1 mb-8">
            <Title level={2} className="!m-0 text-blue-800">{societyInfo.name}</Title>
            <Text className="text-slate-600 block">{societyInfo.address}</Text>
            <div className="h-px bg-slate-300 w-full my-4" />
            <Title level={3} className="!m-0 uppercase" style={{ fontSize: '16pt' }}>Annual Member Statement</Title>
            <Text className="block font-semibold">As On Date: {asOnDate.format('DD-MMM-YYYY')}</Text>
          </div>

          <Card className="premium-card overflow-hidden">
            {statementData.length > 0 ? (
              <Table
                columns={columns}
                dataSource={statementData}
                pagination={outputType === 'screen' ? { pageSize: 20, showSizeChanger: true } : false}
                scroll={{ x: 1100 }}
                size="middle"
                loading={loading}
                className="custom-table"
                rowClassName={(_record, index) => index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}
              />
            ) : (
              <div className="py-24 text-center space-y-4 no-print">
                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto">
                  <FileTextOutlined className="text-3xl text-blue-400" />
                </div>
                <div className="space-y-1">
                  <Title level={4} className="text-slate-700">No Data to Display</Title>
                  <Text className="text-slate-500">Select filters and click Generate to see the statement</Text>
                </div>
              </div>
            )}
          </Card>

          {/* Print Footer */}
          <div className="report-footer mt-12">
            <Row justify="space-between" align="bottom" gutter={48}>
              <Col span={8} className="text-center">
                <div className="border-t border-slate-400 pt-2">
                  <Text strong>Prepared By</Text>
                </div>
              </Col>
              <Col span={8} className="text-center">
                <div className="border-t border-slate-400 pt-2">
                  <Text strong>Checked By</Text>
                </div>
              </Col>
              <Col span={8} className="text-center">
                <div className="border-t border-slate-400 pt-2">
                  <Text strong>Authorized Signatory</Text>
                </div>
              </Col>
            </Row>
            <div className="mt-8 text-center text-xs text-slate-400">
              Printed on {dayjs().format('DD-MMM-YYYY HH:mm:ss')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnnualMemberStatement;
