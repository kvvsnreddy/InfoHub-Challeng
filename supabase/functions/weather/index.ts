import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Weather API called');
    
    // Get city from query params or default to London
    const url = new URL(req.url);
    const city = url.searchParams.get('city') || 'London';
    
    const apiKey = Deno.env.get('OPENWEATHER_API_KEY');
    
    // If no API key, use mock data for demo purposes
    if (!apiKey) {
      console.log('Using mock weather data (no API key configured)');
      
      const mockData = {
        city: city,
        country: 'GB',
        temperature: 18,
        feelsLike: 16,
        condition: 'Clouds',
        description: 'scattered clouds',
        humidity: 65,
        windSpeed: 3.5,
        icon: '03d',
      };

      return new Response(
        JSON.stringify(mockData),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch weather data from OpenWeatherMap API
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
    
    console.log(`Fetching weather for city: ${city}`);
    const response = await fetch(weatherUrl);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenWeatherMap API error:', errorText);
      // Graceful fallback when key is invalid/rate limited/service down
      if (response.status === 401 || response.status === 429 || response.status >= 500) {
        const mockData = {
          city: city,
          country: 'GB',
          temperature: 18,
          feelsLike: 16,
          condition: 'Clouds',
          description: 'scattered clouds',
          humidity: 65,
          windSpeed: 3.5,
          icon: '03d',
        };
        console.log('Returning mock weather data due to API error status:', response.status);
        return new Response(
          JSON.stringify(mockData),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      throw new Error(`Weather API returned status ${response.status}`);
    }

    const data = await response.json();
    
    // Simplify the response
    const weatherData = {
      city: data.name,
      country: data.sys.country,
      temperature: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      condition: data.weather[0].main,
      description: data.weather[0].description,
      humidity: data.main.humidity,
      windSpeed: data.wind.speed,
      icon: data.weather[0].icon,
    };

    console.log('Weather data fetched successfully:', weatherData);

    return new Response(
      JSON.stringify(weatherData),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in weather function:', error);
    return new Response(
      JSON.stringify({ error: 'Could not fetch weather data. Please try again later.' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
