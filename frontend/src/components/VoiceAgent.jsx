import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMicrophone, faCircle, faRotateRight } from '@fortawesome/free-solid-svg-icons';
import useSpeechRecognition from '../hooks/useSpeechRecognition';
import useSpeechSynthesis from '../hooks/useSpeechSynthesis';
import { chatAPI } from '../services/api';
import ConversationPanel from './ConversationPanel';

const VoiceAgent = () => {
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [conversationState, setConversationState] = useState({});
  const [weatherInfo, setWeatherInfo] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingComplete, setBookingComplete] = useState(false);
  const [bookingDetails, setBookingDetails] = useState(null);

  const {
    isListening,
    transcript,
    interimTranscript,
    isSupported: speechRecognitionSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  const { speak, cancel: cancelSpeech, isSpeaking, isSupported: speechSynthesisSupported } = useSpeechSynthesis();

  useEffect(() => {
    startSession();
  }, []);

  useEffect(() => {
    if (transcript && !isListening && !isProcessing) {
      handleSendMessage(transcript);
      resetTranscript();
    }
  }, [transcript, isListening]);

  const startSession = async (shouldSpeak = false) => {
    try {
      const response = await chatAPI.startSession();
      if (response.success) {
        setSessionId(response.data.sessionId);
        const initialMessage = response.data.message;
        setMessages([{ role: 'assistant', content: initialMessage }]);
        if (shouldSpeak) {
          speak(initialMessage);
        }
      }
    } catch (error) {
      console.error('Failed to start session:', error);
      setMessages([{ role: 'assistant', content: 'Welcome! Click the microphone to start booking.' }]);
    }
  };

  const handleSendMessage = async (message) => {
    if (!message.trim() || !sessionId) return;

    setIsProcessing(true);
    setMessages((prev) => [...prev, { role: 'user', content: message }]);

    try {
      const response = await chatAPI.sendMessage(message, sessionId);
      if (response.success) {
        const assistantMessage = response.data.message;
        setMessages((prev) => [...prev, { role: 'assistant', content: assistantMessage }]);
        setConversationState(response.data.conversationState || {});
        
        if (response.data.weatherInfo) {
          setWeatherInfo(response.data.weatherInfo);
        }

        if (response.data.conversationComplete && response.data.booking) {
          setBookingComplete(true);
          setBookingDetails(response.data.booking);
        }

        speak(assistantMessage);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      const errorMessage = 'Sorry, I encountered an error. Please try again.';
      setMessages((prev) => [...prev, { role: 'assistant', content: errorMessage }]);
      speak(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      if (isSpeaking) {
        cancelSpeech();
      }
      if (!sessionId) {
        startSession(true);
      }
      startListening();
    }
  };

  const handleReset = () => {
    cancelSpeech();
    stopListening();
    setMessages([]);
    setConversationState({});
    setWeatherInfo(null);
    setBookingComplete(false);
    setBookingDetails(null);
    startSession(true);
  };

  if (!speechRecognitionSupported || !speechSynthesisSupported) {
    return (
      <div className="voice-agent">
        <div className="error-message">
          <h2>Browser Not Supported</h2>
          <p>Your browser does not support Web Speech API. Please use Google Chrome or Microsoft Edge.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="voice-agent">
      <div className="header">
        <h1>🍽️ Restaurant Booking Voice Agent</h1>
        <p>Click the microphone and speak to book your table</p>
      </div>

      <div className="main-content">
        <ConversationPanel
          messages={messages}
          conversationState={conversationState}
          weatherInfo={weatherInfo}
        />

        <div className="voice-controls">
          <button
            className={`mic-button ${isListening ? 'listening' : ''} ${isProcessing ? 'processing' : ''}`}
            onClick={handleToggleListening}
            disabled={isProcessing || isSpeaking}
          >
            {isListening ? (
              <FontAwesomeIcon icon={faCircle} />
            ) : (
              <FontAwesomeIcon icon={faMicrophone} />
            )}
          </button>
          
          <div className="status">
            {isListening && <p className="listening-status">Listening...</p>}
            {interimTranscript && <p className="interim-text">{interimTranscript}</p>}
            {isProcessing && <p className="processing-status">Processing...</p>}
            {isSpeaking && <p className="speaking-status">Agent is speaking...</p>}
          </div>

          <button className="reset-button" onClick={handleReset}>
            <FontAwesomeIcon icon={faRotateRight} /> Start New Booking
          </button>
        </div>

        {bookingComplete && bookingDetails && (
          <div className="booking-confirmation">
            <h2>✅ Booking Confirmed!</h2>
            <p>Booking ID: <strong>{bookingDetails.bookingId}</strong></p>
            <p>Status: <strong>{bookingDetails.status}</strong></p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VoiceAgent;
