import React, { useState, useEffect } from 'react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';

interface InputBarProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  onVoiceCommand: (command: string) => boolean;
}

const InputBar: React.FC<InputBarProps> = ({ onSendMessage, isLoading, onVoiceCommand }) => {
  const [inputValue, setInputValue] = useState('');

  const handleFinalTranscript = (transcript: string) => {
    const isCommand = onVoiceCommand(transcript);
    if (isCommand) {
      setInputValue('');
      stopListening();
    }
  };

  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition({ onFinalTranscript: handleFinalTranscript });

  useEffect(() => {
    if (transcript) {
      setInputValue(transcript);
    }
  }, [transcript]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && !isLoading) {
      onSendMessage(inputValue);
      setInputValue('');
      if(isListening) {
        stopListening();
      }
    }
  };
  
  const handleMicClick = () => {
      if (isListening) {
          stopListening();
      } else {
          startListening();
      }
  }

  const getPlaceholderText = () => {
      if (isLoading) return "JARVISAIassist is thinking...";
      if (isListening) return "Listening...";
      return "Ask me anything...";
  }

  return (
    <footer className="bg-slate-800/80 backdrop-blur-sm p-4 border-t border-cyan-500/30 flex-shrink-0">
      <form onSubmit={handleSubmit} className="flex items-center gap-3">
        {browserSupportsSpeechRecognition && (
            <button
                type="button"
                onClick={handleMicClick}
                disabled={isLoading}
                className={`text-white font-bold p-2 rounded-full transition-all duration-200 flex items-center justify-center w-10 h-10 flex-shrink-0
                    ${isListening ? 'bg-red-500 hover:bg-red-400' : 'bg-slate-600 hover:bg-slate-500'}
                    ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
                `}
                aria-label={isListening ? 'Stop listening' : 'Start listening'}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm-1 4a4 4 0 108 0V4a4 4 0 10-8 0v4zM2.5 9.5a.5.5 0 01.5.5v1a7 7 0 007 7h1a7 7 0 007-7v-1a.5.5 0 011 0v1a8 8 0 01-8 8h-1a8 8 0 01-8-8v-1a.5.5 0 01.5-.5z" clipRule="evenodd" />
                </svg>
            </button>
        )}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={getPlaceholderText()}
          disabled={isLoading}
          className="w-full bg-slate-700 border border-slate-600 rounded-full py-2 px-4 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
          autoComplete="off"
        />
        <button
          type="submit"
          disabled={isLoading || !inputValue.trim()}
          className="bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold p-2 rounded-full transition-all duration-200 flex items-center justify-center w-10 h-10 flex-shrink-0"
          aria-label="Send message"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
          </svg>
        </button>
      </form>
    </footer>
  );
};

export default InputBar;