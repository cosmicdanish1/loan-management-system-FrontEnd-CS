import React, { useState, useRef, useEffect } from 'react'
import Navbar from '../../components/Navbar'
import './Dashboard.scss'

const Dashboard: React.FC = () => {

  return (
    <div className="dashboard">
      {/* Top Navigation Bar */}
     <Navbar />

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
