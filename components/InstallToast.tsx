import React from 'react';

interface InstallToastProps {
  onInstall: () => void;
  onDismiss: () => void;
}

const InstallToast: React.FC<InstallToastProps> = ({ onInstall, onDismiss }) => {
  return (
    <div className="fixed bottom-4 right-4 z-50 animate-fade-in-up">
      <div className="bg-slate-700 border border-cyan-500/30 rounded-lg shadow-2xl p-4 w-full max-w-sm mx-4 text-white">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          </div>
          <div className="flex-grow">
            <h3 className="font-bold">Install JARVISAIassist</h3>
            <p className="text-sm text-slate-300">Get a faster, full-screen experience by adding this app to your home screen.</p>
          </div>
          <div className="flex-shrink-0">
            <button onClick={onDismiss} className="text-slate-400 hover:text-white" aria-label="Dismiss install prompt">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
            <button onClick={onDismiss} className="py-1 px-3 text-sm rounded-md bg-slate-600 hover:bg-slate-500 transition-colors">
                Not now
            </button>
            <button onClick={onInstall} className="py-1 px-3 text-sm rounded-md bg-cyan-500 hover:bg-cyan-400 transition-colors font-semibold">
                Install
            </button>
        </div>
      </div>
      <style>{`
        @keyframes fade-in-up {
          0% {
            opacity: 0;
            transform: translateY(20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default InstallToast;
