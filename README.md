# Restaurant Booking Voice Agent

A full-stack voice-enabled AI agent that helps users book restaurant tables through natural conversation. Built with the MERN stack and Web Speech API.

## Features

- 🎤 **Voice Recognition** - Speech-to-text using Web Speech API
- 🔊 **Text-to-Speech** - Agent speaks responses naturally
- 🤖 **AI Conversation** - Powered by Google Gemini AI
- 🌤️ **Weather Integration** - Real-time weather data for booking dates
- 💾 **MongoDB Storage** - Persistent booking records
- 📱 **Responsive Design** - Works on desktop and mobile browsers

## Tech Stack

### Backend
- Node.js + Express
- MongoDB + Mongoose
- Google Gemini AI API
- OpenWeatherMap API

### Frontend
- React + Vite
- Web Speech API
- Axios
- Font Awesome Icons

## Prerequisites

- Node.js (v16 or higher)
- MongoDB Atlas account (free tier)
- Google Gemini API key (free tier)
- OpenWeatherMap API key (free tier)

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/gopalmehtre/Restaurant-booking-voice-agent.git
cd Restaurant-booking-voice-agent
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` folder:

```env
PORT=8000
MONGO_URL=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
OPENWEATHER_API_KEY=your_openweather_api_key
FRONTEND_URL=http://localhost:3000
```

**Get API Keys:**

- **MongoDB**: [https://cloud.mongodb.com](https://cloud.mongodb.com) (Create free M0 cluster)
- **Gemini API**: [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
- **OpenWeatherMap**: [https://openweathermap.org/api](https://openweathermap.org/api)

### 3. Frontend Setup

```bash
cd frontend
npm install
```

### 4. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Open your browser and go to `http://localhost:3000`

## Usage

1. **Open the app** in Google Chrome or Microsoft Edge (required for Web Speech API)
2. **Click the microphone button** to start voice interaction
3. **Allow microphone access** when prompted
4. **Speak your booking details**:
   - Your name
   - Number of guests
   - Booking date (e.g., "December 10, 2025")
   - Booking time (e.g., "7 PM")
   - Cuisine preference (Italian, Chinese, Indian, etc.)
   - Special requests (optional)

5. The agent will:
   - Fetch weather data for your booking date
   - Suggest indoor/outdoor seating based on weather
   - Confirm all details
   - Save the booking to MongoDB

## API Endpoints

### Bookings
- `POST /api/bookings` - Create a new booking
- `GET /api/bookings` - Get all bookings
- `GET /api/bookings/:id` - Get booking by ID
- `PUT /api/bookings/:id` - Update booking
- `DELETE /api/bookings/:id` - Cancel booking

### Weather
- `GET /api/weather?date=YYYY-MM-DD&location=City` - Get weather forecast

### Chat
- `POST /api/chat/start` - Start a new conversation session
- `POST /api/chat` - Process a chat message
- `DELETE /api/chat/:sessionId` - End a session

## Project Structure

```
Restaurant-booking-voice-agent/
├── backend/
│   ├── controllers/
│   │   ├── bookingController.js
│   │   ├── chatController.js
│   │   └── weatherController.js
│   ├── models/
│   │   └── Booking.js
│   ├── routes/
│   │   ├── bookings.js
│   │   ├── chat.js
│   │   └── weather.js
│   ├── services/
│   │   ├── geminiService.js
│   │   └── weatherService.js
│   ├── .env
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── VoiceAgent.jsx
│   │   │   └── ConversationPanel.jsx
│   │   ├── hooks/
│   │   │   ├── useSpeechRecognition.js
│   │   │   └── useSpeechSynthesis.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── vite.config.js
│   └── package.json
└── README.md
```

## Browser Compatibility

The Web Speech API is supported in:
- ✅ Google Chrome (Desktop & Android)
- ✅ Microsoft Edge
- ✅ Safari (iOS & macOS)
- ❌ Firefox (limited support)

**Recommended:** Google Chrome for the best experience.

## Troubleshooting

### Microphone Not Working
- Grant microphone permission in browser settings
- Use HTTPS or localhost (required for Web Speech API)
- Check if another app is using the microphone

### Agent Not Speaking
- Unmute browser tab
- Check system volume
- Try clicking the mic button again to trigger speech

### Connection Errors
- Ensure backend is running on port 8000
- Check MongoDB connection string
- Verify API keys in `.env` file

### Weather Data Not Loading
- Weather forecast is only available for the next 5 days
- Check OpenWeatherMap API key validity
- Ensure date format is YYYY-MM-DD

## Future Enhancements

- Multi-language support (Hindi + English)
- SMS/Email booking confirmations
- Admin dashboard for managing bookings
- Calendar integration with availability
- Payment processing
- Restaurant menu integration

## License

MIT License

## Author

Gopal Mehtre - [GitHub](https://github.com/gopalmehtre)

## Acknowledgments

- Google Gemini AI for conversational intelligence
- OpenWeatherMap for weather data
- Web Speech API for voice capabilities
