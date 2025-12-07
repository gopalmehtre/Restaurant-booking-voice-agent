import { processMessage, generateConfirmationMessage } from '../services/geminiService.js';
import { getWeatherForDate, generateSeatingSuggestion } from '../services/weatherService.js';
import Booking from '../models/Booking.js';


const conversationSessions = new Map();

const generateSessionId = () => {
  return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
};

const isBookingDataComplete = (state) => {
  return (
    state.customerName &&
    state.numberOfGuests &&
    state.bookingDate &&
    state.bookingTime
  );
};

export const processChat = async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a message'
      });
    }

    let currentSessionId = sessionId;
    if (!currentSessionId || !conversationSessions.has(currentSessionId)) {
      currentSessionId = generateSessionId();
    }

    const session = conversationSessions.get(currentSessionId) || {
      history: [],
      state: {},
      weatherFetched: false
    };

    session.history.push({ role: 'user', content: message });

    let weatherInfo = session.weatherInfo || null;
    if (session.state.bookingDate && !session.weatherFetched) {
      try {
        const weather = await getWeatherForDate(
          session.state.bookingDate,
          'Delhi'
        );
        const seatingSuggestion = generateSeatingSuggestion(weather);
        weatherInfo = { ...weather, seatingSuggestion };
        session.weatherInfo = weatherInfo;
        session.weatherFetched = true;
      } catch (weatherError) {
        console.error('Weather fetch failed:', weatherError.message);
      }
    }

    const response = await processMessage(
      message,
      session.history.slice(-10),
      session.state,
      weatherInfo
    );

    if (response.extractedData) {
      Object.keys(response.extractedData).forEach(key => {
        if (response.extractedData[key] !== null && response.extractedData[key] !== undefined) {
          session.state[key] = response.extractedData[key];
        }
      });
    }

    if (response.needsWeather && session.state.bookingDate && !session.weatherFetched) {
      try {
        const weather = await getWeatherForDate(
          session.state.bookingDate,
          'Delhi'
        );
        const seatingSuggestion = generateSeatingSuggestion(weather);
        session.weatherInfo = { ...weather, seatingSuggestion };
        session.weatherFetched = true;
  
        const weatherResponse = await processMessage(
          `I've selected ${session.state.bookingDate} as my booking date.`,
          session.history.slice(-10),
          session.state,
          session.weatherInfo
        );
        response.message = weatherResponse.message;
      } catch (weatherError) {
        console.error('Weather fetch failed:', weatherError.message);
      }
    }

    session.history.push({ role: 'assistant', content: response.message });

    conversationSessions.set(currentSessionId, session);

    let booking = null;
    if (response.conversationComplete && isBookingDataComplete(session.state)) {
      try {
        const bookingId = 'BK' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
        
        booking = await Booking.create({
          bookingId,
          customerName: session.state.customerName,
          numberOfGuests: parseInt(session.state.numberOfGuests),
          bookingDate: new Date(session.state.bookingDate),
          bookingTime: session.state.bookingTime,
          cuisinePreference: session.state.cuisinePreference || 'No Preference',
          specialRequests: session.state.specialRequests || '',
          weatherInfo: session.weatherInfo || {},
          seatingPreference: session.state.seatingPreference || 'no preference',
          status: 'confirmed'
        });

        const confirmationMessage = await generateConfirmationMessage(booking);
        response.message = confirmationMessage;
        response.bookingCreated = true;

        conversationSessions.delete(currentSessionId);
      } catch (bookingError) {
        console.error('Booking creation failed:', bookingError);
        response.message = "I apologize, but there was an issue creating your booking. Could you please try again?";
      }
    }

    res.status(200).json({
      success: true,
      data: {
        message: response.message,
        sessionId: currentSessionId,
        conversationState: session.state,
        conversationComplete: response.conversationComplete,
        booking: booking ? {
          bookingId: booking.bookingId,
          status: booking.status
        } : null,
        weatherInfo: session.weatherInfo || null
      }
    });
  } catch (error) {
    console.error('Chat Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process message',
      error: error.message
    });
  }
};

export const startSession = async (req, res) => {
  try {
    const sessionId = generateSessionId();

    conversationSessions.set(sessionId, {
      history: [],
      state: {},
      weatherFetched: false
    });

    const response = await processMessage(
      'Hello',
      [],
      {},
      null
    );

    conversationSessions.get(sessionId).history.push(
      { role: 'user', content: 'Hello' },
      { role: 'assistant', content: response.message }
    );

    res.status(200).json({
      success: true,
      data: {
        sessionId,
        message: response.message,
        conversationState: {}
      }
    });
  } catch (error) {
    console.error('Start Session Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to start conversation',
      error: error.message
    });
  }
};

export const endSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    if (conversationSessions.has(sessionId)) {
      conversationSessions.delete(sessionId);
    }

    res.status(200).json({
      success: true,
      message: 'Session ended successfully'
    });
  } catch (error) {
    console.error('End Session Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to end session',
      error: error.message
    });
  }
};
