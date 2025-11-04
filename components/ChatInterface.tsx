import React, { useRef, useEffect } from 'react';
import type { ChatMessage } from '../types';
import Message from './Message';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  isLoading: boolean;
  searchQuery: string;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, isLoading, searchQuery }) => {
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  return (
    <main className="flex-grow p-4 overflow-y-auto">
      <div className="flex flex-col gap-4">
        {messages.map((msg, index) => (
          <Message key={index} message={msg} searchQuery={searchQuery} />
        ))}
        {isLoading && <Message message={{ role: 'model', text: '' }} isLoading={true} />}
        <div ref={messagesEndRef} />
      </div>
    </main>
  );
};

export default ChatInterface;