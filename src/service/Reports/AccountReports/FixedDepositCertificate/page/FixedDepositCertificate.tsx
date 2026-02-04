import React, { useState, useEffect } from 'react';
import { Input, Select, Card, Row, Col, Typography, Space, Button, message, Tag, Divider } from 'antd';
import { BankOutlined, PrinterOutlined, UserOutlined, EyeOutlined, LoadingOutlined, FileTextOutlined, SafetyOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';

const { Text, Title } = Typography;
const { Option } = Select;

interface FDCertificateData {
  memberNo: string;
  memberName: string;
  address: string;
  accountNo: string;
  certificateNo: string;
  depositAmount: number;
  interestRate: number;
  tenure: number;
  openDate: string;
  maturityDate: string;
  maturityAmount: number;
  nominee: string;
  nomineeRelation: string;
  nomineeAddress: string;
}

const FixedDepositCertificate: React.FC = () => {
  const [memberNo, setMemberNo] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [certificateNo, setCertificateNo] = useState<string>('');
  const [certificateType, setCertificateType] = useState<string>('Original');
  const [loading, setLoading] = useState(false);
  const [certificateData, setCertificateData] = useState<FDCertificateData | null>(null);

  const certificateTypes = ['Original', 'Duplicate', 'Triplicate'];

  // Listen for member selection from lookup window
  useEffect(() => {
    const handleMemberSelected = (_event: any, memberData: any) => {
      console.log('✅ [FD-CERTIFICATE] Member auto-fill data received:', memberData);
      if (memberData && memberData.memberNo) {
        setMemberNo(memberData.memberNo);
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
      window.electronAPI.openNewWindow('/common/member-lookup');
    } else {
      message.warning('Member Lookup is only available in Electron app');
    }
  };

  const handleMemberNoChange = (value: string) => {
    const numbersOnly = value.replace(/[^0-9]/g, '');
    setMemberNo(numbersOnly);
    setMemberName(''); // Clear member name when number changes
  };

  const handleGenerate = async () => {
    if (!memberNo.trim()) {
      message.error('Please enter member number');
      return;
    }

    setLoading(true);
    setCertificateData(null);
    try {
      const requestData: any = {
        memberNo: memberNo.trim(),
        outputType: 'screen'
      };
      
      if (certificateNo.trim()) {
        requestData.certificateNo = certificateNo.trim();
      }

      const response = await apiService.getFixedDepositCertificate(requestData);

      if (response.success && response.data) {
        setCertificateData(response.data);
        setMemberName(response.data.memberName); // Update member name from response
        message.success('FD Certificate generated successfully');
      } else {
        message.error(response.error || 'Failed to generate certificate');
      }
    } catch (error) {
      console.error('FD Certificate Error:', error);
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
          <title>Fixed Deposit Certificate</title>
          <style>
            @page { size: A4 portrait; margin: 0.5in; }
            body { font-family: 'Times New Roman', serif; margin: 0; padding: 20px; background: white; color: black; }
            .certificate { border: 3px solid #2c5aa0; padding: 30px; background: white; page-break-inside: avoid; }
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
            @media print { 
              body { margin: 0; padding: 10px; }
              .certificate { border: 2px solid #000; }
              .org-name, .cert-title, .highlight, .amount { color: #000 !important; }
            }
          </style>
        </head>
        <body>
          <div class="certificate">
            <div class="header">
              <div class="org-name">EMPLOYEE COOPERATIVE CREDIT SOCIETY LTD.</div>
              <div class="cert-title">FIXED DEPOSIT CERTIFICATE</div>
              <div class="cert-no">Certificate No: ${certificateData.certificateNo} (${certificateType})</div>
            </div>
            
            <div class="content">
              <p>This is to certify that <span class="highlight">${certificateData.memberName}</span>, 
              Member No. <span class="highlight">${certificateData.memberNo}</span> has deposited 
              <span class="amount">₹${certificateData.depositAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span> 
              (Rupees ${numberToWords(certificateData.depositAmount)} only) with this Society on 
              <span class="highlight">${dayjs(certificateData.openDate).format('DD-MMM-YYYY')}</span> 
              for a period of <span class="highlight">${certificateData.tenure} months</span> 
              at an interest rate of <span class="highlight">${certificateData.interestRate}% per annum</span>.</p>

              <table class="details-table">
                <tr>
                  <td class="label">Account Number:</td>
                  <td>${certificateData.accountNo}</td>
                </tr>
                <tr>
                  <td class="label">Date of Deposit:</td>
                  <td>${dayjs(certificateData.openDate).format('DD-MMM-YYYY')}</td>
                </tr>
                <tr>
                  <td class="label">Maturity Date:</td>
                  <td>${dayjs(certificateData.maturityDate).format('DD-MMM-YYYY')}</td>
                </tr>
                <tr>
                  <td class="label">Maturity Amount:</td>
                  <td class="amount">₹${certificateData.maturityAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                </tr>
                <tr>
                  <td class="label">Nominee:</td>
                  <td>${certificateData.nominee}</td>
                </tr>
              </table>

              <p>This deposit will mature on <span class="highlight">${dayjs(certificateData.maturityDate).format('DD-MMM-YYYY')}</span> 
              and the maturity amount of <span class="amount">₹${certificateData.maturityAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span> 
              will be payable to the depositor or nominee as per the terms and conditions of the Society.</p>
            </div>

            <div class="signature-section">
              <div class="signature">
                <div class="signature-line"></div>
                <div>Depositor's Signature</div>
              </div>
              <div class="signature">
                <div class="signature-line"></div>
                <div>Authorized Signatory</div>
                <div style="margin-top: 10px; font-size: 12px;">Employee Cooperative Credit Society</div>
              </div>
            </div>

            <div class="footer">
              <p>This certificate is issued on ${dayjs().format('DD-MMM-YYYY')} and is valid subject to the rules and regulations of the Society.</p>
              <p><strong>Note:</strong> This certificate should be surrendered at the time of maturity/premature withdrawal.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    // Create a new window for printing with proper typing
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (printWindow) {
      try {
        const doc = printWindow.document;
        doc.open();
        doc.write(printContent);
        doc.close();
        
        // Focus the window
        printWindow.focus();
        
        // Wait for content to load then print
        setTimeout(() => {
          printWindow.print();
          setTimeout(() => {
            printWindow.close();
          }, 100);
        }, 500);
      } catch (error) {
        console.error('Print error:', error);
        message.error('Error preparing print document');
        printWindow.close();
      }
    } else {
      message.error('Unable to open print window. Please check popup blocker settings.');
    }
  };

  const numberToWords = (num: number): string => {
    // Simple number to words conversion - implement as needed
    return `${num.toLocaleString('en-IN')}`;
  };

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden p-2">
      <div className="max-w-[1200px] mx-auto w-full flex flex-col h-full space-y-2">

        {/* Header */}
        <div className="bg-white px-4 py-2 rounded-lg border border-slate-100 shadow-sm flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-50 p-2 rounded-lg">
              <BankOutlined className="text-blue-600 text-xl" />
            </div>
            <div>
              <Title level={5} style={{ margin: 0, fontWeight: 700 }}>2. FIXED DEPOSIT CERTIFICATE</Title>
              <Text type="secondary" style={{ fontSize: '11px' }}>Generate official FD certificates</Text>
            </div>
          </div>
          <Tag color="blue" className="rounded-full border-0 bg-blue-50 text-blue-600 font-bold px-4 py-0.5">CERTIFICATE</Tag>
        </div>

        {/* Control Panel */}
        <Card className="border border-slate-100 shadow-md rounded-lg" styles={{ body: { padding: '12px' } }}>
          <Row gutter={[16, 12]} align="bottom">
            <Col xs={24} sm={12} md={6} lg={6}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Member Number</Text>
                <div className="flex">
                  <Input
                    value={memberNo}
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

            <Col xs={24} sm={12} md={6} lg={6}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Certificate Number</Text>
                <Input
                  value={certificateNo}
                  onChange={(e) => setCertificateNo(e.target.value)}
                  className="h-9 rounded"
                  placeholder="Enter certificate number (optional)"
                  prefix={<BankOutlined className="text-slate-400" />}
                />
              </div>
            </Col>

            <Col xs={24} sm={12} md={6} lg={6}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Certificate Type</Text>
                <Select
                  value={certificateType}
                  onChange={setCertificateType}
                  className="w-full h-9"
                  placeholder="Select type"
                >
                  {certificateTypes.map(type => (
                    <Option key={type} value={type}>{type}</Option>
                  ))}
                </Select>
              </div>
            </Col>

            <Col xs={24} sm={24} md={6} lg={6}>
              <Button
                type="primary"
                block
                icon={loading ? <LoadingOutlined /> : <EyeOutlined />}
                onClick={handleGenerate}
                loading={loading}
                className="bg-blue-600 h-9 rounded font-bold shadow-sm"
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
                  <SafetyOutlined className="text-blue-500" />
                  <Text strong className="text-xs text-slate-600 uppercase">Certificate Preview</Text>
                </Space>
                <Button
                  type="primary"
                  icon={<PrinterOutlined />}
                  onClick={handlePrint}
                  size="small"
                  className="bg-blue-600"
                >
                  Print Certificate
                </Button>
              </div>

              <div className="flex-1 p-6 overflow-auto">
                <div className="max-w-4xl mx-auto bg-white border-2 border-blue-200 rounded-lg p-8 shadow-lg">
                  {/* Certificate Header */}
                  <div className="text-center mb-8">
                    <Title level={2} className="text-blue-700 mb-2">EMPLOYEE COOPERATIVE CREDIT SOCIETY LTD.</Title>
                    <Title level={3} className="text-yellow-600 mb-4 underline">FIXED DEPOSIT CERTIFICATE</Title>
                    <Text className="text-slate-600">Certificate No: {certificateData.certificateNo} ({certificateType})</Text>
                  </div>

                  {/* Certificate Content */}
                  <div className="space-y-6 text-base leading-relaxed">
                    <p>
                      This is to certify that <span className="font-bold text-blue-700">{certificateData.memberName}</span>, 
                      Member No. <span className="font-bold text-blue-700">{certificateData.memberNo}</span> has deposited{' '}
                      <span className="font-bold text-yellow-600 text-lg">
                        ₹{certificateData.depositAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>{' '}
                      with this Society on <span className="font-bold text-blue-700">{dayjs(certificateData.openDate).format('DD-MMM-YYYY')}</span>{' '}
                      for a period of <span className="font-bold text-blue-700">{certificateData.tenure} months</span>{' '}
                      at an interest rate of <span className="font-bold text-blue-700">{certificateData.interestRate}% per annum</span>.
                    </p>

                    <Divider />

                    {/* Details Table */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <Text strong>Account Number:</Text>
                          <Text>{certificateData.accountNo}</Text>
                        </div>
                        <div className="flex justify-between">
                          <Text strong>Date of Deposit:</Text>
                          <Text>{dayjs(certificateData.openDate).format('DD-MMM-YYYY')}</Text>
                        </div>
                        <div className="flex justify-between">
                          <Text strong>Maturity Date:</Text>
                          <Text>{dayjs(certificateData.maturityDate).format('DD-MMM-YYYY')}</Text>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <Text strong>Maturity Amount:</Text>
                          <Text className="font-bold text-yellow-600 text-lg">
                            ₹{certificateData.maturityAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </Text>
                        </div>
                        <div className="flex justify-between">
                          <Text strong>Nominee:</Text>
                          <Text>{certificateData.nominee}</Text>
                        </div>
                        <div className="flex justify-between">
                          <Text strong>Certificate Type:</Text>
                          <Text>{certificateType}</Text>
                        </div>
                      </div>
                    </div>

                    <Divider />

                    <p>
                      This deposit will mature on <span className="font-bold text-blue-700">{dayjs(certificateData.maturityDate).format('DD-MMM-YYYY')}</span>{' '}
                      and the maturity amount of{' '}
                      <span className="font-bold text-yellow-600 text-lg">
                        ₹{certificateData.maturityAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>{' '}
                      will be payable to the depositor or nominee as per the terms and conditions of the Society.
                    </p>

                    {/* Signature Section */}
                    <div className="flex justify-between mt-16 pt-8">
                      <div className="text-center">
                        <div className="border-b border-black w-48 mb-2"></div>
                        <Text>Depositor's Signature</Text>
                      </div>
                      <div className="text-center">
                        <div className="border-b border-black w-48 mb-2"></div>
                        <Text>Authorized Signatory</Text>
                        <br />
                        <Text className="text-xs">Employee Cooperative Credit Society</Text>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="text-center mt-8 pt-4 border-t text-sm text-slate-600">
                      <p>This certificate is issued on {dayjs().format('DD-MMM-YYYY')} and is valid subject to the rules and regulations of the Society.</p>
                      <p><strong>Note:</strong> This certificate should be surrendered at the time of maturity/premature withdrawal.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : !loading && (
            <div className="h-full flex flex-col items-center justify-center bg-slate-50/30">
              <div className="text-center p-8">
                <div className="bg-white p-6 rounded-full shadow-lg inline-block mb-4">
                  <BankOutlined style={{ fontSize: 32 }} className="text-blue-200" />
                </div>
                <Title level={5} className="text-slate-400 uppercase tracking-widest" style={{ marginBottom: 4 }}>Certificate Ready</Title>
                <Text type="secondary" className="block mb-6">Enter member number above to generate certificate</Text>
                <div className="flex justify-center space-x-4">
                  <Tag icon={<SafetyOutlined />} color="processing" className="border-0 bg-blue-50 text-blue-600">Official Certificate</Tag>
                  <Tag icon={<FileTextOutlined />} color="processing" className="border-0 bg-blue-50 text-blue-600">Legal Document</Tag>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FixedDepositCertificate;
