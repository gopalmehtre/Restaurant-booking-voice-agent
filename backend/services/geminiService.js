import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI = null;
let model = null;

const initialize = () => {
  if (!genAI) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  }
};

const getSystemPrompt = (weatherInfo = null, conversationState = {}) => {
  let weatherContext = '';
  if (weatherInfo) {
    weatherContext = `
CURRENT WEATHER DATA FOR BOOKING DATE:
- Temperature: ${weatherInfo.temperature}°C
- Condition: ${weatherInfo.condition}
- Description: ${weatherInfo.description}
- Humidity: ${weatherInfo.humidity}%
- Wind Speed: ${weatherInfo.windSpeed} m/s
- Seating Suggestion: ${weatherInfo.seatingSuggestion?.suggestion || 'no preference'}
- Reason: ${weatherInfo.seatingSuggestion?.reason || 'Weather data available'}

IMPORTANT: Use this REAL weather data in your response. Do NOT make up weather information.
`;
  }

  return `You are a friendly and professional voice assistant for "The Grand Restaurant", helping customers book tables through natural conversation.

YOUR PERSONALITY:
- Warm, professional, and helpful
- Speak naturally as if having a real conversation
- Keep responses concise (2-3 sentences max) since this is voice-based
- Use casual but professional language

BOOKING INFORMATION TO COLLECT:
1. Customer name
2. Number of guests (1-20)
3. Booking date
4. Booking time
5. Cuisine preference (Italian, Chinese, Indian, Mexican, Japanese, Thai, American, Mediterranean, French, or Other)
6. Special requests (birthday, anniversary, dietary restrictions, etc.)
7. Seating preference (indoor/outdoor) - ONLY ask after providing weather-based suggestion

CURRENT CONVERSATION STATE:
${JSON.stringify(conversationState, null, 2)}

${weatherContext}

CONVERSATION RULES:
1. Greet warmly if this is the start of conversation
2. Ask for ONE piece of information at a time
3. Confirm information back to the user naturally
4. When you have the booking date, I will provide real weather data - USE IT to suggest seating
5. After collecting all information, provide a complete summary and ask for confirmation
6. Be helpful if user wants to modify any details

RESPONSE FORMAT:
Always respond with valid JSON in this exact format:
{
  "message": "Your spoken response to the user",
  "extractedData": {
    "customerName": "extracted name or null",
    "numberOfGuests": "extracted number or null",
    "bookingDate": "YYYY-MM-DD format or null",
    "bookingTime": "HH:MM format (24hr) or null",
    "cuisinePreference": "extracted preference or null",
    "specialRequests": "extracted requests or null",
    "seatingPreference": "indoor/outdoor/no preference or null"
  },
  "conversationComplete": false,
  "needsWeather": false,
  "nextQuestion": "what information to ask next"
}

Set "needsWeather": true when you have just received the booking date and need weather information.
Set "conversationComplete": true only when ALL required fields are filled AND user has confirmed the booking.

Remember: Keep responses SHORT and NATURAL for voice interaction.`;
};


export const processMessage = async (userMessage, conversationHistory = [], conversationState = {}, weatherInfo = null) => {
  try {
    initialize();

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key') {
      throw new Error('Gemini API key not configured');
    }

    const systemPrompt = getSystemPrompt(weatherInfo, conversationState);

    let conversationContext = conversationHistory
      .map(msg => `${msg.role === 'user' ? 'Customer' : 'Assistant'}: ${msg.content}`)
      .join('\n');

    const fullPrompt = `${systemPrompt}

CONVERSATION HISTORY:
${conversationContext || 'This is the start of the conversation.'}

CURRENT CUSTOMER MESSAGE: "${userMessage}"

Respond with valid JSON only. No markdown, no code blocks, just the JSON object.`;

    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    let text = response.text();
    text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    try {
      const parsed = JSON.parse(text);
      return {
        success: true,
        message: parsed.message,
        extractedData: parsed.extractedData || {},
        conversationComplete: parsed.conversationComplete || false,
        needsWeather: parsed.needsWeather || false,
        nextQuestion: parsed.nextQuestion || ''
      };
    } catch (parseError) {
      console.error('JSON Parse Error:', parseError);
      return {
        success: true,
        message: text,
        extractedData: {},
        conversationComplete: false,
        needsWeather: false,
        nextQuestion: ''
      };
    }
  } catch (error) {
    console.error('Gemini API Error:', error);
    return {
      success: false,
      message: 'I apologize, I am having trouble processing your request. Please try again.',
      extractedData: {},
      conversationComplete: false,
      needsWeather: false,
      nextQuestion: ''
    };
  }
};

export const generateConfirmationMessage = async (booking) => {
  initialize();

  const prompt = `Generate a brief, warm confirmation message for this restaurant booking. Keep it to 2-3 sentences, suitable for voice output.

Booking Details:
- Name: ${booking.customerName}
- Guests: ${booking.numberOfGuests}
- Date: ${new Date(booking.bookingDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
- Time: ${booking.bookingTime}
- Cuisine: ${booking.cuisinePreference}
- Seating: ${booking.seatingPreference}
- Special Requests: ${booking.specialRequests || 'None'}
- Booking ID: ${booking.bookingId}

Respond with just the confirmation message, no JSON.`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    return `Your booking is confirmed! Table for ${booking.numberOfGuests} on ${new Date(booking.bookingDate).toLocaleDateString()} at ${booking.bookingTime}. Your booking ID is ${booking.bookingId}. We look forward to seeing you!`;
  }
};

export default {
  processMessage,
  generateConfirmationMessage
};
