import React, { useState, useEffect } from 'react';
import { 
  Calculator, 
  Download, 
  TrendingUp, 
  DollarSign, 
  Calendar, 
  User,
  FileText,
  CheckCircle,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  X,
  Search
} from 'lucide-react';
import { 
  emiService, 
  LoanData, 
  EMIScheduleItem, 
  EMIScheduleResponse 
} from '../../../../services/emiService';
import MemberLookup from '../../../../components/shared/MemberLookup/MemberLookup';

interface MemberData {
  memberNo: string;
  memberName: string;
  officeNo: number;
  wingNo?: string;
  officeName: string;
  basicPay?: string | number;
}

const EMIChart: React.FC = () => {
  const [selectedMember, setSelectedMember] = useState<MemberData | null>(null);
  const [memberLoans, setMemberLoans] = useState<LoanData[]>([]);
  const [selectedLoan, setSelectedLoan] = useState<LoanData | null>(null);
  const [emiSchedule, setEmiSchedule] = useState<EMIScheduleItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [memberNumber, setMemberNumber] = useState('');
  const [showMemberLookup, setShowMemberLookup] = useState(false);
  const [expandedSummary, setExpandedSummary] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const itemsPerPage = 12;

  // Add scrollbar-hide CSS
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .scrollbar-hide {
        -ms-overflow-style: none;
        scrollbar-width: none;
      }
      .scrollbar-hide::-webkit-scrollbar {
        display: none;
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  // Handle member selection from MemberLookup modal
  const handleMemberSelect = async (member: any) => {
    const memberData: MemberData = {
      memberNo: member.memberNo,
      memberName: member.memberName || member.name,
      officeNo: member.officeNo,
      wingNo: member.wingNo,
      officeName: member.officeName,
      basicPay: member.basicPay
    };
    
    setSelectedMember(memberData);
    setMemberNumber(member.memberNo);
    setShowMemberLookup(false);
    setSelectedLoan(null);
    setEmiSchedule([]);
    setError(null);
    
    await fetchMemberLoans(member.memberNo);
  };

  // Handle member number input change
  const handleMemberNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    setMemberNumber(value);
    
    if (!value) {
      setSelectedMember(null);
      setMemberLoans([]);
      setSelectedLoan(null);
      setEmiSchedule([]);
      setError(null);
    }
  };

  // Handle member number validation on blur
  const handleMemberNumberBlur = async () => {
    if (memberNumber && !selectedMember) {
      // You could add member validation here if needed
    }
  };

  // Handle Enter key press
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && memberNumber.trim()) {
      // You could add member validation here if needed
    }
  };

  // Fetch member loans using the API
  const fetchMemberLoans = async (memberNo: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await emiService.getMemberLoans(memberNo);
      // Combine active and pending loans, prioritizing active loans
      const allLoans = [...response.activeLoans, ...response.pendingLoans];
      setMemberLoans(allLoans);
      
      if (allLoans.length === 0) {
        setError(`No loans found for member ${memberNo}. This member may not have any active or pending loans.`);
      }
    } catch (error) {
      console.error('Error fetching member loans:', error);
      setError('Failed to fetch member loans. Please check your connection and try again.');
      setMemberLoans([]);
    } finally {
      setLoading(false);
    }
  };

  // Generate EMI schedule using the API
  const generateEMISchedule = async (loan: LoanData) => {
    setLoading(true);
    setError(null);
    try {
      const response: EMIScheduleResponse = await emiService.getEMISchedule(loan.loanCaseNo);
      setEmiSchedule(response.schedule);
      
      // Update selected loan with complete details from API
      setSelectedLoan({
        ...loan,
        ...response.loanDetails,
      });
    } catch (error) {
      console.error('Error generating EMI schedule:', error);
      setError(`Failed to generate EMI schedule for loan ${loan.loanCaseNo}. Using fallback calculation.`);
      // Fallback to client-side calculation if API fails
      generateClientSideEMISchedule(loan);
    } finally {
      setLoading(false);
    }
  };

  // Fallback client-side EMI schedule generation
  const generateClientSideEMISchedule = (loan: LoanData) => {
    const schedule: EMIScheduleItem[] = [];
    let balance = loan.loanAmount;
    const monthlyRate = loan.rate / 100 / 12;
    const startDate = new Date(loan.paymentDate);
    
    // Calculate EMI using standard formula
    const emi = loan.installmentAmount || 
      (loan.loanAmount * monthlyRate * Math.pow(1 + monthlyRate, loan.noOfInstallments)) /
      (Math.pow(1 + monthlyRate, loan.noOfInstallments) - 1);
    
    for (let month = 1; month <= loan.noOfInstallments; month++) {
      const interestAmount = balance * monthlyRate;
      const principalAmount = emi - interestAmount;
      balance -= principalAmount;
      
      const dueDate = new Date(startDate);
      dueDate.setMonth(dueDate.getMonth() + month - 1);
      
      // Default status - would need actual demand_master data
      let status: 'Paid' | 'Pending' | 'Overdue' = 'Pending';
      if (dueDate < new Date()) status = 'Overdue';
      
      schedule.push({
        month,
        dueDate: dueDate.toLocaleDateString('en-GB'),
        emiAmount: Math.round(emi * 100) / 100,
        principalAmount: Math.round(principalAmount * 100) / 100,
        interestAmount: Math.round(interestAmount * 100) / 100,
        balance: Math.max(0, Math.round(balance * 100) / 100),
        status,
      });
    }
    
    setEmiSchedule(schedule);
  };

  // Handle loan selection
  const handleLoanSelect = async (loan: LoanData) => {
    setSelectedLoan(loan);
    setError(null);
    await generateEMISchedule(loan);
    setCurrentPage(1);
  };

  // Format currency
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Get loan type display name
  const getLoanTypeName = (type: string): string => {
    const types: { [key: string]: string } = {
      'ALN': 'Advance Loan',
      'RLN': 'Regular Loan',
      'ELN': 'Emergency Loan',
      'MLN': 'Medical Loan',
    };
    return types[type] || type;
  };

  // Calculate summary statistics
  const getSummaryStats = () => {
    if (!selectedLoan || !emiSchedule.length) return null;
    
    const paidInstallments = emiSchedule.filter(item => item.status === 'Paid').length;
    const pendingInstallments = emiSchedule.filter(item => item.status === 'Pending').length;
    const overdueInstallments = emiSchedule.filter(item => item.status === 'Overdue').length;
    
    const totalPaid = emiSchedule
      .filter(item => item.status === 'Paid')
      .reduce((sum, item) => sum + item.emiAmount, 0);
    
    const totalInterestPaid = emiSchedule
      .filter(item => item.status === 'Paid')
      .reduce((sum, item) => sum + item.interestAmount, 0);
    
    const totalPrincipalPaid = emiSchedule
      .filter(item => item.status === 'Paid')
      .reduce((sum, item) => sum + item.principalAmount, 0);
    
    const remainingBalance = selectedLoan.loanAmount - totalPrincipalPaid;
    const completionPercentage = (paidInstallments / selectedLoan.noOfInstallments) * 100;
    
    return {
      paidInstallments,
      pendingInstallments,
      overdueInstallments,
      totalPaid,
      totalInterestPaid,
      totalPrincipalPaid,
      remainingBalance,
      completionPercentage,
    };
  };

  // Pagination
  const paginatedSchedule = emiSchedule.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  
  const totalPages = Math.ceil(emiSchedule.length / itemsPerPage);

  // Handle PDF export
  const handleExportPDF = async () => {
    if (!selectedLoan) return;
    
    try {
      const blob = await emiService.exportEMISchedulePDF(selectedLoan.loanCaseNo);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `EMI_Schedule_${selectedLoan.loanCaseNo}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      // Fallback: generate a simple text file
      generateTextExport();
    }
  };

  // Fallback text export
  const generateTextExport = () => {
    if (!selectedLoan || !emiSchedule.length) return;
    
    let content = `EMI Schedule for Loan: ${selectedLoan.loanCaseNo}\n`;
    content += `Member: ${selectedLoan.memberName} (${selectedLoan.memberNumber})\n`;
    content += `Loan Amount: ${formatCurrency(selectedLoan.loanAmount)}\n`;
    content += `Interest Rate: ${selectedLoan.rate}% p.a.\n`;
    content += `Tenure: ${selectedLoan.noOfInstallments} months\n\n`;
    
    content += 'Month\tDue Date\tEMI Amount\tPrincipal\tInterest\tBalance\tStatus\n';
    emiSchedule.forEach(item => {
      content += `${item.month}\t${item.dueDate}\t${item.emiAmount}\t${item.principalAmount}\t${item.interestAmount}\t${item.balance}\t${item.status}\n`;
    });
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `EMI_Schedule_${selectedLoan.loanCaseNo}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const summaryStats = getSummaryStats();

  return (
    <div className="h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex flex-col overflow-hidden">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-2 py-1.5 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="p-1 bg-white/20 rounded-md backdrop-blur-sm">
              <Calculator className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white">EMI Chart & Schedule</h1>
              <p className="text-blue-100 text-xs">Loan repayment schedule & payment status</p>
            </div>
          </div>
          <button
            onClick={() => window.close()}
            className="p-1 bg-white/20 text-white rounded-md hover:bg-white/30 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden p-1.5">
        <div className="max-w-7xl mx-auto h-full">
          <div className="grid grid-cols-12 gap-1.5 h-full overflow-y-auto scrollbar-hide">
            
            {/* Left Panel - Controls */}
            <div className="col-span-12 lg:col-span-4 xl:col-span-3 space-y-1.5">
          
          {/* Member Selection */}
          <div className="bg-white rounded-md shadow-md border border-blue-100 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-2 py-1.5">
              <div className="flex items-center gap-1">
                <User className="w-3 h-3 text-white" />
                <h2 className="text-white font-semibold text-xs">Member Selection</h2>
              </div>
            </div>
            
            <div className="p-2">
              <div className="flex gap-1">
                <input
                  type="text"
                  value={memberNumber}
                  onChange={handleMemberNumberChange}
                  onBlur={handleMemberNumberBlur}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter member number"
                  className="flex-1 px-2 py-1.5 border border-gray-300 rounded-l text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  onClick={() => setShowMemberLookup(true)}
                  className="px-2 py-1.5 bg-blue-600 text-white rounded-r hover:bg-blue-700 text-xs flex items-center gap-1"
                  title="Search members"
                >
                  <Search className="w-3 h-3" />
                </button>
              </div>
              
              {selectedMember && (
                <div className="bg-blue-50 rounded-md p-2 mt-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-blue-900 text-xs">{selectedMember.memberName}</p>
                      <p className="text-blue-700 text-xs">#{selectedMember.memberNo}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-blue-700">Office: {selectedMember.officeNo}</p>
                      <p className="text-xs text-blue-600">{selectedMember.officeName}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Loan Selection */}
          {selectedMember && memberLoans.length > 0 && (
            <div className="bg-white rounded-md shadow-md border border-blue-100 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-2 py-1.5">
                <div className="flex items-center gap-1">
                  <FileText className="w-3 h-3 text-white" />
                  <h2 className="text-white font-semibold text-xs">Select Loan</h2>
                </div>
              </div>
              
              <div className="p-2 space-y-1.5 max-h-48 overflow-y-auto scrollbar-hide">
                {memberLoans.map((loan) => (
                  <div
                    key={loan.loanCaseNo}
                    onClick={() => handleLoanSelect(loan)}
                    className={`p-2 rounded-md border cursor-pointer transition-all text-xs ${
                      selectedLoan?.loanCaseNo === loan.loanCaseNo
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-blue-200 hover:border-blue-300 hover:bg-blue-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-blue-900">{loan.loanCaseNo}</span>
                      <span className="text-xs bg-blue-100 text-blue-800 px-1 py-0.5 rounded">
                        {getLoanTypeName(loan.loanType)}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1 text-xs">
                      <div>
                        <span className="text-blue-600">Amount:</span>
                        <span className="ml-1 font-medium text-blue-900">{formatCurrency(loan.loanAmount)}</span>
                      </div>
                      <div>
                        <span className="text-blue-600">Rate:</span>
                        <span className="ml-1 font-medium text-blue-900">{loan.rate}%</span>
                      </div>
                      <div>
                        <span className="text-blue-600">EMI:</span>
                        <span className="ml-1 font-medium text-green-600">{formatCurrency(loan.installmentAmount)}</span>
                      </div>
                      <div>
                        <span className="text-blue-600">Balance:</span>
                        <span className="ml-1 font-medium text-orange-600">{formatCurrency(loan.balance)}</span>
                      </div>
                    </div>
                    <p className="text-xs text-blue-600 mt-1 truncate">{loan.purpose}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

            </div>

            {/* Right Panel - Schedule & Summary */}
            <div className="col-span-12 lg:col-span-8 xl:col-span-9 space-y-1.5">
              
              {/* Loan Summary */}
              {selectedLoan && summaryStats && (
                <div className="bg-white rounded-md shadow-md border border-blue-100 overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-2 py-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <TrendingUp className="w-3 h-3 text-white" />
                        <h2 className="text-white font-semibold text-xs">Loan Summary</h2>
                      </div>
                      <button
                        onClick={() => setExpandedSummary(!expandedSummary)}
                        className="text-white hover:text-blue-100 transition-colors"
                      >
                        {expandedSummary ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>
                  
                  {expandedSummary && (
                    <div className="p-2">
                      {/* Key Metrics */}
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 mb-2">
                        <div className="bg-green-50 p-2 rounded-md border border-green-200">
                          <div className="flex items-center gap-1 mb-1">
                            <CheckCircle className="w-3 h-3 text-green-600" />
                            <span className="text-xs font-medium text-green-700">Paid</span>
                          </div>
                          <p className="text-sm font-bold text-green-800">{summaryStats.paidInstallments}</p>
                          <p className="text-xs text-green-600">{formatCurrency(summaryStats.totalPaid)}</p>
                        </div>
                        
                        <div className="bg-yellow-50 p-2 rounded-md border border-yellow-200">
                          <div className="flex items-center gap-1 mb-1">
                            <Clock className="w-3 h-3 text-yellow-600" />
                            <span className="text-xs font-medium text-yellow-700">Pending</span>
                          </div>
                          <p className="text-sm font-bold text-yellow-800">{summaryStats.pendingInstallments}</p>
                          <p className="text-xs text-yellow-600">Installments</p>
                        </div>
                        
                        <div className="bg-red-50 p-2 rounded-md border border-red-200">
                          <div className="flex items-center gap-1 mb-1">
                            <AlertCircle className="w-3 h-3 text-red-600" />
                            <span className="text-xs font-medium text-red-700">Overdue</span>
                          </div>
                          <p className="text-sm font-bold text-red-800">{summaryStats.overdueInstallments}</p>
                          <p className="text-xs text-red-600">Installments</p>
                        </div>
                        
                        <div className="bg-blue-50 p-2 rounded-md border border-blue-200">
                          <div className="flex items-center gap-1 mb-1">
                            <DollarSign className="w-3 h-3 text-blue-600" />
                            <span className="text-xs font-medium text-blue-700">Balance</span>
                          </div>
                          <p className="text-sm font-bold text-blue-800">{formatCurrency(summaryStats.remainingBalance)}</p>
                          <p className="text-xs text-blue-600">Remaining</p>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mb-2">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium text-blue-700">Progress</span>
                          <span className="text-xs text-blue-600">{summaryStats.completionPercentage.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-blue-200 rounded-full h-1.5">
                          <div 
                            className="bg-blue-600 h-1.5 rounded-full transition-all duration-300" 
                            style={{ width: `${summaryStats.completionPercentage}%` }}
                          ></div>
                        </div>
                      </div>

                      {/* Breakdown */}
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <h3 className="text-xs font-semibold text-blue-700 mb-1">Payment Breakdown</h3>
                          <div className="space-y-0.5">
                            <div className="flex justify-between">
                              <span className="text-blue-600">Principal:</span>
                              <span className="font-medium text-blue-800">{formatCurrency(summaryStats.totalPrincipalPaid)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-blue-600">Interest:</span>
                              <span className="font-medium text-orange-600">{formatCurrency(summaryStats.totalInterestPaid)}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div>
                          <h3 className="text-xs font-semibold text-blue-700 mb-1">Loan Details</h3>
                          <div className="space-y-0.5">
                            <div className="flex justify-between">
                              <span className="text-blue-600">Amount:</span>
                              <span className="font-medium text-blue-800">{formatCurrency(selectedLoan.loanAmount)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-blue-600">Rate:</span>
                              <span className="font-medium text-blue-800">{selectedLoan.rate}%</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-blue-600">Tenure:</span>
                              <span className="font-medium text-blue-800">{selectedLoan.noOfInstallments}m</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* EMI Schedule */}
              {selectedLoan && emiSchedule.length > 0 && (
                <div className="bg-white rounded-md shadow-md border border-blue-100 flex flex-col overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-2 py-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-white" />
                        <h2 className="text-white font-semibold text-xs">
                          EMI Schedule ({emiSchedule.length})
                        </h2>
                      </div>
                      <button 
                        onClick={handleExportPDF}
                        className="flex items-center gap-1 text-xs text-blue-100 hover:text-white px-1.5 py-0.5 rounded border border-white/20 hover:bg-white/10 transition-colors"
                      >
                        <Download className="w-3 h-3" />
                        Export
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 overflow-hidden">
                    {/* Desktop Table */}
                    <div className="hidden md:block overflow-y-auto scrollbar-hide max-h-96">
                      <table className="w-full text-xs">
                        <thead className="bg-blue-50 sticky top-0">
                          <tr>
                            <th className="px-2 py-1.5 text-left font-medium text-blue-700">#</th>
                            <th className="px-2 py-1.5 text-left font-medium text-blue-700">Due Date</th>
                            <th className="px-2 py-1.5 text-right font-medium text-blue-700">EMI</th>
                            <th className="px-2 py-1.5 text-right font-medium text-blue-700">Principal</th>
                            <th className="px-2 py-1.5 text-right font-medium text-blue-700">Interest</th>
                            <th className="px-2 py-1.5 text-right font-medium text-blue-700">Balance</th>
                            <th className="px-2 py-1.5 text-center font-medium text-blue-700">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-blue-100">
                          {paginatedSchedule.map((item) => (
                            <tr key={item.month} className="hover:bg-blue-50 transition-colors">
                              <td className="px-2 py-1.5 font-medium text-blue-900">{item.month}</td>
                              <td className="px-2 py-1.5 text-blue-800">{item.dueDate}</td>
                              <td className="px-2 py-1.5 text-right font-medium text-blue-900">{formatCurrency(item.emiAmount)}</td>
                              <td className="px-2 py-1.5 text-right text-blue-600">{formatCurrency(item.principalAmount)}</td>
                              <td className="px-2 py-1.5 text-right text-orange-600">{formatCurrency(item.interestAmount)}</td>
                              <td className="px-2 py-1.5 text-right font-medium text-blue-900">{formatCurrency(item.balance)}</td>
                              <td className="px-2 py-1.5 text-center">
                                <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium ${
                                  item.status === 'Paid' 
                                    ? 'bg-green-100 text-green-800' 
                                    : item.status === 'Overdue'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                  {item.status === 'Paid' && <CheckCircle className="w-2 h-2 mr-0.5" />}
                                  {item.status === 'Overdue' && <AlertCircle className="w-2 h-2 mr-0.5" />}
                                  {item.status === 'Pending' && <Clock className="w-2 h-2 mr-0.5" />}
                                  {item.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="md:hidden p-2 space-y-1.5 max-h-96 overflow-y-auto scrollbar-hide">
                      {paginatedSchedule.map((item) => (
                        <div key={item.month} className="border border-blue-200 rounded-md p-2">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="font-semibold text-blue-900 text-xs">#{item.month}</span>
                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium ${
                              item.status === 'Paid' 
                                ? 'bg-green-100 text-green-800' 
                                : item.status === 'Overdue'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {item.status}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-1 text-xs">
                            <div>
                              <span className="text-blue-600">Due:</span>
                              <span className="ml-1 font-medium text-blue-900">{item.dueDate}</span>
                            </div>
                            <div>
                              <span className="text-blue-600">EMI:</span>
                              <span className="ml-1 font-medium text-blue-900">{formatCurrency(item.emiAmount)}</span>
                            </div>
                            <div>
                              <span className="text-blue-600">Principal:</span>
                              <span className="ml-1 font-medium text-blue-600">{formatCurrency(item.principalAmount)}</span>
                            </div>
                            <div>
                              <span className="text-blue-600">Interest:</span>
                              <span className="ml-1 font-medium text-orange-600">{formatCurrency(item.interestAmount)}</span>
                            </div>
                            <div className="col-span-2">
                              <span className="text-blue-600">Balance:</span>
                              <span className="ml-1 font-medium text-blue-900">{formatCurrency(item.balance)}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-between px-2 py-1.5 border-t border-blue-200 bg-blue-50">
                        <div className="text-xs text-blue-600">
                          {((currentPage - 1) * itemsPerPage) + 1}-{Math.min(currentPage * itemsPerPage, emiSchedule.length)} of {emiSchedule.length}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                            disabled={currentPage === 1}
                            className="px-2 py-0.5 text-xs border border-blue-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-100 transition-colors"
                          >
                            Prev
                          </button>
                          <span className="text-xs text-blue-600 px-1">
                            {currentPage}/{totalPages}
                          </span>
                          <button
                            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                            disabled={currentPage === totalPages}
                            className="px-2 py-0.5 text-xs border border-blue-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-100 transition-colors"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Error Display */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-2">
                  <div className="flex items-center gap-1">
                    <AlertCircle className="w-4 h-4 text-red-600" />
                    <p className="text-red-800 font-medium text-xs">Error</p>
                  </div>
                  <p className="text-red-700 text-xs mt-0.5">{error}</p>
                </div>
              )}

              {/* Loading State */}
              {loading && (
                <div className="bg-white rounded-md shadow-md border border-blue-100 p-4">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
                    <p className="text-blue-600 text-xs">Loading...</p>
                  </div>
                </div>
              )}

              {/* Empty State */}
              {!selectedMember && !loading && !error && (
                <div className="bg-white rounded-md shadow-md border border-blue-100 p-6">
                  <div className="text-center">
                    <div className="p-3 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full mb-3 w-fit mx-auto">
                      <Calculator className="w-8 h-8 text-blue-600" />
                    </div>
                    <h3 className="text-sm font-medium text-blue-900 mb-1">EMI Chart & Schedule</h3>
                    <p className="text-blue-600 text-xs mb-3">Select a member to view loan EMI schedule and payment status</p>
                    <div className="text-xs text-blue-600 bg-blue-50 p-2 rounded border border-blue-200">
                      <strong>Features:</strong> Member search • Loan selection • EMI calculation • Payment tracking • Export
                    </div>
                  </div>
                </div>
              )}

              {/* No Loans State */}
              {selectedMember && memberLoans.length === 0 && !loading && (
                <div className="bg-white rounded-md shadow-md border border-blue-100 p-6">
                  <div className="text-center">
                    <div className="p-3 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full mb-3 w-fit mx-auto">
                      <FileText className="w-8 h-8 text-blue-600" />
                    </div>
                    <h3 className="text-sm font-medium text-blue-900 mb-1">No Loans Found</h3>
                    <p className="text-blue-600 text-xs">This member doesn't have any active or pending loans.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Member Lookup Modal */}
      {showMemberLookup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-4/5 flex flex-col">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-3 py-2 rounded-t-lg flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-white" />
                <h3 className="text-sm font-semibold text-white">Select Member</h3>
              </div>
              <button
                onClick={() => setShowMemberLookup(false)}
                className="text-blue-100 hover:text-white p-1 rounded hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <MemberLookup
                isModal={true}
                onSelect={handleMemberSelect}
                onClose={() => setShowMemberLookup(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EMIChart;
