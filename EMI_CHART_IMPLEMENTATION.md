# EMI Chart Implementation Guide

## Overview
The EMI Chart component provides a comprehensive view of loan repayment schedules with payment status tracking. It integrates with the existing loan management system to display amortization schedules and payment history.

## Features Implemented

### 1. Member Selection
- **Member Lookup**: Search members by member number or name
- **Real-time Search**: API integration with member search endpoint
- **Member Details Display**: Shows member name, number, basic pay, and office

### 2. Loan Selection
- **Multiple Loans Support**: Display all active and pending loans for a member
- **Loan Details**: Shows loan case number, type, amount, rate, EMI, and balance
- **Loan Type Display**: Converts loan codes (ALN, RLN, etc.) to readable names

### 3. EMI Schedule Generation
- **Amortization Schedule**: Complete month-by-month breakdown
- **Payment Status Integration**: Uses demand_master table to show payment status
- **Real Payment Tracking**: Shows Paid, Pending, and Overdue status
- **Balance Calculation**: Accurate remaining balance after each payment

### 4. Visual Summary
- **Progress Tracking**: Visual progress bar showing loan completion percentage
- **Payment Statistics**: Summary of paid, pending, and overdue installments
- **Financial Breakdown**: Total paid amounts for principal and interest
- **Key Metrics Cards**: Color-coded status indicators

### 5. Data Export
- **PDF Export**: Generate downloadable EMI schedule (with fallback)
- **Text Export**: Fallback text file export functionality
- **Complete Schedule**: Includes all loan and payment details

### 6. Responsive Design
- **Desktop Table View**: Complete tabular display with all columns
- **Mobile Card View**: Optimized card layout for mobile devices
- **Pagination**: Handles large schedules with pagination
- **Collapsible Sections**: Expandable summary sections

## Technical Implementation

### Frontend Components

#### Main Component: `EMIChart.tsx`
- **Location**: `Frontend/src/service/Utility/EMIChart/page/EMIChart.tsx`
- **Dependencies**: Lucide React icons, EMI service
- **State Management**: React hooks for component state

#### Service Layer: `emiService.ts`
- **Location**: `Frontend/src/services/emiService.ts`
- **API Integration**: Axios-based service for backend communication
- **Error Handling**: Comprehensive error handling with fallbacks

### Backend Implementation

#### New Endpoints Added
1. **GET** `/loans/master/:loanCaseNo/emi-schedule`
   - Generates EMI schedule with payment status
   - Integrates loan_master and demand_master tables
   - Returns complete schedule with summary statistics

#### Database Integration
- **loan_master**: Primary loan data source
- **demand_master**: Payment status tracking
- **member_master**: Member information
- **DemandMaster Entity**: New TypeORM entity for demand_master table

#### Service Methods
- `getEmiScheduleFromMaster()`: Main EMI schedule generation
- `getMemberLoansFromMaster()`: Fetch member loans
- `searchMemberLoans()`: Search across loan tables

## Database Schema Usage

### Primary Tables
```sql
-- Loan details
loan_master (mbno, loantype, loancaseno, loan_amt, rate, no_of_instal, instal_amt, balance)

-- Payment tracking
demand_master (mbno, demand_for_year, demand_for_month, aln_amount, rln_amount, etc.)

-- Member information
member_master (mbno, fullName, basic_pay, officeno, dept_name)
```

### Payment Status Logic
- **Paid**: When demand_master has amount > 0 for the loan type and month
- **Pending**: When no demand record exists for future months
- **Overdue**: When due date is past and no payment recorded

## API Endpoints

### Member Search
```typescript
GET /members/search?search={term}&limit=10
```

### Member Loans
```typescript
GET /loans/search/member-loans?memberNumber={memberNo}&status=all
```

### EMI Schedule
```typescript
GET /loans/master/{loanCaseNo}/emi-schedule
```

## Usage Instructions

### For Users
1. **Open EMI Chart**: Navigate to Utility > EMI Chart
2. **Search Member**: Click to search and select a member
3. **Select Loan**: Choose from available loans
4. **View Schedule**: Review the complete EMI schedule
5. **Export Data**: Download PDF or text export

### For Developers
1. **Component Integration**: Import EMIChart component
2. **Service Usage**: Use emiService for API calls
3. **Customization**: Modify styling and layout as needed
4. **Error Handling**: Implement proper error boundaries

## Configuration

### Environment Variables
- API base URL configured in `services/api.ts`
- Backend database connection in `.env`

### Styling
- Tailwind CSS classes for responsive design
- Color-coded status indicators
- Consistent with application theme

## Error Handling

### Frontend
- Network error handling with user-friendly messages
- Fallback calculations when API is unavailable
- Loading states and error displays

### Backend
- Proper HTTP status codes
- Detailed error messages
- Database connection error handling

## Performance Considerations

### Frontend
- Pagination for large schedules (12 items per page)
- Lazy loading of member search results
- Debounced search input

### Backend
- Efficient database queries with proper indexing
- Cached calculation results where appropriate
- Optimized TypeORM queries

## Future Enhancements

### Planned Features
1. **Real-time Updates**: WebSocket integration for payment updates
2. **Advanced Filters**: Filter by payment status, date ranges
3. **Bulk Operations**: Mass payment processing
4. **Analytics**: Payment trend analysis and charts
5. **Notifications**: Payment due reminders

### Technical Improvements
1. **Caching**: Redis caching for frequently accessed data
2. **Background Jobs**: Scheduled payment status updates
3. **Audit Trail**: Track all EMI schedule views and exports
4. **Performance Monitoring**: API response time tracking

## Testing

### Unit Tests
- Service method testing
- Component rendering tests
- API endpoint testing

### Integration Tests
- End-to-end user workflows
- Database integration testing
- Error scenario testing

## Deployment Notes

### Database Changes
- New DemandMaster entity requires database sync
- Ensure proper indexes on demand_master table
- Verify loan_master and member_master relationships

### Frontend Build
- Component is lazy-loaded in main App.tsx
- Route configured in navigation system
- Service dependencies properly imported

## Troubleshooting

### Common Issues
1. **No loans found**: Check member_master and loan_master data
2. **Payment status incorrect**: Verify demand_master data integrity
3. **API errors**: Check backend service status and database connection
4. **Export failures**: Verify file download permissions

### Debug Steps
1. Check browser console for JavaScript errors
2. Verify API responses in Network tab
3. Check backend logs for service errors
4. Validate database query results

## Support

For technical support or feature requests, refer to the main application documentation or contact the development team.