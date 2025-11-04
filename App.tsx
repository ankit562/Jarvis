import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { Chat } from '@google/genai';
import { ChatMessage } from './types';
import { getChatResponse, getTextToSpeech, getWeatherTool, fetchWeatherForCoords } from './services/geminiService';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import { useGeolocation } from './hooks/useGeolocation';
import Header from './components/Header';
import ChatInterface from './components/ChatInterface';
import InputBar from './components/InputBar';
import SettingsModal from './components/SettingsModal';
import IosInstallModal from './components/IosInstallModal';
import { GoogleGenAI } from '@google/genai';
import InstallToast from './components/InstallToast';
import ManualInstallModal from './components/ManualInstallModal';

const DEFAULT_SYSTEM_INSTRUCTION = "You are JARVISAIassist, a highly advanced AI personal assistant. Your responses must be extremely concise and direct, often just a few words. For example, if asked for the weather, respond with only the temperature and a brief condition, like '30° and clear, sir.' Avoid pleasantries and unnecessary detail unless specifically asked. Do not use markdown.";
const STORAGE_KEY_INSTRUCTION = 'jarvisaiassist-system-instruction';
const STORAGE_KEY_VOICE = 'jarvisaiassist-voice';
const STORAGE_KEY_MESSAGES = 'jarvisaiassist-messages';

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const storedMessages = localStorage.getItem(STORAGE_KEY_MESSAGES);
      return storedMessages ? JSON.parse(storedMessages) : [];
    } catch (error) {
      console.error("Could not parse messages from localStorage", error);
      return [];
    }
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [systemInstruction, setSystemInstruction] = useState<string>(
    () => localStorage.getItem(STORAGE_KEY_INSTRUCTION) || DEFAULT_SYSTEM_INSTRUCTION
  );
  const [voice, setVoice] = useState<string>(
    () => localStorage.getItem(STORAGE_KEY_VOICE) || 'Kore'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [installPromptEvent, setInstallPromptEvent] = useState<any>(null);
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showIosInstallModal, setShowIosInstallModal] = useState(false);
  const [showInstallToast, setShowInstallToast] = useState(false);
  const [showManualInstallModal, setShowManualInstallModal] = useState(false);

  const { playAudio, stopAudio } = useAudioPlayer();
  const { getCurrentLocation } = useGeolocation();
  const chatRef = useRef<Chat | null>(null);

  useEffect(() => {
    const userAgent = window.navigator.userAgent.toLowerCase();
    setIsIos(/iphone|ipad|ipod/.test(userAgent));
    
    const standalone = window.matchMedia('(display-mode: standalone)').matches;
    setIsStandalone(standalone);

    const handleBeforeInstallPrompt = (e: Event) => {
      console.log('App is installable. beforeinstallprompt event fired.', e);
      e.preventDefault();
      setInstallPromptEvent(e);
      if (!standalone) {
        setShowInstallToast(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
  }, [messages]);

  const initializeChat = useCallback((instruction: string) => {
    try {
      if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      chatRef.current = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: instruction,
        },
        tools: [getWeatherTool],
      });
      
      setMessages((prev) => {
        if (prev.length === 0) {
          return [{ role: 'model', text: "Good evening. How may I be of assistance?" }];
        }
        return prev;
      });
    } catch(e) {
        console.error(e);
        setMessages((prev) => {
          if (prev.length === 0) {
            return [{ role: 'model', text: "Error initializing AI. Please check your API Key." }];
          }
          return prev;
        });
    }
  }, []);

  useEffect(() => {
    initializeChat(systemInstruction);
  }, [systemInstruction, initializeChat]);

  const handleVoiceCommand = useCallback((command: string): boolean => {
    const lowerCaseCommand = command.toLowerCase().trim();
    let isACommand = false;
    
    if (lowerCaseCommand.includes('clear chat')) {
        setMessages([{ role: 'model', text: "Chat cleared. How may I be of assistance?" }]);
        isACommand = true;
    } else if (lowerCaseCommand.includes('open settings')) {
        setIsSettingsOpen(true);
        isACommand = true;
    } else if (lowerCaseCommand.includes('stop speaking')) {
        stopAudio();
        isACommand = true;
    }

    return isACommand;
  }, [stopAudio]);

  const handleSendMessage = useCallback(async (prompt: string) => {
    if (!prompt.trim() || isLoading || !chatRef.current) return;

    if (!navigator.onLine) {
      setMessages(prev => [...prev, { role: 'model', text: "It seems you're offline. Please connect to the internet to continue." }]);
      return;
    }

    const userMessage: ChatMessage = { role: 'user', text: prompt };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    const replaceLastMessageAndPlayAudio = async (responseText: string) => {
      const assistantMessage: ChatMessage = { role: 'model', text: responseText };
      setMessages(prev => [...prev.slice(0, -1), assistantMessage]);
      if (responseText) {
          const audioData = await getTextToSpeech(responseText, voice);
          if (audioData) playAudio(audioData);
      }
    };

    try {
      const chatResponse = await getChatResponse(chatRef.current, prompt);
      const functionCalls = chatResponse.functionCalls;

      if (functionCalls && functionCalls[0]?.name === 'get_weather') {
          setMessages(prev => [...prev, { role: 'model', text: 'Accessing your location...' }]);
          try {
            const { lat, lon } = await getCurrentLocation();
            setMessages(prev => {
                const newMessages = [...prev];
                newMessages[newMessages.length - 1].text = 'Location found. Fetching current weather...';
                return newMessages;
            });
            
            const weatherInfo = await fetchWeatherForCoords(lat, lon);

            const finalResult = await chatRef.current.sendMessage({
              parts: [{
                functionResponse: {
                  name: 'get_weather',
                  response: { result: weatherInfo },
                }
              }]
            });
            
            await replaceLastMessageAndPlayAudio(finalResult.text);

          } catch (locationError) {
             const errorMessageText = "I couldn't access your location. Please ensure location services are enabled in your browser settings.";
             await replaceLastMessageAndPlayAudio(errorMessageText);
             // Inform the model about the failure so it can respond appropriately
             await chatRef.current.sendMessage({
                parts: [{
                    functionResponse: {
                        name: 'get_weather',
                        response: { error: "User location could not be determined." }
                    }
                }]
             });
          }

      } else {
        const assistantResponseText = chatResponse.text;
        const assistantMessage: ChatMessage = { role: 'model', text: assistantResponseText };
        setMessages(prev => [...prev, assistantMessage]);

        if (assistantResponseText) {
          const audioData = await getTextToSpeech(assistantResponseText, voice);
          if (audioData) {
            playAudio(audioData);
          }
        }
      }
    } catch (error) {
      console.error("Failed to get response from Gemini:", error);
      const errorMessage: ChatMessage = { role: 'model', text: "My apologies, I seem to be having some trouble connecting. Please try again later." };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, playAudio, getCurrentLocation, voice]);

  useEffect(() => {
    (window as any).JARVISAIassist = {
        sendMessage: handleSendMessage
    };
    console.log("JARVISAIassist SDK loaded. Use window.JARVISAIassist.sendMessage('your prompt') to interact.");
    
    return () => {
        delete (window as any).JARVISAIassist;
    }
  }, [handleSendMessage]);

  const handleSaveSettings = (newInstruction: string) => {
    localStorage.setItem(STORAGE_KEY_INSTRUCTION, newInstruction);
    setSystemInstruction(newInstruction);
  };
  
  const handleVoiceChange = (newVoice: string) => {
    localStorage.setItem(STORAGE_KEY_VOICE, newVoice);
    setVoice(newVoice);
  };

  const handleInstallPrompt = () => {
    if (!installPromptEvent) return;
    setShowInstallToast(false);
    installPromptEvent.prompt();
    installPromptEvent.userChoice.then((choiceResult: { outcome: string }) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the A2HS prompt');
      } else {
        console.log('User dismissed the A2HS prompt');
      }
      setInstallPromptEvent(null);
    });
  };

  const handleInstallRequest = () => {
    if (isIos) {
      setShowIosInstallModal(true);
      return;
    }
    if (installPromptEvent) {
      handleInstallPrompt();
      return;
    }
    setShowManualInstallModal(true);
  };

  const shouldShowInstallButton = !isStandalone;

  return (
    <div className="bg-slate-900 text-white h-screen w-screen flex flex-col font-sans">
      <Header 
        onOpenSettings={() => setIsSettingsOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <ChatInterface messages={messages} isLoading={isLoading} searchQuery={searchQuery} />
      <InputBar onSendMessage={handleSendMessage} isLoading={isLoading} onVoiceCommand={handleVoiceCommand} />
      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveSettings}
        currentInstruction={systemInstruction}
        currentVoice={voice}
        onVoiceChange={handleVoiceChange}
        showInstallButton={shouldShowInstallButton}
        onInstallClick={handleInstallRequest}
      />
      {showIosInstallModal && <IosInstallModal onClose={() => setShowIosInstallModal(false)} />}
      {showManualInstallModal && <ManualInstallModal onClose={() => setShowManualInstallModal(false)} />}
      {installPromptEvent && !isStandalone && showInstallToast && (
        <InstallToast 
            onInstall={handleInstallPrompt}
            onDismiss={() => setShowInstallToast(false)}
        />
      )}
    </div>
  );
};

export default App;
