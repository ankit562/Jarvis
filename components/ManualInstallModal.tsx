import React from 'react';

interface ManualInstallModalProps {
  onClose: () => void;
}

const ManualInstallModal: React.FC<ManualInstallModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 transition-opacity" aria-modal="true" role="dialog">
      <div className="bg-slate-800 rounded-lg shadow-2xl p-6 w-full max-w-sm mx-4 text-white border border-cyan-500/30 transform transition-all text-center">
        <div className="flex justify-end -mt-2 -mr-2">
             <button onClick={onClose} className="text-slate-400 hover:text-white" aria-label="Close instructions">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
        <h2 className="text-xl font-bold text-cyan-400 mb-4">Install JARVISAIassist</h2>
        <p className="text-slate-300 mb-4">To install the app, open your browser's menu (usually three dots or lines in the top-right corner).</p>
        
        <p className="text-slate-300">Then, look for an option like "Install JARVISAIassist" or "Add to Home Screen".</p>
      </div>
    </div>
  );
};

export default ManualInstallModal;
