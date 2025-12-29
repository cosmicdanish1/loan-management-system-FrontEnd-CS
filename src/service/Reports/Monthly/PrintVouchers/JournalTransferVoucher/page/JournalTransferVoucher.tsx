import React, { useState } from 'react';
import { DatePicker, Select, Input, Card, Row, Col, Table, message, Button } from 'antd';
import { apiService } from '../../../../../../services/api';
import { CalendarOutlined, FileTextOutlined, BankOutlined, PrinterOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

interface VoucherEntry {
  key: string;
  mbNo: string;
  name: string;
  code: string;
  accountName: string;
  debit: number;
  credit: number;
}

const JournalTransferVoucher: React.FC = () => {
  const [selectDate, setSelectDate] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [selectVoucher, setSelectVoucher] = useState<string>('');
  const [voucherNo, setVoucherNo] = useState<string>('');
  const [narration, setNarration] = useState<string>('');
  const [chequeNo, setChequeNo] = useState<string>('');

  const [entries, setEntries] = useState<VoucherEntry[]>([]);
  const [voucherList, setVoucherList] = useState<string[]>([]);

  React.useEffect(() => {
    fetchVoucherList();
  }, []);

  const fetchVoucherList = async () => {
    try {
      const response = await apiService.getAllJournalVoucherNos();
      if (response.success && Array.isArray(response.data)) {
        setVoucherList(response.data);
      } else {
        setVoucherList([]);
      }
    } catch (error) {
      console.error('Error fetching voucher list:', error);
      setVoucherList([]);
    }
  };

  const handleVoucherSelect = async (value: string) => {
    setSelectVoucher(value);
    setVoucherNo(value);

    try {
      const response = await apiService.getJournalVoucherByNo(value);
      if (response.success && response.data) {
        const data = response.data;
        setSelectDate(dayjs(data.trans_date));
        setNarration(data.narration);

        const mappedEntries = data.entries.map((entry: any, index: number) => ({
          key: index.toString(),
          mbNo: entry.member_code?.toString() || '',
          name: entry.member_name || '',
          code: entry.head_code || '',
          accountName: entry.head_name || '',
          debit: entry.debit || 0,
          credit: entry.credit || 0,
        }));
        setEntries(mappedEntries);
      } else {
        message.error('Voucher not found');
      }
    } catch (error) {
      console.error('Error fetching voucher details:', error);
      message.error('Error fetching voucher details');
    }
  };

  const calculateTotals = () => {
    const totalDebit = entries.reduce((sum, entry) => sum + (entry.debit || 0), 0);
    const totalCredit = entries.reduce((sum, entry) => sum + (entry.credit || 0), 0);
    return { totalDebit, totalCredit };
  };

  const handlePrint = () => {
    if (!selectVoucher) {
      message.warning('Please select a voucher to print');
      return;
    }

    const { totalDebit, totalCredit } = calculateTotals();

    const printContent = `
      <html>
        <head>
          <title>Journal Transfer Voucher</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; font-size: 14px; }
            .header { text-align: center; margin-bottom: 20px; }
            .org-name { font-size: 20px; font-weight: bold; margin-bottom: 5px; }
            .voucher-title { font-size: 16px; font-weight: bold; text-decoration: underline; margin-bottom: 20px; }
            .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
            .row { display: flex; margin-bottom: 5px; }
            .label { font-weight: bold; width: 120px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #000; padding: 6px 8px; text-align: left; font-size: 12px; }
            th { background-color: #f0f0f0; }
            .text-right { text-align: right; }
            .footer { margin-top: 40px; display: flex; justify-content: space-between; padding-top: 20px; }
            .signature { border-top: 1px solid #000; padding-top: 5px; width: 150px; text-align: center; }
            .narration-box { margin-top: 20px; border: 1px solid #ddd; padding: 10px; background-color: #f9f9f9; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="org-name">Employee Cooperative Credit Society</div>
            <div class="voucher-title">JOURNAL TRANSFER VOUCHER</div>
          </div>

          <div class="info-grid">
            <div class="col">
              <div class="row"><span class="label">Voucher No:</span> <span>${voucherNo}</span></div>
              <div class="row"><span class="label">Date:</span> <span>${selectDate?.format('DD-MMM-YYYY') || '-'}</span></div>
            </div>
            <div class="col">
               <div class="row"><span class="label">Cheque No:</span> <span>${chequeNo || '-'}</span></div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 80px;">MBNO</th>
                <th style="width: 60px;">Name</th>
                <th style="width: 80px;">Code</th>
                <th>Account Name</th>
                <th class="text-right" style="width: 100px;">Debit (₹)</th>
                <th class="text-right" style="width: 100px;">Credit (₹)</th>
              </tr>
            </thead>
            <tbody>
              ${entries.map(entry => `
                <tr>
                  <td>${entry.mbNo || '-'}</td>
                  <td>${entry.name || '-'}</td>
                  <td>${entry.code || '-'}</td>
                  <td>${entry.accountName || '-'}</td>
                  <td class="text-right">${entry.debit ? entry.debit.toFixed(2) : '-'}</td>
                  <td class="text-right">${entry.credit ? entry.credit.toFixed(2) : '-'}</td>
                </tr>
              `).join('')}
              <tr>
                <td colspan="4" class="text-right"><strong>Total</strong></td>
                <td class="text-right"><strong>${totalDebit.toFixed(2)}</strong></td>
                <td class="text-right"><strong>${totalCredit.toFixed(2)}</strong></td>
              </tr>
            </tbody>
          </table>

          <div class="narration-box">
            <strong>Narration:</strong> ${narration || '-'}
          </div>

          <div class="footer">
            <div class="signature">Prepared By</div>
            <div class="signature">Checked By</div>
            <div class="signature">Authorized Signatory</div>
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
      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentWindow?.document;
      if (iframeDoc) {
        iframeDoc.open();
        iframeDoc.write(printContent);
        iframeDoc.close();

        setTimeout(() => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        }, 500);
      }
    } catch (error) {
      console.error('Print error:', error);
      message.error('Failed to print voucher');
    }
  };

  const columns = [
    {
      title: 'MBNO.',
      dataIndex: 'mbNo',
      key: 'mbNo',
      width: 80,
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      width: 80,
    },
    {
      title: 'Account Name',
      dataIndex: 'accountName',
      key: 'accountName',
    },
    {
      title: 'Debit',
      dataIndex: 'debit',
      key: 'debit',
      width: 120,
      align: 'right' as const,
      render: (value: number) => value ? value.toFixed(2) : '-',
    },
    {
      title: 'Credit',
      dataIndex: 'credit',
      key: 'credit',
      width: 120,
      align: 'right' as const,
      render: (value: number) => value ? value.toFixed(2) : '-',
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-slate-50">
      <div className="flex-1 overflow-auto p-4">
        <div className="max-w-7xl mx-auto w-full space-y-4">

          {/* Top Control Panel */}
          <Card className="shadow-sm border border-slate-200 rounded-lg" bodyStyle={{ padding: '20px' }}>
            <Row gutter={[16, 16]} align="middle">
              <Col xs={24} sm={8} md={6}>
                <div className="flex flex-col space-y-1">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Select Voucher</span>
                  <Select
                    value={selectVoucher}
                    onChange={handleVoucherSelect}
                    className="w-full"
                    placeholder="Select"
                    showSearch
                    optionFilterProp="children"
                    suffixIcon={<FileTextOutlined className="text-blue-500" />}
                  >
                    {Array.isArray(voucherList) && voucherList.map(voucher => (
                      <Option key={voucher} value={voucher}>{voucher}</Option>
                    ))}
                  </Select>
                </div>
              </Col>

              <Col xs={24} sm={8} md={6}>
                <div className="flex flex-col space-y-1">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Voucher Date</span>
                  <DatePicker
                    value={selectDate}
                    onChange={setSelectDate}
                    disabled
                    className="w-full bg-slate-50"
                    format="DD-MMM-YYYY"
                    suffixIcon={<CalendarOutlined className="text-slate-400" />}
                  />
                </div>
              </Col>

              <Col xs={24} sm={8} md={6}>
                <div className="flex flex-col space-y-1">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Voucher No.</span>
                  <Input
                    value={voucherNo}
                    readOnly
                    className="bg-slate-50 font-medium"
                  />
                </div>
              </Col>

              <Col xs={24} sm={8} md={6}>
                <div className="flex flex-col pt-5">
                  <Button
                    type="primary"
                    icon={<PrinterOutlined />}
                    onClick={handlePrint}
                    className="w-full shadow-sm"
                  >
                    Print Voucher
                  </Button>
                </div>
              </Col>
            </Row>
          </Card>

          {/* Table Section */}
          <Card className="shadow-sm border border-slate-200 rounded-lg" bodyStyle={{ padding: 0 }}>
            <Table
              columns={columns}
              dataSource={entries}
              pagination={false}
              bordered
              size="small"
              rowClassName="hover:bg-slate-50"
              locale={{
                emptyText: (
                  <div className="py-12 text-center bg-white">
                    <div className="space-y-3">
                      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                        <FileTextOutlined className="text-3xl text-slate-300" />
                      </div>
                      <p className="text-sm text-slate-500 font-medium">No voucher selected</p>
                    </div>
                  </div>
                )
              }}
              summary={(pageData) => {
                let totalDebit = 0;
                let totalCredit = 0;
                pageData.forEach(({ debit, credit }) => {
                  totalDebit += debit || 0;
                  totalCredit += credit || 0;
                });
                return (
                  <Table.Summary fixed>
                    <Table.Summary.Row className="bg-slate-50 font-bold">
                      <Table.Summary.Cell index={0} colSpan={4} className="text-right">Total</Table.Summary.Cell>
                      <Table.Summary.Cell index={1} className="text-right">{totalDebit.toFixed(2)}</Table.Summary.Cell>
                      <Table.Summary.Cell index={2} className="text-right">{totalCredit.toFixed(2)}</Table.Summary.Cell>
                    </Table.Summary.Row>
                  </Table.Summary>
                );
              }}
            />
          </Card>

          {/* Bottom Section */}
          <Card className="shadow-sm border border-slate-200 rounded-lg" bodyStyle={{ padding: '20px' }}>
            <Row gutter={[24, 16]}>
              <Col xs={24} md={16}>
                <div className="flex flex-col space-y-1">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Narration</span>
                  <TextArea
                    value={narration}
                    readOnly
                    className="bg-slate-50 text-slate-700 border-slate-200 rounded-md"
                    rows={2}
                    style={{ resize: 'none' }}
                  />
                </div>
              </Col>
              <Col xs={24} md={8}>
                <div className="flex flex-col space-y-1">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Cheque No.</span>
                  <Input
                    value={chequeNo}
                    readOnly
                    className="bg-slate-50 font-medium"
                    prefix={<BankOutlined className="text-slate-400" />}
                  />
                </div>
              </Col>
            </Row>
          </Card>

        </div>
      </div>
    </div>
  );
};

export default JournalTransferVoucher;
