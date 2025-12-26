import React, { useState } from 'react';
import { Card, Row, Col, Input, Button, Table, message, DatePicker } from 'antd';
import { PrinterOutlined, FileTextOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';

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

  const handleSearch = async () => {
    if (!memberFrom || !memberTo) {
      message.error('Please enter both Member From and Member To');
      return;
    }

    setLoading(true);
    try {
      const formattedDate = warrantDate.format('YYYY-MM-DD');
      const response = await apiService.getShareWarrant(memberFrom, memberTo, formattedDate);

      if (response.success && Array.isArray(response.data)) {
        setTableData(response.data);
        message.success(`Found ${response.data.length} share warrant records`);
      } else if (Array.isArray(response)) {
        setTableData(response);
        message.success(`Found ${response.length} share warrant records`);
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

  const handlePrint = () => {
    if (tableData.length === 0) {
      message.warning('No data to print');
      return;
    }
    window.print();
    message.success('Print dialog opened');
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
      title: 'Member No',
      dataIndex: 'mbno',
      key: 'mbno',
      width: 120
    },
    {
      title: 'Member Name',
      dataIndex: 'memberName',
      key: 'memberName',
      width: 200
    },
    {
      title: 'PF No',
      dataIndex: 'pfno',
      key: 'pfno',
      width: 100
    },
    {
      title: 'Office No',
      dataIndex: 'officeno',
      key: 'officeno',
      width: 100
    },
    {
      title: 'Share Amount',
      dataIndex: 'shareAmount',
      key: 'shareAmount',
      width: 130,
      align: 'right'
    },
    {
      title: 'Warrant Date',
      dataIndex: 'warrantDate',
      key: 'warrantDate',
      width: 120,
      align: 'center'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            <FileTextOutlined className="text-blue-600" />
            Share Warrant Printing
          </h1>
          <p className="text-slate-600 mt-2">Generate and print share warrants for members</p>
        </div>

        {/* Search Card */}
        <Card className="mb-6 shadow-lg rounded-2xl border-0">
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={6}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Member From
                </label>
                <Input
                  value={memberFrom}
                  onChange={(e) => setMemberFrom(e.target.value)}
                  placeholder="Enter member from"
                  size="large"
                />
              </div>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Member To
                </label>
                <Input
                  value={memberTo}
                  onChange={(e) => setMemberTo(e.target.value)}
                  placeholder="Enter member to"
                  size="large"
                />
              </div>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Warrant Date
                </label>
                <DatePicker
                  value={warrantDate}
                  onChange={(date) => date && setWarrantDate(date)}
                  format="DD/MM/YYYY"
                  className="w-full"
                  size="large"
                />
              </div>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  &nbsp;
                </label>
                <Button
                  type="primary"
                  size="large"
                  onClick={handleSearch}
                  loading={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  icon={<FileTextOutlined />}
                >
                  Generate Warrants
                </Button>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Results Card */}
        <Card
          className="shadow-lg rounded-2xl border-0"
          title={
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold">Share Warrant Records</span>
              {tableData.length > 0 && (
                <Button
                  type="primary"
                  icon={<PrinterOutlined />}
                  onClick={handlePrint}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Print All Warrants
                </Button>
              )}
            </div>
          }
        >
          <Table
            columns={columns}
            dataSource={tableData}
            pagination={{ pageSize: 20 }}
            scroll={{ x: 800 }}
            size="small"
            loading={loading}
            locale={{
              emptyText: (
                <div className="py-12 text-center">
                  <FileTextOutlined className="text-6xl text-slate-300 mb-4" />
                  <p className="text-slate-500 text-lg">No share warrant data available</p>
                  <p className="text-slate-400 text-sm">Enter member range and generate warrants</p>
                </div>
              ),
            }}
          />
        </Card>
      </div>
    </div>
  );
};

export default ShareWarrantPrinting;
