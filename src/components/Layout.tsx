import React, { useState } from 'react';
import { TopAppBar } from './TopAppBar';
import { Outlet, NavLink } from 'react-router-dom';
import { BottomNavBar } from './BottomNavBar';
import { useAuth } from '../contexts/AuthContext';

export const Layout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="relative min-h-screen flex flex-col overflow-x-hidden">
      <TopAppBar onMenuClick={() => setIsSidebarOpen(true)} />
      
      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-50 transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Drawer */}
      <div className={`fixed top-0 left-0 h-full w-64 bg-surface shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-outline-variant">
          <h2 className="text-headline-sm font-headline-sm font-bold text-primary">Tally Menu</h2>
          <p className="text-body-sm text-on-surface-variant mt-1">{user?.email}</p>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4 flex flex-col gap-2 px-2">
          <NavLink 
            to="/" 
            end
            onClick={() => setIsSidebarOpen(false)}
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${isActive ? 'bg-primary-container text-on-primary-container font-semibold' : 'text-on-surface hover:bg-surface-container-low'}`}
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>dashboard</span>
            Dashboard
          </NavLink>

          <NavLink 
            to="/calendar" 
            onClick={() => setIsSidebarOpen(false)}
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${isActive ? 'bg-primary-container text-on-primary-container font-semibold' : 'text-on-surface hover:bg-surface-container-low'}`}
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>calendar_month</span>
            Calendar
          </NavLink>
          
          <NavLink 
            to="/history" 
            onClick={() => setIsSidebarOpen(false)}
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${isActive ? 'bg-primary-container text-on-primary-container font-semibold' : 'text-on-surface hover:bg-surface-container-low'}`}
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>history</span>
            History
          </NavLink>
          
          <NavLink 
            to="/settings" 
            onClick={() => setIsSidebarOpen(false)}
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${isActive ? 'bg-primary-container text-on-primary-container font-semibold' : 'text-on-surface hover:bg-surface-container-low'}`}
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>settings</span>
            Settings
          </NavLink>
        </nav>
      </div>
      
      <main className="flex-1 overflow-y-auto pb-24 px-margin-main pt-6 relative z-0">
        <Outlet />
      </main>
      
      <BottomNavBar />
    </div>
  );
};
