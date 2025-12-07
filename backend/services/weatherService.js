import axios from 'axios';

export const getWeatherForDate = async (date, location = 'Delhi') => {
  try {
    const apiKey = process.env.OPENWEATHER_API_KEY;
    
    const geoUrl = `http://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(location)}&limit=1&appid=${apiKey}`;
    const geoResponse = await axios.get(geoUrl);
    
    if (!geoResponse.data || geoResponse.data.length === 0) {
      throw new Error('Location not found');
    }

    const { lat, lon } = geoResponse.data[0];

    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    const forecastResponse = await axios.get(forecastUrl);

    const targetDate = new Date(date);
    const forecasts = forecastResponse.data.list;
    const targetTimestamp = new Date(targetDate.setHours(12, 0, 0, 0)).getTime();
    
    let closestForecast = forecasts[0];
    let minDiff = Math.abs(new Date(forecasts[0].dt * 1000).getTime() - targetTimestamp);

    for (const forecast of forecasts) {
      const diff = Math.abs(new Date(forecast.dt * 1000).getTime() - targetTimestamp);
      if (diff < minDiff) {
        minDiff = diff;
        closestForecast = forecast;
      }
    }

    const weather = {
      temperature: Math.round(closestForecast.main.temp),
      condition: closestForecast.weather[0].main,
      description: closestForecast.weather[0].description,
      humidity: closestForecast.main.humidity,
      windSpeed: closestForecast.wind.speed,
      icon: closestForecast.weather[0].icon,
      date: new Date(closestForecast.dt * 1000).toISOString(),
      location: location
    };

    return weather;
  } catch (error) {
    console.error('Weather API Error:', error.message);
    throw new Error('Failed to fetch weather data: ' + error.message);
  }
};

export const generateSeatingSuggestion = (weather) => {
  const condition = weather.condition.toLowerCase();
  const temp = weather.temperature;

  const indoorConditions = ['rain', 'thunderstorm', 'snow', 'drizzle', 'mist', 'fog'];
  
  if (indoorConditions.some(c => condition.includes(c))) {
    return {
      suggestion: 'indoor',
      reason: `It looks like ${weather.description} is expected. I'd recommend our cozy indoor seating for a comfortable dining experience.`
    };
  }

  if (temp < 15) {
    return {
      suggestion: 'indoor',
      reason: `It will be quite cool at ${temp}°C. Our warm indoor seating would be more comfortable.`
    };
  }

  if (temp > 35) {
    return {
      suggestion: 'indoor',
      reason: `It's going to be quite hot at ${temp}°C. Our air-conditioned indoor area would be more pleasant.`
    };
  }

  if (condition.includes('clear') || condition.includes('clouds')) {
    if (temp >= 15 && temp <= 30) {
      return {
        suggestion: 'outdoor',
        reason: `The weather looks perfect at ${temp}°C with ${weather.description}! Would you like our lovely outdoor seating?`
      };
    }
  }

  return {
    suggestion: 'no preference',
    reason: `The weather will be ${temp}°C with ${weather.description}. Both indoor and outdoor seating would work well. Do you have a preference?`
  };
};

export default {
  getWeatherForDate,
  generateSeatingSuggestion
};
