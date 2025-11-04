import React, { useState, useEffect } from 'react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newInstruction: string) => void;
  currentInstruction: string;
  currentVoice: string;
  onVoiceChange: (voice: string) => void;
  showInstallButton: boolean;
  onInstallClick: () => void;
}

const STORAGE_KEY_INSTRUCTION = 'jarvisaiassist-system-instruction';
const VOICES = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'];

const SettingsModal: React.FC<SettingsModalProps> = ({ 
    isOpen, 
    onClose, 
    onSave, 
    currentInstruction, 
    currentVoice, 
    onVoiceChange,
    showInstallButton,
    onInstallClick
}) => {
  const [instruction, setInstruction] = useState(currentInstruction);

  useEffect(() => {
    if (isOpen) {
      // On open, sync with local storage, falling back to the active instruction.
      setInstruction(localStorage.getItem(STORAGE_KEY_INSTRUCTION) || currentInstruction);
    }
  }, [currentInstruction, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(instruction);
    onClose();
  };

  const handleInstructionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newInstruction = e.target.value;
    setInstruction(newInstruction);
    localStorage.setItem(STORAGE_KEY_INSTRUCTION, newInstruction); // Auto-save on change
  };
  
  const handleCancel = () => {
    // On cancel, revert local storage to match the active session's instruction
    localStorage.setItem(STORAGE_KEY_INSTRUCTION, currentInstruction);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 transition-opacity" aria-modal="true" role="dialog">
      <div className="bg-slate-800 rounded-lg shadow-2xl p-6 w-full max-w-lg mx-4 text-white border border-cyan-500/30 transform transition-all">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-cyan-400">Customize JARVISAIassist</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white" aria-label="Close settings">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="mb-4">
            <label htmlFor="voice-select" className="block text-slate-300 mb-2 text-sm font-medium">Voice</label>
            <select
              id="voice-select"
              value={currentVoice}
              onChange={(e) => onVoiceChange(e.target.value)}
              className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all text-sm"
            >
              {VOICES.map(voice => <option key={voice} value={voice}>{voice}</option>)}
            </select>
        </div>

        <div className="mb-6">
            <label htmlFor="system-instruction" className="block text-slate-300 mb-2 text-sm font-medium">System Instructions</label>
            <p className="text-slate-400 mb-2 text-xs">Edit the instructions below to change JARVISAIassist's personality. Changes are saved automatically.</p>
            <textarea
              id="system-instruction"
              value={instruction}
              onChange={handleInstructionChange}
              className="w-full h-48 bg-slate-700 border border-slate-600 rounded-md p-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all text-sm"
              placeholder="e.g., You are a pirate captain..."
            />
        </div>

        {showInstallButton && (
            <div className="mb-6">
                 <button onClick={onInstallClick} className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-md bg-slate-700 hover:bg-slate-600 transition-colors font-semibold text-slate-100">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Install App
                </button>
            </div>
        )}

        <div className="flex justify-end gap-4">
          <button onClick={handleCancel} className="py-2 px-4 rounded-md bg-slate-600 hover:bg-slate-500 transition-colors">
            Cancel
          </button>
          <button onClick={handleSave} className="py-2 px-4 rounded-md bg-cyan-500 hover:bg-cyan-400 transition-colors font-semibold">
            Save & Restart
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
