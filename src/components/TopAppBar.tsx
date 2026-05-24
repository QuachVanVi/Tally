import React from 'react';

interface TopAppBarProps {
  onMenuClick?: () => void;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({ onMenuClick }) => {
  return (
    <header className="sticky top-0 w-full z-40 flex items-center justify-between px-margin-main h-14 bg-surface dark:bg-on-background border-b border-outline-variant dark:border-outline pt-safe">
      <button 
        onClick={onMenuClick}
        className="text-on-surface-variant dark:text-outline hover:bg-surface-variant transition-colors p-2 -ml-2 rounded-full focus:outline-none focus:ring-2 focus:ring-primary active:scale-95"
      >
        <span className="material-symbols-outlined" data-icon="menu">menu</span>
      </button>
      <h1 className="text-headline-sm font-headline-sm font-bold text-on-surface dark:text-on-background tracking-tight absolute left-1/2 transform -translate-x-1/2">Tally</h1>
      <div className="h-8 w-8 rounded-full bg-primary-fixed flex items-center justify-center text-primary font-label-md overflow-hidden ring-1 ring-outline-variant">
        <span className="material-symbols-outlined text-[20px]" data-icon="person">person</span>
      </div>
    </header>
  );
};
