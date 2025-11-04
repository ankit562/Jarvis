import React from 'react';
import type { ChatMessage } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface MessageProps {
  message: ChatMessage;
  isLoading?: boolean;
  searchQuery?: string;
}

const Message: React.FC<MessageProps> = ({ message, isLoading = false, searchQuery = '' }) => {
  const isUser = message.role === 'user';

  const containerClasses = `flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`;

  const messageClasses = `max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-2xl shadow-md break-words transition-all duration-300 ${
    isUser
      ? 'bg-blue-600 text-white rounded-br-lg'
      : 'bg-slate-700 text-slate-100 rounded-bl-lg'
  }`;
  
  const avatarClasses = `w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
    isUser ? 'bg-blue-400' : 'bg-cyan-500'
  }`;
  
  const getHighlightedText = (text: string, highlight: string) => {
    if (!highlight.trim()) {
      return <>{text}</>;
    }
    const regex = new RegExp(`(${highlight})`, 'gi');
    const parts = text.split(regex);
    return (
      <>
        {parts.map((part, i) =>
          part.toLowerCase() === highlight.toLowerCase() ? (
            <mark key={i} className="bg-cyan-400 text-slate-900 rounded px-1">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </>
    );
  };


  return (
    <div className={containerClasses}>
      {!isUser && (
        <div className={avatarClasses}>
          <span>D</span>
        </div>
      )}
      <div className={messageClasses}>
        {isLoading ? <LoadingSpinner /> : <p className="text-sm leading-relaxed">{getHighlightedText(message.text, searchQuery)}</p>}
      </div>
       {isUser && (
        <div className={avatarClasses}>
          <span>U</span>
        </div>
      )}
    </div>
  );
};

export default Message;