/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Table, message, Button, InputNumber, Space, Tag, Statistic } from 'antd';
import {
  PrinterOutlined,
  ReloadOutlined,
  WarningOutlined,
  TeamOutlined,
  RiseOutlined
} from '@ant-design/icons';
import { apiService } from '../../../../../services/api';

interface DefaulterRecord {
  key: string;
  mbno: string;
  memberName: string;
  designation: string;
  department: string;
  loanType: string;
  loanCaseNo: string;
  loanAmount: number;
  balance: number;
  installmentAmount: number;
  numberOfInstallments: number;
  purpose: string;
  paymentDate: string;
}

const DefaulterList: React.FC = () => {
  const [data, setData] = useState<DefaulterRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [printing, setPrinting] = useState<boolean>(false);
  const [minBalance, setMinBalance] = useState<number>(1000);

  useEffect(() => {
    fetchDefaulterList();
  }, []);

  const fetchDefaulterList = async () => {
    setLoading(true);
    try {
      const response = await apiService.getDefaulterList(minBalance);

      if (response.success && Array.isArray(response.data)) {
        setData(response.data);
      } else {
        setData([]);
        message.warning('Failed to fetch defaulter list');
      }
    } catch (error) {
      console.error('Error fetching defaulter list:', error);
      message.error('Failed to fetch defaulter list');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotals = () => {
    const totalLoanAmount = data.reduce((sum, item) => sum + item.loanAmount, 0);
    const totalOutstanding = data.reduce((sum, item) => sum + item.balance, 0);
    return { totalLoanAmount, totalOutstanding };
  };

  const { totalLoanAmount, totalOutstanding } = calculateTotals();

  const handlePrint = async () => {
    if (data.length === 0) {
      message.warning('No data to print');
      return;
    }

    setPrinting(true);
    const hide = message.loading('Preparing print document...', 0);

    // Yield to let UI update
    await new Promise(resolve => setTimeout(resolve, 100));

    const { totalLoanAmount, totalOutstanding } = calculateTotals();

    const batchedRows = data.map((item, index) => `
      <tr style="break-inside: avoid;">
        <td class="text-center">${index + 1}</td>
        <td>
          ${item.memberName} <br/>
          <small>(${item.mbno})</small>
        </td>
        <td>
         ${item.designation || '-'} <br/>
         <small>${item.department || '-'}</small>
        </td>
        <td>
          ${item.loanType} <br/>
          <small>(${item.loanCaseNo})</small>
        </td>
        <td class="text-right">${item.loanAmount.toLocaleString('en-IN')}</td>
        <td class="text-right" style="font-weight: bold;">${item.balance.toLocaleString('en-IN')}</td>
        <td class="text-right">${item.installmentAmount.toLocaleString('en-IN')}</td>
      </tr>
    `).join('');

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Defaulter List Report</title>
          <style>
            @page { size: A4; margin: 10mm; }
            body { font-family: "Segoe UI", Arial, sans-serif; margin: 0; font-size: 10px; }
            .header { text-align: center; margin-bottom: 20px; }
            .org-name { font-size: 16px; font-weight: bold; margin-bottom: 5px; }
            .report-title { font-size: 14px; font-weight: bold; text-decoration: underline; margin-bottom: 10px; }
            .info-row { margin-bottom: 10px; text-align: left; font-weight: bold; font-size: 10px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ccc; padding: 4px; text-align: left; vertical-align: top; }
            th { background-color: #f0f0f0; font-weight: bold; font-size: 10px; -webkit-print-color-adjust: exact; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .footer { margin-top: 20px; display: flex; justify-content: space-between; page-break-inside: avoid; }
            .signature { border-top: 1px solid #000; padding-top: 5px; width: 120px; text-align: center; }
            tr { break-inside: avoid; page-break-inside: avoid; } /* Minimize breaking rows across pages */
          </style>
        </head>
        <body>
          <div class="header">
            <div class="org-name">Employee Cooperative Credit Society</div>
            <div class="report-title">DEFAULTER LIST REPORT</div>
          </div>

          <div class="info-row">
            Minimum Balance: ₹${minBalance.toLocaleString('en-IN')} | Total Records: ${data.length}
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 30px;">#</th>
                <th>Member</th>
                <th>Dept</th>
                <th>Loan</th>
                <th class="text-right">Amt</th>
                <th class="text-right">Bal</th>
                <th class="text-right">Inst</th>
              </tr>
            </thead>
            <tbody>
              ${batchedRows}
              <tr style="font-weight: bold; background-color: #f9f9f9;">
                <td colspan="4" class="text-right">TOTAL</td>
                <td class="text-right">${totalLoanAmount.toLocaleString('en-IN')}</td>
                <td class="text-right">${totalOutstanding.toLocaleString('en-IN')}</td>
                <td></td>
              </tr>
            </tbody>
          </table>

          <div class="footer">
            <div class="signature">Prepared By</div>
            <div class="signature">Secretary</div>
            <div class="signature">Chairman</div>
          </div>
        </body>
      </html>
    `;

    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      iframe.style.visibility = 'hidden'; // Hide instead of 0x0 size to ensure rendering sometimes
      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentWindow?.document;
      if (iframeDoc) {
        iframeDoc.open();
        iframeDoc.write(printContent);
        iframeDoc.close();

        // Dynamic wait time: Base 1s + 2ms per record. For 20k records = ~41 seconds worst case?
        // Let's cap it reasonably but give enough time.
        // Actually browsers render surprisingly fast, but 700 pages is huge.
        const renderTime = Math.min(5000, 1000 + (data.length * 0.5));

        console.log(`Waiting ${renderTime}ms for print rendering...`);

        setTimeout(() => {
          hide();
          setPrinting(false);
          try {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
          } catch (e) {
            console.error(e);
            message.error("Print dialog failed to open.");
          }

          // Cleanup after a long delay to ensure print dialog is done (browser dependent)
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 300000); // 5 minutes cleanup timeout just in case
        }, renderTime);
      }
    } catch (error) {
      hide();
      setPrinting(false);
      console.error('Print error:', error);
      message.error('Failed to print report');
    }
  };


  const getRiskTag = (balance: number) => {
    if (balance >= 100000) return <Tag color="error">Critical</Tag>;
    if (balance >= 50000) return <Tag color="warning">High</Tag>;
    if (balance >= 20000) return <Tag color="orange">Medium</Tag>;
    return <Tag color="success">Low</Tag>;
  };

  const columns = [
    {
      title: 'Risk',
      key: 'risk',
      width: 80,
      align: 'center' as const,
      render: (_: any, record: DefaulterRecord) => getRiskTag(record.balance),
    },
    {
      title: 'Member Details',
      key: 'member',
      width: 250,
      render: (_: any, record: DefaulterRecord) => (
        <div>
          <div className="font-semibold text-slate-700">{record.memberName}</div>
          <div className="text-xs text-slate-500">ID: {record.mbno}</div>
        </div>
      ),
    },
    {
      title: 'Dept / Desig',
      key: 'dept',
      width: 200,
      render: (_: any, record: DefaulterRecord) => (
        <div className="text-xs text-slate-600">
          {record.designation ? <div>{record.designation}</div> : null}
          {record.department ? <div className="text-slate-400">{record.department}</div> : null}
        </div>
      ),
    },
    {
      title: 'Loan Details',
      key: 'loan',
      width: 150,
      render: (_: any, record: DefaulterRecord) => (
        <div className="text-xs">
          <div className="font-medium">{record.loanType}</div>
          <div className="text-slate-400">Case: {record.loanCaseNo}</div>
        </div>
      ),
    },
    {
      title: 'Loan Amt',
      dataIndex: 'loanAmount',
      key: 'loanAmount',
      width: 120,
      align: 'right' as const,
      render: (val: number) => <span className="text-slate-600">₹{val.toLocaleString('en-IN')}</span>,
    },
    {
      title: 'Outstanding',
      dataIndex: 'balance',
      key: 'balance',
      width: 140,
      align: 'right' as const,
      render: (val: number) => <span className="font-bold text-red-600">₹{val.toLocaleString('en-IN')}</span>,
    },
    {
      title: 'EMI',
      dataIndex: 'installmentAmount',
      key: 'installmentAmount',
      width: 100,
      align: 'right' as const,
      render: (val: number) => <span>₹{val.toLocaleString('en-IN')}</span>,
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-4">
      <div className="max-w-7xl mx-auto w-full space-y-4">

        {/* Statistics Cards */}
        <Row gutter={16}>
          <Col xs={24} sm={8}>
            <Card bordered={false} className="shadow-sm">
              <Statistic
                title="Total Defaulters"
                value={data.length}
                prefix={<TeamOutlined />}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card bordered={false} className="shadow-sm">
              <Statistic
                title="Total Loan Amount"
                value={totalLoanAmount}
                prefix={<RiseOutlined />}
                precision={0}
                formatter={(val) => `₹ ${Number(val).toLocaleString('en-IN')}`}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card bordered={false} className="shadow-sm">
              <Statistic
                title="Total Outstanding"
                value={totalOutstanding}
                prefix={<WarningOutlined />}
                valueStyle={{ color: '#cf1322' }}
                precision={0}
                formatter={(val) => `₹ ${Number(val).toLocaleString('en-IN')}`}
              />
            </Card>
          </Col>
        </Row>

        {/* Filters & Actions */}
        <Card size="small" className="shadow-sm" bordered={false}>
          <Row gutter={[16, 16]} align="middle" justify="space-between">
            <Col>
              <Space size="large">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-slate-700">Min Balance:</span>
                  <InputNumber
                    value={minBalance}
                    onChange={(val) => setMinBalance(val || 0)}
                    min={0}
                    style={{ width: 150 }}
                    formatter={value => `₹ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={value => Number(value!.replace(/\₹\s?|(,*)/g, ''))}
                  />
                </div>
              </Space>
            </Col>
            <Col>
              <Space>
                <Button
                  type="primary"
                  icon={<ReloadOutlined />}
                  onClick={fetchDefaulterList}
                  loading={loading}
                >
                  Refresh
                </Button>
                <Button
                  icon={<PrinterOutlined />}
                  onClick={handlePrint}
                  disabled={data.length === 0}
                >
                  Print
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>

        {/* Data Table */}
        <Card size="small" className="shadow-sm flex-1" bodyStyle={{ padding: 0 }} bordered={false}>
          <Table
            columns={columns}
            dataSource={data}
            loading={loading}
            size="small"
            pagination={{ pageSize: 20, showSizeChanger: true }}
            scroll={{ x: 1000, y: 'calc(100vh - 350px)' }}
            summary={(pageData) => {
              if (pageData.length === 0) return null;
              return (
                <Table.Summary fixed>
                  <Table.Summary.Row className="bg-slate-50 font-bold">
                    <Table.Summary.Cell index={0} colSpan={4} align="right">Total</Table.Summary.Cell>
                    <Table.Summary.Cell index={4} align="right">
                      ₹{totalLoanAmount.toLocaleString('en-IN')}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={5} align="right" className="text-red-600">
                      ₹{totalOutstanding.toLocaleString('en-IN')}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={6} />
                  </Table.Summary.Row>
                </Table.Summary>
              );
            }}
          />
        </Card>
      </div>
    </div>
  );
};

export default DefaulterList;
