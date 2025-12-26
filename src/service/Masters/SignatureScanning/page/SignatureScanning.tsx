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
    <div className="h-screen flex flex-col overflow-auto bg-white">
      {/* Content Area */}
      <div className="flex-1 p-3 overflow-auto">
        <div className="max-w-6xl mx-auto">
            {/* Member Information Section */}
            <Card 
              className="mb-3 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '6px',
                background: '#f8fafc'
              }}
              styles={{ body: { padding: '12px' } }}
            >
              <div className="mb-3">
                <Text className="text-slate-700 font-semibold text-sm">Member Information</Text>
              </div>
              
              <Row gutter={[16, 12]}>
                {/* Member Number Field */}
                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-purple-700 font-semibold text-sm flex items-center gap-2">
                      <IdcardOutlined className="text-purple-700" />
                      Member Number
                    </Text>
                    <Input
                      value={data.memberNumber}
                      onChange={(e) => updateMemberNumber(e.target.value)}
                      placeholder="Enter member number"
                      className="font-mono"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>

                {/* Member Name Field */}
                <Col xs={24} sm={12} md={16}>
                  <div className="space-y-2">
                    <Text className="text-purple-700 font-semibold text-sm flex items-center gap-2">
                      <UserOutlined className="text-purple-700" />
                      Member Name
                    </Text>
                    <Input
                      value={data.memberName}
                      onChange={(e) => updateMemberName(e.target.value)}
                      placeholder="Enter member name"
                      style={{ borderRadius: '6px' }}
                    />
                  </div>
                </Col>
              </Row>
            </Card>

            {/* Signature Scanning Section */}
            <Card 
              className="mb-3 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '6px',
                background: '#f8fafc'
              }}
              styles={{ body: { padding: '12px' } }}
            >
              <div className="mb-3">
                <Text className="text-slate-700 font-semibold text-sm">Signature Canvas</Text>
              </div>

              {/* Signature Canvas Area */}
              <div className="relative">
                <Card 
                  className="border-2 border-dashed border-slate-300 hover:border-blue-400 transition-colors"
                  style={{ 
                    borderRadius: '6px',
                    minHeight: '300px',
                    background: '#ffffff'
                  }}
                  styles={{ body: { padding: '24px', height: '300px' } }}
                >
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 space-y-3">
                    <EditOutlined className="text-5xl text-slate-300" />
                    <div className="text-center space-y-2">
                      <Text className="text-sm font-medium text-slate-500">Signature Canvas Area</Text>
                      <Text className="text-xs text-slate-400">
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
                        className="mt-3"
                        style={{ 
                          borderRadius: '6px',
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
            <Row justify="center" className="mt-3">
              <Col>
                <Space size="middle" wrap>
                  <Button
                    onClick={clearSignature}
                    icon={<ClearOutlined />}
                    className="px-4 font-semibold border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-700 shadow"
                    style={{ 
                      borderRadius: '6px',
                      minWidth: '140px'
                    }}
                  >
                    Clear Signature
                  </Button>
                  <Button
                    type="primary"
                    onClick={saveSignature}
                    icon={<SaveOutlined />}
                    className="px-4 font-semibold shadow"
                    style={{ 
                      background: '#3b82f6',
                      borderColor: 'transparent',
                      borderRadius: '6px',
                      minWidth: '140px'
                    }}
                  >
                    Save Signature
                  </Button>
                </Space>
              </Col>
            </Row>

            {/* Status Info */}
            <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded shadow-sm">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-2">
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span className="text-slate-600">
                    Member: <span className="font-semibold text-slate-800">
                      {data.memberNumber || 'Not Selected'}
                    </span>
                  </span>
                  <span className="text-slate-600">
                    Name: <span className="font-semibold text-slate-800">
                      {data.memberName || 'Not Entered'}
                    </span>
                  </span>
                </div>
                <div className="text-slate-500 text-xs">
                  Signature Management System
                </div>
              </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default SignatureScanning;
