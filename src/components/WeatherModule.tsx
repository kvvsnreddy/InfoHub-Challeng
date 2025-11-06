import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, CloudRain, Wind, Droplets, Search } from 'lucide-react';
import { toast } from 'sonner';

interface WeatherData {
  city: string;
  country: string;
  temperature: number;
  feelsLike: number;
  condition: string;
  description: string;
  humidity: number;
  windSpeed: number;
  icon: string;
}

const WeatherModule = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [city, setCity] = useState('London');

  const fetchWeather = async (cityName: string) => {
    try {
      setIsLoading(true);
      setError('');
      
      const { data, error: functionError } = await supabase.functions.invoke('weather', {
        method: 'GET',
      });

      if (functionError) throw functionError;
      if (data.error) throw new Error(data.error);

      setWeather(data);
      toast.success(`Weather data loaded for ${data.city}`);
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to fetch weather data';
      setError(errorMessage);
      toast.error(errorMessage);
      console.error('Weather fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(city);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (city.trim()) {
      fetchWeather(city);
    }
  };

  return (
    <Card className="w-full shadow-card hover:shadow-card-hover transition-smooth">
      <CardHeader className="gradient-primary text-primary-foreground">
        <CardTitle className="text-2xl flex items-center gap-2">
          <CloudRain className="h-6 w-6" />
          Weather Dashboard
        </CardTitle>
        <CardDescription className="text-primary-foreground/90">
          Real-time weather information for any city
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSearch} className="flex gap-2 mb-6">
          <Input
            type="text"
            placeholder="Enter city name..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" disabled={isLoading}>
            <Search className="h-4 w-4 mr-2" />
            Search
          </Button>
        </form>

        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {error && !isLoading && (
          <div className="bg-destructive/10 border border-destructive text-destructive rounded-lg p-4 text-center">
            {error}
          </div>
        )}

        {weather && !isLoading && !error && (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-3xl font-bold text-foreground">
                {weather.city}, {weather.country}
              </h3>
              <div className="flex items-center justify-center gap-4 mt-4">
                <img
                  src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
                  alt={weather.description}
                  className="w-20 h-20"
                />
                <div>
                  <div className="text-5xl font-bold text-primary">
                    {weather.temperature}°C
                  </div>
                  <div className="text-muted-foreground capitalize">
                    {weather.description}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-secondary rounded-lg p-4 flex items-center gap-3">
                <div className="bg-primary/10 p-3 rounded-full">
                  <CloudRain className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Feels Like</div>
                  <div className="text-xl font-semibold">{weather.feelsLike}°C</div>
                </div>
              </div>

              <div className="bg-secondary rounded-lg p-4 flex items-center gap-3">
                <div className="bg-accent/10 p-3 rounded-full">
                  <Droplets className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Humidity</div>
                  <div className="text-xl font-semibold">{weather.humidity}%</div>
                </div>
              </div>

              <div className="bg-secondary rounded-lg p-4 flex items-center gap-3">
                <div className="bg-primary/10 p-3 rounded-full">
                  <Wind className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Wind Speed</div>
                  <div className="text-xl font-semibold">{weather.windSpeed} m/s</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default WeatherModule;
