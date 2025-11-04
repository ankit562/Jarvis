import React from 'react';

interface HeaderProps {
    onOpenSettings: () => void;
    searchQuery: string;
    onSearchChange: (query: string) => void;
}

const Header: React.FC<HeaderProps> = ({ 
    onOpenSettings, 
    searchQuery, 
    onSearchChange,
}) => {

  return (
    <header className="bg-slate-900/80 backdrop-blur-sm p-4 text-center border-b border-cyan-500/30 shadow-lg flex-shrink-0 flex justify-between items-center gap-4">
      <div className="flex-1 flex items-center justify-start relative">
         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input 
            type="search"
            placeholder="Search messages..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full max-w-xs bg-slate-800 border border-slate-700 rounded-full py-1.5 pl-10 pr-4 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all text-sm"
        />
      </div>
      <div className="flex flex-col items-center">
        <h1 className="text-xl font-bold tracking-wider text-cyan-400 drop-shadow-[0_0_8px_rgba(45,212,191,0.7)]">
          JARVISAIassist
        </h1>
        <p className="text-xs text-slate-400 tracking-widest">PERSONAL AI ASSISTANT</p>
      </div>
      <div className="flex-1 flex justify-end items-center gap-2">
        <button onClick={onOpenSettings} className="text-slate-400 hover:text-cyan-400 transition-colors w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-700" aria-label="Open settings">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      </div>
    </header>
  );
};

export default Header;
