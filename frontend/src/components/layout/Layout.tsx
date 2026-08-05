import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';

export const Layout: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col">
      {/* Fixed Top Navigation Bar */}
      <Navbar />

      {/* Main Container with Fixed Left Sidebar */}
      <div className="flex flex-1 pt-16">
        <Sidebar />

        {/* Responsive Main Content Viewport */}
        <main className="flex-1 ml-64 p-6 overflow-y-auto min-h-[calc(100vh-4rem)]">
          <div className="max-w-7xl mx-auto space-y-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
