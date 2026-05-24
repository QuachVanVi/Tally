import React from 'react';
import { NavLink } from 'react-router-dom';

export const BottomNavBar: React.FC = () => {
  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center h-16 pb-safe bg-surface dark:bg-on-background border-t border-outline-variant dark:border-outline">
      <NavLink 
        to="/" 
        end
        className={({ isActive }) => 
          `flex flex-col items-center justify-center w-full h-full transition-colors ${
            isActive ? 'text-primary dark:text-primary-fixed-dim font-semibold scale-90 duration-150 relative' : 'text-on-surface-variant dark:text-outline hover:bg-surface-container-low dark:hover:bg-surface-variant'
          }`
        }
      >
        {({ isActive }) => (
          <>
            {isActive && <div className="absolute inset-x-0 top-0 h-1 bg-primary rounded-b-full opacity-100"></div>}
            <span className="material-symbols-outlined mb-1" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>dashboard</span>
            <span className="text-label-md font-label-md">Dashboard</span>
          </>
        )}
      </NavLink>

      <NavLink 
        to="/history" 
        className={({ isActive }) => 
          `flex flex-col items-center justify-center w-full h-full transition-colors ${
            isActive ? 'text-primary dark:text-primary-fixed-dim font-semibold scale-90 duration-150 relative' : 'text-on-surface-variant dark:text-outline hover:bg-surface-container-low dark:hover:bg-surface-variant'
          }`
        }
      >
        {({ isActive }) => (
          <>
            {isActive && <div className="absolute inset-x-0 top-0 h-1 bg-primary rounded-b-full opacity-100"></div>}
            <span className="material-symbols-outlined mb-1" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>history</span>
            <span className="text-label-md font-label-md">History</span>
          </>
        )}
      </NavLink>

      <NavLink 
        to="/settings" 
        className={({ isActive }) => 
          `flex flex-col items-center justify-center w-full h-full transition-colors ${
            isActive ? 'text-primary dark:text-primary-fixed-dim font-semibold scale-90 duration-150 relative' : 'text-on-surface-variant dark:text-outline hover:bg-surface-container-low dark:hover:bg-surface-variant'
          }`
        }
      >
        {({ isActive }) => (
          <>
            {isActive && <div className="absolute inset-x-0 top-0 h-1 bg-primary rounded-b-full opacity-100"></div>}
            <span className="material-symbols-outlined mb-1" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>settings</span>
            <span className="text-label-md font-label-md">Settings</span>
          </>
        )}
      </NavLink>
    </nav>
  );
};
