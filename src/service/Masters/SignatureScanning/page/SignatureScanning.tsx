import React from 'react';
import { Card, Input, Button, Row, Col, Typography, Space, Upload, message } from 'antd';
import { 
  EditOutlined, 
  ClearOutlined, 
  SaveOutlined, 
  UploadOutlined,
  UserOutlined,
  IdcardOutlined
} from '@ant-design/icons';
import { useSignatureScanning } from '../hook/useSignatureScanning';

const { Title, Text } = Typography;

const SignatureScanning: React.FC = () => {
  const {
    data,
    updateMemberNumber,
    updateMemberName,
    clearSignature,
    saveSignature
  } = useSignatureScanning();

  const handleUpload = (info: any) => {
    if (info.file.status === 'done') {
      message.success(`${info.file.name} file uploaded successfully`);
    } else if (info.file.status === 'error') {
      message.error(`${info.file.name} file upload failed.`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-6xl mx-auto">
        <Card
          className="shadow-2xl border-0 rounded-2xl overflow-hidden"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <EditOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-bold">
                Signature Scanning
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="bg-white p-6">
            {/* Member Information Section */}
            <Card 
              className="mb-6 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <div className="mb-4">
                <Text className="text-slate-700 font-semibold text-lg">Member Information</Text>
              </div>
              
              <Row gutter={[24, 16]}>
                {/* Member Number Field */}
                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                      <IdcardOutlined className="text-pink-600" />
                      Member Number
                    </Text>
                    <Input
                      value={data.memberNumber}
                      onChange={(e) => updateMemberNumber(e.target.value)}
                      placeholder="Enter member number"
                      size="large"
                      className="font-mono"
                      style={{ borderRadius: '8px' }}
                    />
                  </div>
                </Col>

                {/* Member Name Field */}
                <Col xs={24} sm={12} md={16}>
                  <div className="space-y-2">
                    <Text className="text-pink-600 font-semibold text-sm flex items-center gap-2">
                      <UserOutlined className="text-pink-600" />
                      Member Name
                    </Text>
                    <Input
                      value={data.memberName}
                      onChange={(e) => updateMemberName(e.target.value)}
                      placeholder="Enter member name"
                      size="large"
                      style={{ borderRadius: '8px' }}
                    />
                  </div>
                </Col>
              </Row>
            </Card>

            {/* Signature Scanning Section */}
            <Card 
              className="mb-6 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <div className="mb-4">
                <Text className="text-slate-700 font-semibold text-lg">Signature Canvas</Text>
              </div>

              {/* Signature Canvas Area */}
              <div className="relative">
                <Card 
                  className="border-2 border-dashed border-slate-300 hover:border-blue-400 transition-colors"
                  style={{ 
                    borderRadius: '12px',
                    minHeight: '400px',
                    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)'
                  }}
                  styles={{ body: { padding: '40px', height: '400px' } }}
                >
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                    <EditOutlined className="text-6xl text-slate-300" />
                    <div className="text-center space-y-2">
                      <Text className="text-lg font-medium text-slate-500">Signature Canvas Area</Text>
                      <Text className="text-sm text-slate-400">
                        Draw or upload member signature here
                      </Text>
                    </div>
                    
                    {/* Upload Option */}
                    <Upload
                      name="signature"
                      listType="picture"
                      className="signature-upload"
                      showUploadList={false}
                      onChange={handleUpload}
                      accept="image/*"
                    >
                      <Button 
                        icon={<UploadOutlined />}
                        size="large"
                        className="mt-4"
                        style={{ 
                          borderRadius: '8px',
                          borderColor: '#cbd5e1',
                          color: '#475569'
                        }}
                      >
                        Upload Signature
                      </Button>
                    </Upload>
                  </div>
                </Card>
              </div>
            </Card>

            {/* Action Buttons */}
            <Row justify="center" className="mt-8">
              <Col>
                <Space size="large" wrap>
                  <Button
                    onClick={clearSignature}
                    icon={<ClearOutlined />}
                    size="large"
                    className="px-8 py-2 h-auto font-semibold border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-700"
                    style={{ 
                      borderRadius: '8px',
                      minWidth: '140px'
                    }}
                  >
                    Clear Signature
                  </Button>
                  <Button
                    type="primary"
                    onClick={saveSignature}
                    icon={<SaveOutlined />}
                    size="large"
                    className="px-8 py-2 h-auto font-semibold shadow-lg hover:shadow-xl"
                    style={{ 
                      background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                      borderColor: 'transparent',
                      borderRadius: '8px',
                      minWidth: '140px'
                    }}
                  >
                    Save Signature
                  </Button>
                </Space>
              </Col>
            </Row>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-r from-gray-100 to-indigo-100 px-6 py-4 border-t border-gray-200">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <span className="text-gray-600">
                  Member: <span className="font-semibold text-gray-800">
                    {data.memberNumber || 'Not Selected'}
                  </span>
                </span>
                <span className="text-gray-600">
                  Name: <span className="font-semibold text-gray-800">
                    {data.memberName || 'Not Entered'}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-sm">
                Signature Management System
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default SignatureScanning;