import React, { useState, useRef, useEffect } from 'react'
import Navbar from '../../components/navigation/Navbar'
import SubNavbar from '../../components/navigation/SubNavbar'


const Dashboard: React.FC = () => {

  return (
        <div className="relative flex flex-col min-h-screen font-sans overflow-hidden">
      {/* Top Navigation Bar */}
      <Navbar />

      {/* Sub Navigation Bar */}
      <SubNavbar />

      {/* Main Content Area */}
      <div className="flex-grow flex items-center justify-center">
        <main className="px-5 py-10">
         
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Welcome to the Loan Management System</h2>
           
        </main>
      </div>

      {/* Watermark */}
      <div className="absolute bottom-4 right-4 text-gray-400 text-sm font-medium">
        Bican Pvt Ltd
      </div>
    </div>
  )
}

export default Dashboard
