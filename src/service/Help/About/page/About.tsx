import React, { useEffect } from 'react';
import './About.css';

const About: React.FC = () => {
  useEffect(() => {
    // 8-bit animation effect
    const letters = document.querySelectorAll('.pixel-letter');
    letters.forEach((letter, index) => {
      (letter as HTMLElement).style.animationDelay = `${index * 0.1}s`;
    });
  }, []);

  const renderPixelText = (text: string, className: string = '') => {
    return (
      <div className={`flex justify-center mb-6 ${className}`}>
        {text.split('').map((char, index) => (
          <span 
            key={index} 
            className="pixel-letter inline-block text-4xl md:text-5xl font-bold text-indigo-700 opacity-0 transform -translate-y-4"
            style={{
              textShadow: '2px 2px 0px #4f46e5',
              animation: 'pixelRise 0.5s ease-out forwards',
              animationDelay: `${index * 0.1}s`,
              fontFamily: '"Press Start 2P", cursive, monospace'
            }}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white p-6">
      <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        {renderPixelText('BICAN PVT LTD')}
        
        <div className="pixel-box rounded-xl p-8 mb-8 relative overflow-hidden">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">Loan Management System</h2>
            <p className="text-indigo-600 font-mono">v1.0.0</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3 border-b-2 border-indigo-200 pb-2">
                Company Info
              </h3>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start">
                  <span className="text-indigo-500 mr-2">•</span>
                  <span>Established: 2025</span>
                </li>
                <li className="flex items-start">
                  <span className="text-indigo-500 mr-2">•</span>
                  <span>Location: India</span>
                </li>
                <li className="flex items-start">
                  <span className="text-indigo-500 mr-2">•</span>
                  <span>Employees: 50+</span>
                </li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3 border-b-2 border-indigo-200 pb-2">
                Contact Us
              </h3>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start">
                  <span className="text-indigo-500 mr-2">•</span>
                  <span>Email: support@bican.com</span>
                </li>
                <li className="flex items-start">
                  <span className="text-indigo-500 mr-2">•</span>
                  <span>Phone: +91 12345 67890</span>
                </li>
                <li className="flex items-start">
                  <span className="text-indigo-500 mr-2">•</span>
                  <span>Website: www.bican.com</span>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="mt-8 pt-6 border-t border-indigo-100 text-center">
            <p className="text-gray-500 text-sm">
              © {new Date().getFullYear()} Bican Private Limited. All rights reserved.
            </p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {['Security', 'Reliability', 'Innovation', 'Support'].map((item, index) => (
            <div 
              key={index}
              className="bg-white p-4 rounded-lg shadow-sm border border-indigo-50 hover:shadow-md transition-transform hover:scale-105"
            >
              <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <span className="text-indigo-600 text-xl">
                  {index === 0 ? '🔒' : index === 1 ? '⚡' : index === 2 ? '💡' : '🛠️'}
                </span>
              </div>
              <h4 className="font-medium text-gray-700">{item}</h4>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default About;
