import React from 'react';

interface IosInstallModalProps {
  onClose: () => void;
}

const IosInstallModal: React.FC<IosInstallModalProps> = ({ onClose }) => {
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
        <p className="text-slate-300 mb-4">To install the app, tap the Share button in your browser's toolbar.</p>
        <div className="flex justify-center my-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-400">
                <path d="M12 5L12 17"></path>
                <path d="M8 9L12 5L16 9"></path>
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            </svg>
        </div>
        <p className="text-slate-300">Then, scroll down and tap 'Add to Home Screen'.</p>
      </div>
    </div>
  );
};

export default IosInstallModal;