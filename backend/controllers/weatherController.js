import { getWeatherForDate, generateSeatingSuggestion } from '../services/weatherService.js';

export const getWeather = async (req, res) => {
  try {
    const { date, location } = req.query;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a date parameter (YYYY-MM-DD format)'
      });
    }

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format. Please use YYYY-MM-DD'
      });
    }

    const requestedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const maxForecastDate = new Date();
    maxForecastDate.setDate(today.getDate() + 5);

    if (requestedDate < today) {
      return res.status(400).json({
        success: false,
        message: 'Cannot fetch weather for past dates'
      });
    }

    if (requestedDate > maxForecastDate) {
      return res.status(200).json({
        success: true,
        data: {
          temperature: 25,
          condition: 'Unknown',
          description: 'Forecast not available for this date',
          humidity: 50,
          windSpeed: 5,
          location: location || 'Delhi',
          date: date,
          seatingSuggestion: {
            suggestion: 'no preference',
            reason: 'Weather forecast is only available for the next 5 days. Both indoor and outdoor seating are available.'
          }
        }
      });
    }

    const weather = await getWeatherForDate(date, location || 'Delhi');

    const seatingSuggestion = generateSeatingSuggestion(weather);

    res.status(200).json({
      success: true,
      data: {
        ...weather,
        seatingSuggestion
      }
    });
  } catch (error) {
    console.error('Weather API Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weather data',
      error: error.message
    });
  }
};
