import React, { useState, useEffect } from 'react';
import { Input, Select, Card, Row, Col, Typography, Space, Button, message, Tag, Divider } from 'antd';
import { BankOutlined, PrinterOutlined, UserOutlined, EyeOutlined, LoadingOutlined, FileTextOutlined, SafetyOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';

const { Text, Title } = Typography;
const { Option } = Select;

interface ShareCertificateData {
  memberNo: string;
  memberName: string;
  address: string;
  membershipDate: string;
  certificateNo: string;
  issueDate: string;
  shareFrom: number;
  shareTo: number;
  totalShares: number;
  faceValuePerShare: number;
  totalValue: number;
  totalShareAmount: number;
  openingShareAmount: number;
}

const ShareCertificate: React.FC = () => {
  const [memberNumber, setMemberNumber] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [shareNoFrom, setShareNoFrom] = useState<string>('');
  const [shareNoTo, setShareNoTo] = useState<string>('');
  const [certificateNo, setCertificateNo] = useState<string>('');
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState(false);
  const [certificateData, setCertificateData] = useState<ShareCertificateData | null>(null);

  // Listen for member selection from lookup window
  useEffect(() => {
    const handleMemberSelected = (memberData: any) => {
      console.log('✅ [SHARE-CERTIFICATE] Member auto-fill data received:', memberData);
      if (memberData && memberData.memberNo) {
        setMemberNumber(memberData.memberNo);
        if (memberData.name) setMemberName(memberData.name);
      }
    };

    if (window.electronAPI && window.electronAPI.ipcRenderer) {
      window.electronAPI.ipcRenderer.on('member-selected', handleMemberSelected);
    }

    return () => {
      if (window.electronAPI && window.electronAPI.ipcRenderer) {
        window.electronAPI.ipcRenderer.removeAllListeners('member-selected');
      }
    };
  }, []);

  const handleMemberLookup = () => {
    if (window.electronAPI && window.electronAPI.openNewWindow) {
      window.electronAPI.openNewWindow('/reports/member-ledger/member-lookup');
    } else {
      message.warning('Member Lookup is only available in Electron app');
    }
  };

  const handleMemberNoChange = (value: string) => {
    const numbersOnly = value.replace(/[^0-9]/g, '');
    setMemberNumber(numbersOnly);
    setMemberName(''); // Clear member name when number changes
  };

  const handleGenerate = async () => {
    if (!memberNumber.trim()) {
      message.error('Please enter member number');
      return;
    }

    setLoading(true);
    setCertificateData(null);
    try {
      const requestData: any = {
        memberNo: memberNumber.trim(),
        outputType: outputType
      };
      
      if (shareNoFrom.trim()) {
        requestData.shareFrom = shareNoFrom.trim();
      }
      
      if (shareNoTo.trim()) {
        requestData.shareTo = shareNoTo.trim();
      }
      
      if (certificateNo.trim()) {
        requestData.certificateNo = certificateNo.trim();
      }

      const response = await apiService.getShareCertificate(requestData);

      if (response.success && response.data) {
        setCertificateData(response.data);
        setMemberName(response.data.memberName); // Update member name from response
        message.success('Share Certificate generated successfully');
      } else {
        message.error(response.error || 'Failed to generate certificate');
      }
    } catch (error) {
      console.error('Share Certificate Error:', error);
      message.error('Failed to generate certificate');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    if (!certificateData) {
      message.warning('No certificate data to print');
      return;
    }

    const printContent = `
      <html>
        <head>
          <title>Share Certificate</title>
          <style>
            body { font-family: 'Times New Roman', serif; margin: 0; padding: 40px; background: white; }
            .certificate { border: 3px solid #2c5aa0; padding: 30px; background: white; }
            .header { text-align: center; margin-bottom: 30px; }
            .org-name { font-size: 24px; font-weight: bold; color: #2c5aa0; margin-bottom: 10px; }
            .cert-title { font-size: 20px; font-weight: bold; color: #d4af37; margin-bottom: 20px; text-decoration: underline; }
            .cert-no { font-size: 14px; color: #666; margin-bottom: 20px; }
            .content { line-height: 1.8; font-size: 16px; }
            .highlight { font-weight: bold; color: #2c5aa0; }
            .amount { font-size: 18px; font-weight: bold; color: #d4af37; }
            .details-table { width: 100%; margin: 20px 0; border-collapse: collapse; }
            .details-table td { padding: 8px; border-bottom: 1px solid #ddd; }
            .details-table .label { font-weight: bold; width: 200px; }
            .signature-section { margin-top: 50px; display: flex; justify-content: space-between; }
            .signature { text-align: center; }
            .signature-line { border-bottom: 1px solid #000; width: 200px; margin-bottom: 5px; }
            .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #666; }
            @media print { body { margin: 0; padding: 20px; } }
          </style>
        </head>
        <body>
          <div class="certificate">
            <div class="header">
              <div class="org-name">EMPLOYEE COOPERATIVE CREDIT SOCIETY LTD.</div>
              <div class="cert-title">SHARE CERTIFICATE</div>
              <div class="cert-no">Certificate No: ${certificateData.certificateNo}</div>
            </div>
            
            <div class="content">
              <p>This is to certify that <span class="highlight">${certificateData.memberName}</span>, 
              Member No. <span class="highlight">${certificateData.memberNo}</span> is the registered holder of 
              <span class="amount">${certificateData.totalShares} shares</span> 
              (Share Numbers <span class="highlight">${certificateData.shareFrom} to ${certificateData.shareTo}</span>) 
              of <span class="amount">₹${certificateData.faceValuePerShare}</span> each, fully paid up, 
              in the Employee Cooperative Credit Society Ltd.</p>

              <table class="details-table">
                <tr>
                  <td class="label">Member Number:</td>
                  <td>${certificateData.memberNo}</td>
                </tr>
                <tr>
                  <td class="label">Member Name:</td>
                  <td>${certificateData.memberName}</td>
                </tr>
                <tr>
                  <td class="label">Address:</td>
                  <td>${certificateData.address}</td>
                </tr>
                <tr>
                  <td class="label">Membership Date:</td>
                  <td>${dayjs(certificateData.membershipDate).format('DD-MMM-YYYY')}</td>
                </tr>
                <tr>
                  <td class="label">Share Numbers:</td>
                  <td>${certificateData.shareFrom} to ${certificateData.shareTo}</td>
                </tr>
                <tr>
                  <td class="label">Total Shares:</td>
                  <td class="amount">${certificateData.totalShares} shares</td>
                </tr>
                <tr>
                  <td class="label">Face Value per Share:</td>
                  <td>₹${certificateData.faceValuePerShare}</td>
                </tr>
                <tr>
                  <td class="label">Total Value:</td>
                  <td class="amount">₹${certificateData.totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                </tr>
              </table>

              <p>These shares are subject to the Memorandum and Articles of Association of the Society and the rules and regulations as may be framed from time to time.</p>
              
              <p><strong>Note:</strong> This certificate is not transferable and should be surrendered to the Society upon cessation of membership.</p>
            </div>

            <div class="signature-section">
              <div class="signature">
                <div class="signature-line"></div>
                <div>Member's Signature</div>
              </div>
              <div class="signature">
                <div class="signature-line"></div>
                <div>Secretary</div>
                <div style="margin-top: 10px; font-size: 12px;">Employee Cooperative Credit Society</div>
              </div>
            </div>

            <div class="footer">
              <p>This certificate is issued on ${dayjs().format('DD-MMM-YYYY')} and is valid subject to the rules and regulations of the Society.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden p-2">
      <div className="max-w-[1200px] mx-auto w-full flex flex-col h-full space-y-2">

        {/* Header */}
        <div className="bg-white px-4 py-2 rounded-lg border border-slate-100 shadow-sm flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-green-50 p-2 rounded-lg">
              <BankOutlined className="text-green-600 text-xl" />
            </div>
            <div>
              <Title level={5} style={{ margin: 0, fontWeight: 700 }}>3. SHARE CERTIFICATE</Title>
              <Text type="secondary" style={{ fontSize: '11px' }}>Generate official share certificates</Text>
            </div>
          </div>
          <Tag color="green" className="rounded-full border-0 bg-green-50 text-green-600 font-bold px-4 py-0.5">OWNERSHIP</Tag>
        </div>

        {/* Control Panel */}
        <Card className="border border-slate-100 shadow-md rounded-lg" styles={{ body: { padding: '12px' } }}>
          <Row gutter={[16, 12]} align="bottom">
            <Col xs={24} sm={12} md={6} lg={5}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Member Number</Text>
                <div className="flex">
                  <Input
                    value={memberNumber}
                    onChange={(e) => handleMemberNoChange(e.target.value)}
                    className="h-9 rounded-r-none flex-1"
                    placeholder="Enter member number"
                    prefix={<UserOutlined className="text-slate-400" />}
                  />
                  <Button
                    onClick={handleMemberLookup}
                    className="h-9 rounded-l-none border-l-0"
                    icon={<SearchOutlined />}
                    title="Open Member Lookup"
                  />
                </div>
                {memberName && (
                  <div className="text-xs text-green-600 font-medium">
                    Member: {memberName}
                  </div>
                )}
              </div>
            </Col>

            <Col xs={24} sm={12} md={6} lg={4}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Share No From</Text>
                <Input
                  value={shareNoFrom}
                  onChange={(e) => setShareNoFrom(e.target.value)}
                  className="h-9 rounded"
                  placeholder="From share number"
                  type="number"
                />
              </div>
            </Col>

            <Col xs={24} sm={12} md={6} lg={4}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Share No To</Text>
                <Input
                  value={shareNoTo}
                  onChange={(e) => setShareNoTo(e.target.value)}
                  className="h-9 rounded"
                  placeholder="To share number"
                  type="number"
                />
              </div>
            </Col>

            <Col xs={24} sm={12} md={6} lg={5}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Certificate Number</Text>
                <Input
                  value={certificateNo}
                  onChange={(e) => setCertificateNo(e.target.value)}
                  className="h-9 rounded"
                  placeholder="Enter certificate number"
                  prefix={<BankOutlined className="text-slate-400" />}
                />
              </div>
            </Col>

            <Col xs={24} sm={24} md={6} lg={6}>
              <Button
                type="primary"
                block
                icon={loading ? <LoadingOutlined /> : <EyeOutlined />}
                onClick={handleGenerate}
                loading={loading}
                className="bg-green-600 h-9 rounded font-bold shadow-sm"
              >
                GENERATE
              </Button>
            </Col>
          </Row>
        </Card>

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-white rounded-lg border border-slate-100 shadow-sm">
          {certificateData ? (
            <div className="h-full flex flex-col">
              <div className="px-4 py-2 bg-slate-50 border-b flex justify-between items-center">
                <Space>
                  <SafetyOutlined className="text-green-500" />
                  <Text strong className="text-xs text-slate-600 uppercase">Certificate Preview</Text>
                </Space>
                <Button
                  type="primary"
                  icon={<PrinterOutlined />}
                  onClick={handlePrint}
                  size="small"
                  className="bg-green-600"
                >
                  Print Certificate
                </Button>
              </div>

              <div className="flex-1 p-6 overflow-auto">
                <div className="max-w-4xl mx-auto bg-white border-2 border-green-200 rounded-lg p-8 shadow-lg">
                  {/* Certificate Header */}
                  <div className="text-center mb-8">
                    <Title level={2} className="text-green-700 mb-2">EMPLOYEE COOPERATIVE CREDIT SOCIETY LTD.</Title>
                    <Title level={3} className="text-yellow-600 mb-4 underline">SHARE CERTIFICATE</Title>
                    <Text className="text-slate-600">Certificate No: {certificateData.certificateNo}</Text>
                  </div>

                  {/* Certificate Content */}
                  <div className="space-y-6 text-base leading-relaxed">
                    <p>
                      This is to certify that <span className="font-bold text-green-700">{certificateData.memberName}</span>, 
                      Member No. <span className="font-bold text-green-700">{certificateData.memberNo}</span> is the registered holder of{' '}
                      <span className="font-bold text-yellow-600 text-lg">{certificateData.totalShares} shares</span>{' '}
                      (Share Numbers <span className="font-bold text-green-700">{certificateData.shareFrom} to {certificateData.shareTo}</span>){' '}
                      of <span className="font-bold text-yellow-600">₹{certificateData.faceValuePerShare}</span> each, fully paid up,{' '}
                      in the Employee Cooperative Credit Society Ltd.
                    </p>

                    <Divider />

                    {/* Details Table */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <Text strong>Member Number:</Text>
                          <Text>{certificateData.memberNo}</Text>
                        </div>
                        <div className="flex justify-between">
                          <Text strong>Member Name:</Text>
                          <Text>{certificateData.memberName}</Text>
                        </div>
                        <div className="flex justify-between">
                          <Text strong>Membership Date:</Text>
                          <Text>{dayjs(certificateData.membershipDate).format('DD-MMM-YYYY')}</Text>
                        </div>
                        <div className="flex justify-between">
                          <Text strong>Share Numbers:</Text>
                          <Text>{certificateData.shareFrom} to {certificateData.shareTo}</Text>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <Text strong>Total Shares:</Text>
                          <Text className="font-bold text-yellow-600 text-lg">{certificateData.totalShares} shares</Text>
                        </div>
                        <div className="flex justify-between">
                          <Text strong>Face Value per Share:</Text>
                          <Text>₹{certificateData.faceValuePerShare}</Text>
                        </div>
                        <div className="flex justify-between">
                          <Text strong>Total Value:</Text>
                          <Text className="font-bold text-yellow-600 text-lg">
                            ₹{certificateData.totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </Text>
                        </div>
                        <div className="flex justify-between">
                          <Text strong>Issue Date:</Text>
                          <Text>{dayjs(certificateData.issueDate).format('DD-MMM-YYYY')}</Text>
                        </div>
                      </div>
                    </div>

                    <Divider />

                    <div className="bg-green-50 p-4 rounded-lg">
                      <Text className="text-sm">
                        <strong>Address:</strong> {certificateData.address}
                      </Text>
                    </div>

                    <p className="text-sm text-slate-600">
                      These shares are subject to the Memorandum and Articles of Association of the Society and the rules and regulations as may be framed from time to time.
                    </p>

                    <p className="text-sm text-slate-600">
                      <strong>Note:</strong> This certificate is not transferable and should be surrendered to the Society upon cessation of membership.
                    </p>

                    {/* Signature Section */}
                    <div className="flex justify-between mt-16 pt-8">
                      <div className="text-center">
                        <div className="border-b border-black w-48 mb-2"></div>
                        <Text>Member's Signature</Text>
                      </div>
                      <div className="text-center">
                        <div className="border-b border-black w-48 mb-2"></div>
                        <Text>Secretary</Text>
                        <br />
                        <Text className="text-xs">Employee Cooperative Credit Society</Text>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="text-center mt-8 pt-4 border-t text-sm text-slate-600">
                      <p>This certificate is issued on {dayjs().format('DD-MMM-YYYY')} and is valid subject to the rules and regulations of the Society.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : !loading && (
            <div className="h-full flex flex-col items-center justify-center bg-slate-50/30">
              <div className="text-center p-8">
                <div className="bg-white p-6 rounded-full shadow-lg inline-block mb-4">
                  <BankOutlined style={{ fontSize: 32 }} className="text-green-200" />
                </div>
                <Title level={5} className="text-slate-400 uppercase tracking-widest" style={{ marginBottom: 4 }}>Certificate Ready</Title>
                <Text type="secondary" className="block mb-6">Enter member number above to generate certificate</Text>
                <div className="flex justify-center space-x-4">
                  <Tag icon={<SafetyOutlined />} color="processing" className="border-0 bg-green-50 text-green-600">Share Ownership</Tag>
                  <Tag icon={<FileTextOutlined />} color="processing" className="border-0 bg-green-50 text-green-600">Legal Document</Tag>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShareCertificate;
