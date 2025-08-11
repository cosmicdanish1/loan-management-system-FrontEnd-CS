import React from 'react'
import './Dashboard.scss'

const Dashboard: React.FC = () => {
  return (
    <div className="dashboard">
      {/* Top Navigation Bar */}
      <nav className="top-navbar">
        <div className="nav-container">
          <div className="nav-brand">
            <h1>Loan Management System</h1>
          </div>
          <div className="nav-menu">
            <ul className="nav-list">
              <li><a href="#" className="nav-link">File</a></li>
              <li><a href="#" className="nav-link">Administration</a></li>
              <li><a href="#" className="nav-link">Masters</a></li>
              <li><a href="#" className="nav-link">Transaction</a></li>
              <li><a href="#" className="nav-link">Reports</a></li>
              <li><a href="#" className="nav-link">Refresh</a></li>
              <li><a href="#" className="nav-link">Utility</a></li>
              <li><a href="#" className="nav-link">Help</a></li>
              <li><a href="#" className="nav-link">Exit</a></li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="main-content">
        <div className="content-container">
          <h2>Welcome to Loan Management System</h2>
          <p>This is a clean, minimal interface ready for your custom design.</p>
        </div>
      </main>
    </div>
  )
}

export default Dashboard
