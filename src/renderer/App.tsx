// src/renderer/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from '../pages/dashboard';
import LoanApplication from '../service/Administration/loan/Loan Application/page/LoanApplication';
import ChangeLoanSurety from '../service/Administration/loan/Change Loan Surety/pages/ChangeLoanSurety';
import InterestCalculationPosting from '../service/Administration/loan/Interest Calculation Posting/page/InterestCalculationPosting';
import DayEnd from '../service/Administration/DayEnd/page/DayEnd';
import InterestCalculation from '../service/Administration/InterestCalculation/page/InterestCalculation';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/loan-application" element={<LoanApplication />} />
        <Route path="/change-loan-surety" element={<ChangeLoanSurety />} />
        <Route path="/interest-calculation-posting" element={<InterestCalculationPosting />} />
        <Route path="/day-end" element={<DayEnd />} />
        <Route path="/interest-calculation" element={<InterestCalculation />} />
      </Routes>
    </Router>
  );
}

export default App;