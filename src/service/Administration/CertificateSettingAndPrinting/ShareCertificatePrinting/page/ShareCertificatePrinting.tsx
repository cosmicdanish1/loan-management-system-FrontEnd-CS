import React, { useState } from 'react';
import { Card, Input, DatePicker, Button, Row, Col, Typography, Space } from 'antd';
import { 
  PrinterOutlined, 
  UserOutlined, 
  CalendarOutlined, 
  DollarOutlined,
  FileTextOutlined,
  ClearOutlined,
  CloseOutlined,
  ShareAltOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

interface ShareCertificateForm {
  memberNo: string;
  transactionDate: string;
  certificateDate: string;
  shareAmount: number;
  shareValue: number;
  noOfShares: number;
  certificateNo: string;
  distFromNo: string;
  distUptoNo: string;
}

const ShareCertificatePrinting: React.FC = () => {
  const [form, setForm] = useState<ShareCertificateForm>({
    memberNo: '',
    transactionDate: '',
    certificateDate: '',
    shareAmount: 0,
    shareValue: 0,
    noOfShares: 0,
    certificateNo: '',
    distFromNo: '',
    distUptoNo: ''
  });

  const updateField = (field: keyof ShareCertificateForm, value: string | number) => {
    setForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePrint = () => {
    console.log('Printing share certificate:', form);
    window.print();
  };

  const handleCancel = () => {
    setForm({
      memberNo: '',
      transactionDate: '',
      certificateDate: '',
      shareAmount: 0,
      shareValue: 0,
      noOfShares: 0,
      certificateNo: '',
      distFromNo: '',
      distUptoNo: ''
    });
  };

  const handleExit = () => {
    console.log('Exiting share certificate printing');
    // Add exit logic here
  };

  return (
    <div className="h-screen bg-white flex flex-col overflow-auto">
      <div className="max-w-6xl mx-auto w-full flex flex-col h-full">
        <Card
          className="shadow-lg border-0 rounded overflow-hidden flex-1 flex flex-col"
          styles={{ body: { padding: 0, display: 'flex', flexDirection: 'column', flex: 1 } }}
        >
          {/* Content Area */}
          <div className="bg-white p-3 flex-1 overflow-auto">
            {/* Form Section */}
            <Card 
              className="mb-3 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '6px',
                background: '#f8fafc'
              }}
              styles={{ body: { padding: '12px' } }}
            >
              <div className="mb-3">
                <Text className="text-pink-600 font-semibold text-base">Certificate Details</Text>
              </div>
              
              <Row gutter={[16, 12]}>
                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                      <UserOutlined className="text-pink-600" />
                      Member No.
                    </Text>
                    <Input
                      value={form.memberNo}
                      onChange={(e) => updateField('memberNo', e.target.value)}
                      placeholder="Enter member number"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                      <CalendarOutlined className="text-pink-600" />
                      Transaction Date
                    </Text>
                    <DatePicker
                      value={form.transactionDate ? dayjs(form.transactionDate) : null}
                      onChange={(date) => updateField('transactionDate', date ? date.format('YYYY-MM-DD') : '')}
                      placeholder="Select transaction date"
                      className="w-full"
                      size="large"
                      style={{ borderRadius: '6px' }}
                      format="DD-MMM-YYYY"
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                      <CalendarOutlined className="text-pink-600" />
                      Certificate Date
                    </Text>
                    <DatePicker
                      value={form.certificateDate ? dayjs(form.certificateDate) : null}
                      onChange={(date) => updateField('certificateDate', date ? date.format('YYYY-MM-DD') : '')}
                      placeholder="Select certificate date"
                      className="w-full"
                      size="large"
                      style={{ borderRadius: '6px' }}
                      format="DD-MMM-YYYY"
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                      <DollarOutlined className="text-pink-600" />
                      Share Amount
                    </Text>
                    <Input
                      type="number"
                      value={form.shareAmount}
                      onChange={(e) => updateField('shareAmount', parseFloat(e.target.value) || 0)}
                      placeholder="Enter share amount"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">Share Value</Text>
                    <Input
                      type="number"
                      value={form.shareValue}
                      onChange={(e) => updateField('shareValue', parseFloat(e.target.value) || 0)}
                      placeholder="Enter share value"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">No of Shares</Text>
                    <Input
                      type="number"
                      value={form.noOfShares}
                      onChange={(e) => updateField('noOfShares', parseFloat(e.target.value) || 0)}
                      placeholder="Enter number of shares"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">Certificate No.</Text>
                    <Input
                      value={form.certificateNo}
                      onChange={(e) => updateField('certificateNo', e.target.value)}
                      placeholder="Enter certificate number"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">Dist From No.</Text>
                    <Input
                      value={form.distFromNo}
                      onChange={(e) => updateField('distFromNo', e.target.value)}
                      placeholder="Enter distribution from number"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm">Dist UpTo No.</Text>
                    <Input
                      value={form.distUptoNo}
                      onChange={(e) => updateField('distUptoNo', e.target.value)}
                      placeholder="Enter distribution upto number"
                      size="large"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>
              </Row>
            </Card>

            {/* Certificate Preview */}
            <Card 
              className="mb-4 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '6px',
                background: '#f8fafc'
              }}
              styles={{ body: { padding: '12px' } }}
            >
              <div className="mb-3">
                <Text className="text-pink-600 font-semibold text-base flex items-center gap-2">
                  <FileTextOutlined className="text-pink-600" />
                  Certificate Preview
                </Text>
              </div>
              
              <div className="bg-white p-6 rounded border border-gray-200 min-h-80 shadow-sm">
                <div className="text-center mb-4">
                  <Title level={3} className="text-blue-800 mb-2">
                    SHARE CERTIFICATE
                  </Title>
                  <Text className="text-gray-600 text-base">
                    Cooperative Credit Society Limited
                  </Text>
                </div>

                <div className="space-y-3 text-base">
                  <div className="flex justify-between">
                    <span className="font-semibold">Certificate No:</span>
                    <span>{form.certificateNo || '___________'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold">Member No:</span>
                    <span>{form.memberNo || '___________'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold">Transaction Date:</span>
                    <span>{form.transactionDate ? dayjs(form.transactionDate).format('DD-MMM-YYYY') : '___________'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold">Certificate Date:</span>
                    <span>{form.certificateDate ? dayjs(form.certificateDate).format('DD-MMM-YYYY') : '___________'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold">Share Amount:</span>
                    <span>₹{form.shareAmount || '___________'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold">Share Value:</span>
                    <span>₹{form.shareValue || '___________'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold">No of Shares:</span>
                    <span>{form.noOfShares || '___________'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold">Distribution Range:</span>
                    <span>{form.distFromNo || '___'} to {form.distUptoNo || '___'}</span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-200">
                  <div className="flex justify-between">
                    <div className="text-center">
                      <div className="border-t border-gray-400 w-32 mb-2"></div>
                      <Text className="text-sm text-gray-600">Member Signature</Text>
                    </div>
                    <div className="text-center">
                      <div className="border-t border-gray-400 w-32 mb-2"></div>
                      <Text className="text-sm text-gray-600">Authorized Signature</Text>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Action Buttons */}
            <Row justify="center" className="mt-4">
              <Col>
                <Space size="middle" wrap>
                  <Button
                    type="primary"
                    onClick={handlePrint}
                    icon={<PrinterOutlined />}
                    className="font-semibold shadow"
                    style={{ 
                      background: '#3b82f6',
                      borderColor: '#3b82f6',
                      borderRadius: '6px',
                      minWidth: '120px'
                    }}
                  >
                    Print Certificate
                  </Button>
                  <Button
                    onClick={handleCancel}
                    icon={<ClearOutlined />}
                    className="font-semibold"
                    style={{ 
                      borderRadius: '6px',
                      minWidth: '120px',
                      borderColor: '#f59e0b',
                      color: '#f59e0b'
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleExit}
                    icon={<CloseOutlined />}
                    danger
                    className="font-semibold"
                    style={{ 
                      borderRadius: '6px',
                      minWidth: '120px'
                    }}
                  >
                    Exit
                  </Button>
                </Space>
              </Col>
            </Row>
          </div>

          {/* Status Bar */}
          <div className="bg-gray-50 px-3 py-2 border-t border-gray-200">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-2">
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="text-gray-600">
                  Member: <span className="font-semibold text-gray-800">
                    {form.memberNo || 'Not Entered'}
                  </span>
                </span>
                <span className="text-gray-600">
                  Certificate: <span className="font-semibold text-gray-800">
                    {form.certificateNo || 'Not Entered'}
                  </span>
                </span>
                <span className="text-gray-600">
                  Shares: <span className="font-semibold text-gray-800">
                    {form.noOfShares || '0'}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-xs">
                Share Certificate Printing System
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ShareCertificatePrinting;
